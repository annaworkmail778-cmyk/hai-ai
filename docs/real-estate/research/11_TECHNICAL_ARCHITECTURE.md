# 11 — Technical Architecture

**Design only. Nothing is built.** This document extends and, where noted, updates the Lead Desk pack (`03-system-architecture.md`, `14-architecture-decisions.md`).

> **Before any code:** this repository uses a Next.js version with breaking changes (Next 16.x, see `AGENTS.md`). Developers must read the relevant guide in `node_modules/next/dist/docs/` before writing code, and heed deprecation notices. The product should live in a **new repository** (`riseup-revenue-desk`), as the Lead Desk pack recommends, not inside this marketing site.

## 1. Guiding decisions

| # | Decision | Why |
|---|---|---|
| AD-1 | **Modular monolith**: one Next.js app (UI + API) plus one Node worker, sharing one Postgres | Fastest for a 1-developer team; easy to test; scales to dozens of tenants |
| AD-2 | **Supabase (managed Postgres + Auth + Storage), EU region** | The team knows Supabase. It gives managed backups, Auth and RLS out of the box, which saves ~2–3 days vs self-managing Postgres. **This changes Lead Desk ADR-001/005** (self-hosted Postgres on Hetzner). The domain model, RLS approach and pg-boss timers are unchanged, so either hosting choice works. |
| AD-3 | **Business logic in TypeScript + SQL, not in n8n** | Timers, assignment, metrics must be tested and idempotent (Lead Desk ADR-003). |
| AD-4 | **n8n only at the integration edge** (connector adapters, email intake), self-hosted, never exposed to customers | Use it where it is strongest. Licence FAQ allows internal use (`docs/archive/riseup-os/22` S7). |
| AD-5 | **Telegram = internal channel only** in the MVP | Free, instant, already used in Armenia [`02` R9]. No buyer messaging, so no messaging-policy risk. |
| AD-6 | **AI behind one service interface**, off by default, human-approved outputs | Swap models or providers without touching features; control cost and risk |
| AD-7 | **Shared database, strict tenant isolation (RLS)**; dedicated DB as a paid option | Simple operations; enterprise customers can still get isolation |

## 2. System diagram

```mermaid
flowchart LR
  subgraph Sources
    WF[Website forms]
    ML[Meta Lead Ads<br/>via approved connector]
    EM[Email / portal notifications]
    QA[Quick-add: phone, DM, walk-in]
  end
  subgraph Edge["Integration edge (n8n, self-hosted)"]
    N1[Meta connector adapter]
    N2[Email intake adapter]
  end
  subgraph App["Next.js app (UI + REST API)"]
    ING[/Ingest API<br/>per-source secret, idempotency/]
    UI[Owner / Manager / Agent UI]
    TGW[/Telegram webhook/]
    ADM[Super Admin console]
  end
  subgraph Worker["Node worker (pg-boss)"]
    ASG[Assignment]
    TMR[Timers & escalation<br/>+ 1-min sweep]
    FUP[Follow-ups]
    NOT[Notifications]
    REP[Daily / weekly reports]
    AIW[AI jobs - P1]
  end
  DB[(Supabase Postgres<br/>RLS, EU region)]
  ST[(Supabase Storage)]
  TG[Telegram Bot API]
  MAIL[Transactional email]
  LLM[Claude API - P1]

  WF --> ING
  QA --> UI
  ML --> N1 --> ING
  EM --> N2 --> ING
  ING --> DB
  UI <--> DB
  TGW <--> DB
  DB <--> Worker
  NOT --> TG
  NOT --> MAIL
  REP --> TG
  AIW --> LLM
  UI --> ST
  TG --> TGW
```

## 3. Stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | Next.js (App Router) + React + TypeScript + Tailwind | Same skills as the marketing site; server components for dashboards |
| UI kit | Own small component set (shadcn-style primitives) themed to the "Signal" direction (`10` §9) | Avoid a template look |
| Charts | Lightweight SVG/visx-style components (funnel, bars) | 2 chart types only |
| Backend | Next.js route handlers (`/api/v1/...`) + server actions for UI mutations | Zod validation at every boundary |
| Worker | Node 20+ process with **pg-boss** (Postgres job queue) + a 1-minute reconciliation sweep | Lead Desk ADR-003 |
| Database | Supabase Postgres 15+ (EU region) | RLS on every tenant table |
| Auth | Supabase Auth: email + password and magic link; TOTP 2FA required for Super Admin and Owner | Invite-only; no public sign-up |
| Authorization | Role in `memberships`; RLS + app-level checks (defence in depth) | See §5 |
| File storage | Supabase Storage, private buckets per tenant prefix; signed URLs | CSV imports, exports, P1 floor plans |
| Background jobs | pg-boss: assignment, timers, follow-ups, notifications, reports, AI | Idempotent handlers; retries with backoff |
| Notifications | Telegram Bot API (one RISEUP bot, deep-link linking); transactional email (Postmark or Resend) | Notification table with delivery status (LD FR-17) |
| Integration layer | Ingest API (per-source secret, HMAC or token) + n8n adapters | Raw payload stored first (`source_events`) |
| AI service | `ai/` module: `summarizeLead`, `draftFollowUp`, `structureCallNote`; Anthropic Claude API | §9 |
| Logging | Structured JSON logs (pino); **no phone numbers or names in logs**; Sentry for errors | |
| Monitoring | Health endpoints; uptime checks; Telegram alerts to RISEUP on job failures or webhook errors | |
| Analytics (product) | Self-hosted or EU PostHog, internal staff behaviour only, consent-based; no buyer PII | P1 |
| Deployment | Docker Compose on one EU VPS (Next.js app, worker, n8n, Caddy TLS) + Supabase; separate staging/demo tenant | Same VPS pattern as the Lead Desk pack |
| CI/CD | GitHub Actions: typecheck, lint, unit + integration tests (with a local Supabase), deploy on tag | |
| Backups | Supabase daily backups (plan-dependent) **plus** a nightly encrypted `pg_dump` to separate object storage, 30-day retention; **monthly restore test** | Restore target ≤4 h (LD NFR-05) |

## 4. Multi-tenancy

- Every business table has `tenant_id uuid not null`.
- **RLS policy:** `tenant_id = auth.jwt() ->> 'tenant_id'` **and** membership exists. Role-specific policies restrict what sales agents see (own leads, or project leads when the tenant allows it).
- The **worker** uses a service role but always filters by `tenant_id`. Every job payload carries `tenant_id`. Tests prove that cross-tenant access fails (LD AC-7).
- Telegram callbacks resolve the user by linked `telegram_user_id` → membership → tenant. A callback for a lead in another tenant returns "not found".
- **Dedicated option:** a separate Supabase project per enterprise tenant, with the same migrations (Enterprise plan).
- Tenant settings: business hours, holidays, timers, follow-up days, report times, lost reasons, stage labels, dedupe window, languages.

## 5. Roles and permissions

| Capability | Super Admin (RISEUP) | Company Owner | Manager (sales head) | Sales Agent |
|---|---|---|---|---|
| Create tenants, see integration health | ✔ | ✖ | ✖ | ✖ |
| Company settings, sources, ad spend | ✔ | ✔ | ✔ (no billing) | ✖ |
| Invite/deactivate users | ✔ | ✔ | ✔ (agents only) | ✖ |
| See all leads | ✔ (support, audited) | ✔ | ✔ (their projects/teams) | ✖ own only (configurable: project-wide) |
| Reassign leads | ✔ | ✔ | ✔ | ✖ |
| Change stage, notes, follow-ups | ✔ | ✔ | ✔ | ✔ own |
| Mark lost (with reason) | ✔ | ✔ | ✔ | ✔ own |
| Merge duplicates | ✔ | ✔ | ✔ | ✖ |
| Dashboard | ✔ | ✔ full | ✔ projects/teams | own stats (P1) |
| Export / delete data | ✔ (two-step) | ✔ export; delete request | ✖ | ✖ |
| Audit log | ✔ | ✔ | ✖ | ✖ |

Role codes: `super_admin`, `owner`, `manager`, `agent`. **Mapping to Lead Desk codes:** `platform_admin` → `super_admin`, `supervisor` → `manager`, Lead Desk `manager` → `agent`. Update the pack's prompts accordingly.

## 6. Handling multiplicity

| Need | How |
|---|---|
| Multiple companies | Tenants + RLS (§4) |
| Multiple projects | `projects` per tenant; leads link to a project; assignment rules per project; `project_members` |
| Multiple sales teams | P1 `teams` table (team → members, team → projects). In the MVP, project membership acts as the team. |
| Multiple properties | P1 `buildings` → `units`; the MVP uses `leads.unit_ref` text |
| Multiple lead sources | `sources` (type, secret, status, campaign mapping); `source_events` raw log |
| Employee permissions | `memberships.role` + project membership + RLS |
| Audit history | `lead_events` (business history, visible to users) and `audit_log` (security and admin actions, immutable, append-only) |

## 7. API architecture

- **Ingest:** `POST /api/v1/ingest/{source_id}` with `Authorization: Bearer <source secret>` or an HMAC signature; body validated by source type; `Idempotency-Key` or source reference stored. Response 202 + lead ID. The payload is stored before processing (LD FR-03).
- **App API:** REST resources under `/api/v1` (leads, contacts, projects, users, sources, ad-spend, reports), cursor pagination, Zod schemas, and an OpenAPI document generated in P1.
- **Telegram:** `POST /api/telegram/webhook` with Telegram's secret-token header verified; callback data signed and short-lived.
- **Webhooks out (P1):** to customer CRMs, signed, with retries.
- Rate limits per source and per IP; 413 on payloads over 64 KB.

## 8. Timers and jobs (from Lead Desk, kept)

Business-minute calculation in SQL/TS (Asia/Yerevan, no DST; holidays per tenant). Jobs: `lead.assign`, `lead.remind_5`, `lead.escalate_15`, `followup.due`, `report.daily`, `report.weekly`. A 1-minute sweep re-queues missed jobs. Each escalation level fires at most once.

## 9. AI service layer (P1)

| Function | Input | Output | Approval |
|---|---|---|---|
| `summarizeLead` | lead fields + notes (no unnecessary PII) | 3-line summary + suggested next step | Internal only |
| `draftFollowUp` | lead context, language, tenant-approved facts (project description, approved price ranges) | Draft message HY/RU/EN | **Agent edits and sends manually** |
| `structureCallNote` | agent's free-text or voice-to-text note | Fields: budget, rooms, timing, objections | Agent confirms |

- **Model:** Anthropic Claude API. Default model `claude-opus-5-5` ($4 per million input tokens / $20 per million output, Anthropic list price, Nov 2026). **Cost estimate:** a summary of ~2,000 input + 300 output tokens ≈ **$0.014**. At 300 leads × 5 AI actions/month ≈ **$21/tenant/month**, well within the AMD 60,000 add-on. Whether a cheaper model (for example `claude-haiku-5-5`, $0.10/$0.50) is good enough for routine tagging is a founder decision, to be made after a small evaluation on real Armenian/Russian notes.
- **Guardrails:** grounding only in tenant-approved facts; refuse to state prices or availability not in the facts list; log every AI action (`ai_actions`) with the input hash and output; per-tenant monthly cap; PII minimisation; no training on customer data (confirm in the provider's terms).
- Source: Anthropic pricing page https://platform.claude.com/docs/en/about-claude/pricing (verify before quoting).

## 10. Infrastructure cost (pilot phase) [E]

| Item | Monthly | Note |
|---|---|---|
| Supabase Pro (1 org; production + small staging) | ~$25 + compute (~$10–45) | [F] supabase.com/pricing via secondary guides (`13` §6) |
| EU VPS for app + worker + n8n | ~€10–25 | [E] verify the provider's price list |
| Transactional email | $0–15 | [E] |
| Error tracking / uptime | $0–26 | free tiers first |
| Telegram | $0 | Bot API is free |
| Make/Zapier for the Meta connector (until the own app is approved) | ~$10–30 | [E] verify plan limits |
| AI (P1) | ~$20/tenant | §9 |
| **Total for 1–5 tenants** | **~$80–170/month** | Below one Agency Start subscription |

## 11. Security baseline (before any real customer data)

1. TLS everywhere; HSTS; secure cookies.
2. 2FA for Super Admin and Owner.
3. RLS on every tenant table + automated cross-tenant tests.
4. Secrets in environment variables / a vault, never in the repository; rotation documented.
5. Webhook verification (source secrets, Meta `X-Hub-Signature-256` when native, Telegram secret token).
6. Input validation (Zod); output encoding; CSP headers.
7. Least-privilege service keys; the service role only in the worker.
8. Audit log for sign-ins, exports, deletions, role changes, reassignments, settings.
9. Logs without PII; error reports scrubbed.
10. Dependency scanning in CI; monthly patching.
11. Backups encrypted; restore tested.
12. Incident procedure: detect → contain → notify the customer within 72 h → report.

## 12. Data protection, privacy and retention

| Topic | Approach | Status |
|---|---|---|
| Applicable law | Armenia: Law on Protection of Personal Data (2015, amended) | [F] English translation: https://translation-centre.am/pdf/Translat/HH_orenk/2015/HO-49-N_18052015_14062023_en.pdf ; overview: https://www.dlapiperdataprotection.com/index.html?c=AM&t=law |
| Roles | The **customer is the controller** of buyer data; **RISEUP is the processor** | Data processing addendum in every contract |
| Lawful basis and notice | Buyer submits an inquiry and expects contact. Forms show a short privacy notice naming the developer and RISEUP as processor. | Draft the notice HY/RU/EN |
| Cross-border transfer | Hosting in the EU. Armenia's list of countries with adequate protection (2023) must be checked for the hosting country and for Telegram's processing. | **[GAP] 1-hour local lawyer review before the first live pilot** |
| Telegram | Phone numbers in Telegram alerts are a tenant setting (default on, direct messages only; supervisor alerts never contain phones) | LD FR-15/16; legal review item |
| Retention | Default: active leads kept; closed leads anonymised **24 months** after closure; raw `source_events` deleted after **90 days**; audit log kept 3 years | Configurable per tenant |
| Data subject rights | Export and delete per contact; logged | P0 |
| Marketing consent | Reactivation campaigns (P1) only for contacts with a lawful basis; opt-out flag respected everywhere | P1 |
| International (later) | GDPR readiness: DPA, records of processing, EU hosting already in place | Phase 3 |

## 13. Scalability path (do not build now)

Read replicas for dashboards → materialised views per tenant per day → partition `lead_events` by month → queue workers scaled horizontally → per-region deployments for international customers.
