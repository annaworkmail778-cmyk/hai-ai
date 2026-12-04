# 05 — Product Strategy

Labels: [F] fact, [E] estimate, [A] assumption, [H] hypothesis (see `02` §0).

## 1. Top 3 product opportunities

| | **O1 — Lead Response & Revenue Control** | **O2 — Developer Inventory & Reservation Desk** | **O3 — AI Multichannel Inbox for Agencies** |
|---|---|---|---|
| What it is | Every inquiry captured, owned, answered against a timer, followed up, and traced to visit → reservation → sale, with ad spend. Owner report every evening. | Unit board for each project (floors × units, status, price), 48-hour reservations, a buyer-facing availability page, agent and broker access | One inbox for Instagram DM, WhatsApp, Telegram and portals, with AI first replies, FAQ answers and qualification |
| Main buyer | Developer owner / sales head | Developer sales head | Agency owner |
| Builds on | `lead-desk-implementation-pack.zip` (fully specified) | `src/components/demos/realestate.tsx` (interactive demo already exists) | Prior Lead Recovery research |

### Scoring (1–10, higher = better for RISEUP now)

| Criterion | Weight | O1 | O2 | O3 |
|---|---|---|---|---|
| Severity of problem | 1.0 | 9 | 6 | 7 |
| Frequency | 1.0 | 10 | 6 | 9 |
| Financial impact | 1.5 | 9 | 6 | 5 |
| Willingness to pay [H] | 1.5 | 7 | 6 | 4 |
| Competition (10 = little) | 1.0 | 6 | 5 | 3 |
| Development complexity (10 = simple) | 1.0 | 7 | 6 | 3 |
| Time to MVP (10 = fastest) | 1.5 | 8 | 6 | 3 |
| Sales cycle (10 = shortest) | 1.0 | 5 | 4 | 7 |
| Recurring revenue potential | 1.0 | 8 | 7 | 7 |
| Ability to demonstrate ROI | 1.5 | 8 | 5 | 6 |
| Armenian market fit | 1.0 | 8 | 7 | 6 |
| International scalability | 0.5 | 7 | 6 | 5 |
| **Weighted total (of 135)** | | **104.5** | **78.5** | **71.5** |
| **Normalised (of 10)** | | **7.7** | **5.8** | **5.3** |

Notes on the scores:
- **O3 is low on complexity and time to MVP** because Instagram DM and WhatsApp automation for *other* businesses needs Meta App Review (Advanced Access) and business verification. That cannot be relied on within 20 days (`13`). Kommo and respond.io already do it. WhatsApp's 2026 policy restricts general-purpose AI assistants [F, `13`].
- **O2 is a strong *add-on* but a weak *entry point*.** Developers who already have a unit table in Excel feel this pain less, and the ROI is harder to show than "unanswered inquiries".
- Two other ideas were considered and rejected for now: **portal listing sync for agencies** (no public APIs; scraping risk) and **ad-spend analytics alone** (it needs O1's outcome data to mean anything).

## 2. Recommendation: one primary direction

> **Build and sell O1 — "RISEUP Revenue Desk": lead response and revenue control for residential developers in Yerevan and the four nearby regions, delivered as a managed service.** Add a light version of O2 (unit status on the lead, project/unit selector, simple availability board) as the first P1 upgrade. Add AI only where it saves manager time *with human approval* (P1).

### Why O1
1. **The money is obvious.** One apartment is ~AMD 36M in revenue, ~AMD 7M in margin [E, A]. The annual price of the product is about **half of one apartment's margin** (`07`).
2. **It is measurable from Day 1.** Response time and the share of uncontacted leads are visible within a week of the pilot. A sales uplift takes months, and we never promise it.
3. **It is already specified.** The Lead Desk pack has requirements, schema, API, n8n flows, tests and prompts. Only ~20% new scope is needed: ad spend, visit/reservation stages, project/unit fields, and a 3-day pilot dashboard (`09`).
4. **Integration risk is low.** Website forms, Meta Lead Ads through an approved connector, email/portal forwards, and manual quick-add can all be done without new Meta approvals (`13`).
5. **It can sit next to Bitrix24.** We don't need the customer to rip anything out.
6. **It scales to agencies** (cheaper package) **and abroad** (Georgia, diaspora developers, CIS) without a redesign.

### Why not the most impressive idea
An AI chatbot that talks to buyers on Instagram and WhatsApp *looks* more impressive. But it depends on Meta approvals we don't have, competes with funded tools, carries legal and customer-service risk if it promises prices or availability, and is hard to prove in money. It is **P2**, and even then human-approved.

## 3. Product principles

1. **Measure before you automate.** Show the leak, then close it.
2. **Every inquiry has an owner and a clock.**
3. **Honest numbers.** Self-reported contact is labelled as self-reported. Reports say "operational metrics, not proof of sales results" (Lead Desk FR-30).
4. **Sit alongside, don't replace.** RISEUP owns response-control data. The customer's CRM, if any, owns deals.
5. **Phone-first for managers, evening-report-first for owners.**
6. **Humans approve anything a buyer will read.** AI drafts; people send.
7. **Armenian first**, Russian and English next.

## 4. Product scope by layer

| Layer | MVP (20 days) | P1 (after pilot validation, weeks 4–10) | P2 (later) |
|---|---|---|---|
| Capture | Website form webhook, Meta Lead Ads via an approved connector, email/portal-notification forwarding, manual quick-add (phone, DM, walk-in, broker) | Missed-call capture via cloud PBX; Telegram buyer bot; Google Sheets import | Instagram DM + WhatsApp inbox (after Meta approvals) |
| Control | Round-robin/project assignment, 5/15-minute timers, escalation, follow-up D+1/3/7, lost reasons | Working-hours rules per manager, vacation hand-off | Predictive "at-risk lead" |
| Pipeline | Stages incl. **visit scheduled/done, reserved, won, lost** | Unit linked to lead; reservation expiry | Contract/payment tracking (only via integration) |
| Inventory | Project + unit type fields on the lead | Light unit board and statuses (reuse the demo) | Buyer-facing availability page; broker portal |
| Money | **Ad spend per source per month (manual entry or CSV)** → cost per lead / visit / reservation / sale | Meta Ads Insights import (own app) | Multi-touch attribution |
| AI | none required | Lead summary, reply drafts (HY/RU/EN), call-note structuring, all human-approved | FAQ auto-reply on owned channels within policy |
| Reporting | Owner dashboard + 19:00 Telegram/email report + weekly report | Manager leaderboard, coaching view | Benchmarks across customers (anonymised, with consent) |

## 5. Business model in one line

**Paid pilot → managed subscription → integrations and custom work.** Details in `08`.
