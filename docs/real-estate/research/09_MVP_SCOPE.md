# 09 — MVP Scope (20-day constraint)

**Starting point:** the Lead Desk pack (`lead-desk-implementation-pack.zip`, 29 Nov 2026) already specifies most of the MVP: requirements, schema, API, n8n flows, tests and step-by-step build prompts. The pack's own estimate is **~89–119 hours** for prompts 00–11 [E, summed from the pack's own table]. That is about **12–16 working days for one developer** with Claude Code assistance. This scope **adds** the revenue layer (stages to sale, ad spend, cost per sale) and **removes** anything not needed for the first pilot.

**One rule:** the demo must run on **real, working software with demo data**, never on mock screens that pretend to work. Demo-only connectors carry a **DEMO** badge (Lead Desk FR-02, AC-8).

## 1. P0 — required for the first demo and paid pilot

| # | Capability | Source | Done when |
|---|---|---|---|
| 1 | Multi-tenant foundation: tenants, users, 4 roles, RLS, Armenian + English UI | LD prompts 01–02 | Tenant A cannot read tenant B (LD AC-7) |
| 2 | Capture: website form webhook; Meta Lead Ads **via an approved connector** → our webhook; email intake (forwarded portal notifications); quick-add (≤4 fields) | LD 03 (+ connector) | Test lead appears in <2 s |
| 3 | Contacts + leads, duplicate detection, event history | LD 02–03 | Same webhook twice = 1 lead |
| 4 | Projects; lead fields: project, rooms, budget, source, campaign/UTM | **New** (small) | Reports split by project/source |
| 5 | Assignment (round-robin per project, manual), reassignment | LD 04 | |
| 6 | Telegram alerts with **Accept / Contacted / Open**; email fallback | LD 04 | Alert <15 s |
| 7 | Timers: 5-min reminder, 15-min escalation, business hours | LD 05 | AC-3 passes |
| 8 | Follow-ups D+1/3/7, next-action date, required lost reason | LD 05 | |
| 9 | Stages: new → assigned → contacted → qualified → **visit scheduled → visit done → reserved → won / lost** | LD + **new** (visit done) | Allowed transitions enforced |
| 10 | **Ad spend entry** (month × source × campaign) + CSV upload | **New** | Cost per lead/visit/reservation/sale shown |
| 11 | Owner dashboard: inflow, contacted, late/missed, follow-ups due, funnel, sources, managers, lost reasons, spend & cost per sale, pipeline estimate | LD 06/08 + **new** | Numbers = SQL counts (LD AC-6) |
| 12 | Manager mobile workspace: New / Late / Due today / My leads | LD 06 | Usable at 360 px |
| 13 | Daily 19:00 report (Telegram + email), weekly report | LD 08 | |
| 14 | Admin (RISEUP-only): create tenant, projects, users, sources, test lead | LD 06/11 | Onboarding <2 h |
| 15 | Audit log, CSV export, deletion | LD 09 | |
| 16 | Demo tenant "Ararat Hills Residence" (fictional) with 90 days of realistic generated data | LD 11 | Demo script runs in 7 min |

### Explicitly **not** in P0
Unit board and reservations engine; AI features; Instagram DM / WhatsApp inbox; native Meta app; telephony; CRM sync; Russian UI (strings only); self-service sign-up and billing; native apps; agency listings.

## 2. P1 — after 1–3 pilots confirm demand (weeks 4–10)

Russian UI; native Meta Lead Ads app (App Review started in week 2 so it is ready by then); missed-call capture via cloud PBX; Bitrix24/amoCRM push; Meta Ads Insights import; AI assistant (summary, reply drafts, next action, human-approved); light unit board + reservations (from the existing demo concept); manager leaderboard; Google Sheets import; ROI view with measured data.

## 3. P2 — future

Instagram DM and WhatsApp inbox; FAQ auto-replies within policy; buyer-facing availability page; broker portal; agency listing database and matching; predictive scoring; self-service SaaS and billing; mobile apps; international portals; multi-touch attribution.

## 4. What can be built when (one developer + Claude Code; Founder 1)

| By | Build | Demo-able result |
|---|---|---|
| **Day 3** | Not the product yet. **Clickable "sales prototype"** of 3 key screens (owner dashboard, lead list, Telegram alert) built as part of the real Next.js app with seeded data; Response Benchmark form and sheet; repository + Supabase project + CI | Founder 2 can show screenshots in outreach; the benchmark is running |
| **Day 7** | Foundation + schema + capture (form, quick-add) + assignment + Telegram alerts working end-to-end in the demo tenant | **Live demo v1:** "submit a form on a phone → a manager gets a Telegram alert in seconds → press Contacted" |
| **Day 10** | Timers, escalation, follow-ups, stages to sale, lead list/profile, manager mobile view | **Live demo v2:** the full lead life cycle; usable in sales meetings |
| **Day 14** | Owner dashboard, ad spend + cost per sale, 19:00 report, email intake, Meta connector path tested, admin onboarding, security basics | **Pilot-ready:** first customer can go live |
| **Day 20** | Hardening, backups, monitoring, onboarding of 1–3 pilot tenants, ROI calculator page, demo video screens | Pilots live with real leads; the first weekly report delivered |

**Buffer.** Days 15–20 carry customer onboarding. If development slips, cut in this order: email intake → weekly report → CSV upload of spend (keep manual entry) → stale-lead detection. **Never cut:** tenant isolation, timers, Telegram alerts, the owner report.

## 5. Acceptance for "pilot-ready" (Day 14)

All of Lead Desk AC-1…AC-8, plus:
- **AC-9** Ad spend entered for a month and source produces the correct cost per lead, visit, reservation and sale (unit-tested).
- **AC-10** A lead can move through visit scheduled → visit done → reserved → won, with sale value captured at won.
- **AC-11** Owner dashboard and 19:00 report show the same numbers for the same period.
- **AC-12** Onboarding a new tenant (2 projects, 6 users, 3 sources) takes a RISEUP operator ≤2 hours using the admin screens and checklist.

## 6. Pilot definition of success (agreed with the customer in writing)

| Metric | Target at day 30 |
|---|---|
| Share of inquiries recorded in the system (vs their estimate) | ≥ 90% |
| Median first response time (business hours) | Measured and improved vs week 1 |
| Share of leads with a recorded contact within 15 business minutes | Measured; target agreed per customer |
| Leads with no follow-up overdue > 3 days | < 10% |
| Owner opened ≥ 15 of the daily reports | Yes |
| Managers using it daily | ≥ 80% of the team |

These are **usage and process** outcomes we can influence. Sales outcomes are reported, never promised.
