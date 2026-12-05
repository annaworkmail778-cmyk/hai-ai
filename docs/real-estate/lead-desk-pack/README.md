# RISEUP Lead Desk — Implementation Pack (Developer Edition)

**Prepared:** 29 November 2026 (Asia/Yerevan)
**Status:** Design and documentation only. No code has been written. Nothing is deployed.
**Use:** Read this file first. Then give the prompts in `prompts/` to Claude Code **one at a time, in order**.

---

## 1. What we are building (one paragraph)

RISEUP Lead Desk is a small, managed system that RISEUP installs for a Yerevan residential developer. Every buyer inquiry from a supported source (website form, Meta lead form, or a quick manual entry for phone / Instagram / WhatsApp / walk-in) is recorded once. It goes to one named sales manager, who gets a Telegram alert at once. A 5-minute response target and a 15-minute escalation run on it. Follow-up reminders go out on days 1, 3 and 7. The owner gets a report every evening at 19:00 and once a week. It sits **next to** the developer's current tools. It does not replace them.

It is a **managed implementation**, not self-service SaaS. RISEUP configures each customer. Customers never see n8n or any admin tooling.

## 2. Scope at a glance

| In the MVP (P0) | Not in the MVP |
|---|---|
| Capture: website form webhook, manual quick-add, Meta Lead Ads (only after Meta approval) | Unit chessboard / inventory |
| Contact + Lead model, duplicate detection, full event history | AI chatbot or AI calls to buyers |
| Round-robin and project-based assignment, reassignment | Automatic Instagram DM / WhatsApp capture |
| Telegram alerts with buttons (Accept / Contacted / Open); email fallback | 1C, accounting, payments, contracts |
| 5-min target, 15-min escalation, business hours | Ad campaign management, portal scraping |
| Day 1 / 3 / 7 follow-up reminders; lost reason required | Self-service sign-up and billing |
| Owner dashboard, manager workspace, lead list and details | Mobile apps (the web app is mobile-first) |
| Daily 19:00 report, weekly report | Predictive AI |
| Data export, deletion, audit log, Armenian / Russian / English UI | Multi-branch management |

## 3. Key technical decisions (details in `14-architecture-decisions.md`)

1. **One RISEUP-managed deployment with strict tenant isolation** (Option A), using PostgreSQL Row-Level Security as a second safety layer. A dedicated database for one customer is a paid option.
2. **The app owns the business logic.** Normalization, duplicate detection, assignment, timers, follow-ups and metrics live in TypeScript + PostgreSQL. This keeps idempotency at the data layer and makes it testable. Timers use a Postgres job queue (`pg-boss`) plus a 1-minute reconciliation sweep. We do **not** use long n8n Wait nodes.
3. **n8n is the integration edge.** It runs adapters for sources the app should not talk to directly (Meta Lead Ads, email-to-lead, a client CRM) and n8n error reporting. This is self-hosted Community Edition on RISEUP's server, and clients never get access to it. n8n's licence FAQ allows that use (see §6).
4. **Telegram is internal only.** One RISEUP bot sends alerts to managers and supervisors who have linked their account. It never messages buyers.
5. **Smallest reliable stack:** Next.js (App Router, TypeScript) + a separate Node worker + PostgreSQL + Docker Compose + Caddy (TLS) on one Hetzner Cloud server in Helsinki, plus a separate small demo/staging server.
6. **"Contacted" is self-reported** unless an official channel integration proves outbound contact. The data model keeps these as separate timestamps, and the UI labels them honestly.

## 4. How to use this pack

1. Read `01-repository-audit.md`. It lists what we could and could not inspect.
2. Read `02` (requirements), `03` (architecture) and `14` (decisions). Change anything you disagree with **before** starting.
3. Open Claude Code in the repository where Lead Desk will live. We recommend a **new** repository, `riseup-lead-desk` (see `01`, §5).
4. Paste `prompts/00-repository-audit.md`. Read its report. Approve or correct the plan.
5. Continue with prompts 01 → 12 in order. After each prompt, read the phase summary. Check that tests really ran. Only then go on.
6. Use `15-first-client-delivery-checklist.md` for the first paying developer.

| Order | Prompt | Depends on | Est. effort (hours, with Claude Code) |
|---|---|---|---|
| 00 | Repository audit | — | 1–2 |
| 01 | Project foundation | 00 approved | 4–6 |
| 02 | Database and domain model | 01 | 8–10 |
| 03 | Lead capture and normalization | 02 | 8–10 |
| 04 | Assignment and notifications | 03 | 8–10 |
| 05 | SLA and follow-up automation | 04 | 10–12 |
| 06 | Owner and manager UI | 02–05 | 20–28 |
| 07 | n8n workflows | 03 | 4–6 |
| 08 | Reporting and monitoring | 05, 06 | 6–8 |
| 09 | Security and QA | all above | 10–14 |
| 10 | Deployment readiness | 09 | 5–7 |
| 11 | Onboarding and demo setup | 10 | 5–6 |
| 12 | Final acceptance audit | all | 2–3 |
| | **Total core build** | | **≈ 90–125 hours** (estimate) |

All effort figures are **ASSUMPTIONS** for a developer working with Claude Code. Treat them as planning numbers, not promises.

## 5. The most important warnings

> **⚠ Warning 1. The 10-working-day promise only holds if the core platform exists *before* the first customer pays.** The core build is about 90–125 hours. Configuring one customer is about 20–22 hours for the first and 11–14 for later ones (see `15` §3). If you sell before the core works, use the reduced "P0-lite" scope in `15` §2, or the delivery date will slip.

> **⚠ Warning 2. Meta Lead Ads needs Meta approval.** To read leads for other businesses' Pages, RISEUP's Meta app needs `leads_retrieval` Advanced Access through App Review, and Business Verification. Start this on day 1. Until it is approved, use the honest fallbacks in `06` (WF-01a). **Never** promise "automatic Meta lead capture" in a contract until it works on the customer's real account.

> **⚠ Warning 3. Price conflict on your own website.** riseup-group.com lists a "real-estate system" **from 140,000 AMD setup + 25,000 AMD/month**, as read today. Lead Desk is offered at 750,000 + 150,000 AMD. A developer who checks your site will see this. Before outreach, decide how the two offers differ, and update the site or the proposal wording. This pack does **not** put any price into software (prices change; the code stays neutral).

> **⚠ Warning 4. Do not reuse unverified proof.** The `hai-ai` site contains testimonials and "average results" figures that we could not verify. Its contact form shows "sent" without sending anything (see `01`). Do not reuse either of these in Lead Desk sales material or code.

> **⚠ Warning 5. Legal review before real data.** Lead data (names, phone numbers) is personal data under Armenia's Law on Protection of Personal Data (HO-49-N). Before the first real lead is processed, a lawyer should check the controller/processor terms, the hosting location (EU server), and Telegram as a sub-processor. See `08` §9.

## 6. Verified external facts used in this pack (checked 29 Nov 2026)

| Topic | Fact | Source |
|---|---|---|
| n8n Cloud pricing | Starter €20/mo (annual billing) for 2,500 executions; Pro €50/mo for 10,000; an execution is one full workflow run | n8n.io/pricing |
| n8n licence | Allowed: building and running workflows for clients when clients cannot access n8n or build workflows. Not allowed: "Host n8n as a service and allow your clients to build workflows" | docs.n8n.io licence FAQ |
| n8n Facebook Lead Ads Trigger | Only event: New lead. Facebook allows **one webhook per app**; test and production URLs overwrite each other | docs.n8n.io node page |
| Meta Lead Ads | Retrieving leads requires App Review for `leads_retrieval` (plus Page permissions); leads cannot be retrieved in Development mode except test leads by app-role users; Business Verification follows approval | developers.facebook.com Lead Ads guides |
| Telegram Bot API | Avoid more than ~1 message/second per chat; max 20 messages/minute in a group; ~30 messages/second overall; webhooks need valid TLS on port 443/80/88/8443; use a secret path | core.telegram.org/bots/faq |
| Hetzner Cloud (Helsinki, excl. VAT) | CPX12 (1 vCPU, 2 GB, 40 GB) €9.99/mo; CPX22 (2 vCPU, 4 GB, 80 GB) €16.99/mo; backups from €1.098/mo (7 daily slots); snapshots €0.0143/GB/mo | hetzner.com/cloud/regular-performance |

Anything not in this table and not marked VERIFIED elsewhere is an **ASSUMPTION**. Labels used in the pack: VERIFIED · ASSUMPTION · REQUIRES APPROVAL · REQUIRES CUSTOMER CREDENTIALS · REQUIRES LEGAL REVIEW · NOT IMPLEMENTED · DEMO ONLY.

## 7. File map

```
strategy/lead-desk-implementation-pack/
  00-README.md                          ← you are here
  01-repository-audit.md
  02-product-requirements.md
  03-system-architecture.md             (9 Mermaid diagrams)
  04-database-schema.md                 (SQL schema, RLS, indexes, retention)
  05-api-specification.md               (endpoints + OpenAPI draft)
  06-n8n-workflow-design.md
  07-ux-ui-specification.md
  08-security-and-data-protection.md
  09-testing-and-acceptance.md
  10-deployment-and-operations.md
  11-client-onboarding-and-delivery.md  (intake form + checklists)
  12-demo-environment-and-sales-script.md
  14-architecture-decisions.md          (ADR-001 … ADR-014)
  15-first-client-delivery-checklist.md (effort estimates, P0-lite scope)
  16-traceability-and-consistency-review.md
  n8n/templates/*.json                  (UNTESTED templates — Prompt 07 validates them)
  prompts/00 … 12                       (13 Claude Code prompts)
```

There is no file `13-…`: the brief's item 13 is the `prompts/` folder.
