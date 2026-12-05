# 06 — Feature Priority Matrix

**Priorities:** **P0** = needed for the first demo and paid pilot (by Day 14). **P1** = after the first pilots confirm demand (weeks 4–10). **P2** = later, or only on a signed contract.

**Scoring:** Value = money impact × how often it is used (1–5). Demo = how convincingly it can be shown in 90 seconds (1–5). Effort = build days with Claude Code assistance, one developer [E]. Risk = dependency on third-party approvals (L/M/H).

"LD-FR-xx" refers to requirement IDs in the existing Lead Desk pack (`lead-desk-implementation-pack.zip` → `02-product-requirements.md`), which is reused.

## A. Unified lead management

| Feature | Dev | Agency | Value | Demo | Effort (d) | Risk | Priority | Notes |
|---|---|---|---|---|---|---|---|---|
| Central lead list (filters: project, source, stage, owner, late) | ✔ | ✔ | 5 | 4 | 1.5 | L | **P0** | LD-FR-27/31 |
| Lead source tracking (source + campaign/UTM) | ✔ | ✔ | 5 | 4 | 0.5 | L | **P0** | Needed for cost per sale |
| Lead profile + full event history | ✔ | ✔ | 4 | 4 | 1 | L | **P0** | LD-FR-03/26 |
| Stages incl. visit, reservation | ✔ | ✔ (viewing) | 5 | 4 | 0.5 | L | **P0** | Extends LD-FR-25 |
| Duplicate detection (phone/email + project) | ✔ | ✔ | 4 | 3 | 1 | L | **P0** | LD-FR-06…10 |
| Lead categorisation (buyer type, budget, rooms, mortgage yes/no) | ✔ | ✔ | 3 | 3 | 0.5 | L | **P0** (fields only) | Simple fields |
| Priority scoring (rules: hot = visit requested / budget fits) | ✔ | ✔ | 3 | 3 | 1 | L | P1 | Rules first, never "AI score" in MVP |

## B. Lead distribution

| Feature | Value | Demo | Effort | Priority | Notes |
|---|---|---|---|---|---|
| Round-robin per project | 4 | 4 | 1 | **P0** | LD-FR-11 |
| Manual / fixed-owner modes | 3 | 2 | 0.3 | **P0** | |
| Unassigned-lead alert | 4 | 3 | 0.3 | **P0** | LD-FR-12 |
| Reassignment with history | 4 | 3 | 0.5 | **P0** | LD-FR-13 |
| Workload balancing (by open leads) | 3 | 3 | 1 | P1 | |
| Working-hours / vacation rules per manager | 3 | 2 | 1 | P1 | |

## C. AI sales assistant (all **P1** or later)

| Capability | Mode | Value | Risk | Priority | Rule |
|---|---|---|---|---|---|
| Lead summary from notes/messages | AI-assisted, internal only | 3 | L | P1 | No buyer sees it |
| Suggested next action | AI-assisted | 3 | L | P1 | Suggestion only |
| Follow-up message drafts (HY/RU/EN) | **Human approves** before send | 4 | M | P1 | Never auto-send price, availability, discounts or legal terms |
| Call-note structuring (voice → fields) | AI-assisted | 3 | M | P1 | Needs the buyer's consent to record calls |
| Intent detection / language detection | Automated, internal | 2 | L | P1 | Tags only |
| FAQ auto-reply (location, hours, "a manager will call") | **Fully automated, limited** | 3 | M/H | P2 | Only on owned channels within Meta/WhatsApp policy; fixed approved answers |
| Autonomous qualification chat | Automated | 3 | H | P2 / not recommended | Wrong promises create legal and reputational risk |

**Never automate:** quoting prices or availability without a live data source, discounts, reservation confirmations, mortgage or legal advice, or anything that creates an obligation.

## D. Follow-up automation

| Feature | Value | Demo | Effort | Priority |
|---|---|---|---|---|
| 5-minute target / 15-minute escalation timers | 5 | 5 | 2 | **P0** (LD-FR-18…21) |
| Follow-up reminders D+1/D+3/D+7 | 5 | 4 | 1.5 | **P0** (LD-FR-22/23) |
| Required lost reason | 4 | 3 | 0.2 | **P0** (LD-FR-24) |
| Unanswered-inquiry alerts to the sales head | 5 | 5 | incl. | **P0** |
| Stale lead detection (no activity 14 days) | 4 | 3 | 0.5 | **P0** |
| Missed-call follow-up | 4 | 4 | 3 + telephony | P1 (needs a cloud PBX) |
| Customer reactivation (old leads for a new project) | 4 | 3 | 2 | P1 (consent rules apply) |
| Scheduled tasks / next action date | 4 | 3 | 0.5 | **P0** |

## E. Sales team performance

| Metric | Priority | Notes |
|---|---|---|
| Response time (median, % within 5/15 min), with data completeness shown | **P0** | LD-FR-28 definitions |
| Contact rate, overdue follow-ups per manager | **P0** | |
| Visits scheduled/done, reservations, sales per manager | **P0** | |
| Lost reasons breakdown | **P0** | |
| Conversion by stage per manager | **P0** (simple funnel) | |
| Activity log (calls, notes) | P1 | Self-reported in MVP |
| Leaderboard / coaching view | P1 | |

## F. Real estate inventory

| Feature | Dev | Agency | Priority | Notes |
|---|---|---|---|---|
| Projects (name, location, status) | ✔ | — | **P0** | Assignment and reports per project |
| Unit type/rooms/price range on the lead | ✔ | ✔ | **P0** | Fields |
| Buildings → floors → units with status (available/reserved/sold) | ✔ | — | P1 | Reuse the interactive demo concept |
| Reservations with expiry | ✔ | — | P1 | |
| Prices, floor plans, photos | ✔ | ✔ (listings) | P1/P2 | Storage + upload |
| Assigned agent per unit | ✔ | ✔ | P2 | |
| Agency listing database + matching | — | ✔ | P2 | Separate agency product |
| Commercial property | ✔ | ✔ | P2 | |

**Developers need** projects, units, statuses and reservations. **Agencies need** listings, owners and matching. That is a different data model, so it is deliberately not in the MVP.

## G. Marketing and advertising analytics

| Feature | Priority | How |
|---|---|---|
| Lead source attribution (source + UTM + campaign name) | **P0** | Form hidden fields; connector fields |
| Monthly ad spend per source/campaign | **P0** | **Manual entry or CSV upload** |
| Cost per lead / qualified / visit / reservation / sale | **P0** | Calculated |
| Revenue by source (sale value entered at "won") | **P0** | |
| Campaign profitability | P1 | Needs a margin assumption |
| Automatic Meta spend import (Insights API) | P1 | `ads_read`; own app; see `13` |
| Google Ads spend import | P2 | |

## H. Owner / management dashboard (**P0**)

It answers, for a chosen period: how many leads came in, how many were contacted (and how fast), how many were missed, how many are in follow-up, the best managers, which sources and campaigns bring visits and sales, where leads are lost (funnel + reasons), ad spend and cost per sale, and an estimated pipeline value (open leads × average price × stage probability, labelled as an estimate).

## I. Integrations — summary (details in `13`)

| Integration | Priority |
|---|---|
| Website forms (webhook / embed snippet) | **P0** |
| Meta Lead Ads via an approved connector (Make/Zapier/LeadsBridge) → our webhook | **P0** |
| Email intake (portal notifications, forwarded inquiries) | **P0** |
| Telegram internal alerts (RISEUP bot) | **P0** |
| Google Sheets import/export | **P0** (export), P1 (import) |
| Meta Lead Ads native (own app, App Review) | P1 |
| Cloud PBX / missed calls | P1 |
| Bitrix24 / amoCRM one-way push at "qualified" | P1 |
| Meta Ads Insights spend import | P1 |
| Instagram DM inbox | P2 |
| WhatsApp Business Platform | P2 |

## J. Platform

| Feature | Priority |
|---|---|
| Multi-tenant with RLS, 4 roles (Super Admin, Owner, Manager, Sales Agent) | **P0** |
| Armenian UI (default) + English | **P0** |
| Russian UI | P1 (strings prepared in P0) |
| Audit log, export, deletion | **P0** |
| Self-service sign-up, billing | P2 |
| Native mobile apps | P2 (mobile web + Telegram instead) |

## The P0 list in one view (what ships for the pilot)

1. Capture: website form, Meta Lead Ads via connector, email/portal forward, quick-add.
2. Lead list + profile + stages to sale + duplicates.
3. Assignment + Telegram alerts with Accept / Contacted buttons.
4. 5/15-minute timers, escalation, D+1/3/7 follow-ups, lost reasons.
5. Owner dashboard + 19:00 report, with ad spend entry and cost per visit/reservation/sale.
