> **Superseded on 2026-11-22 by `docs/business/launch/`** (brand: RISEUP). Kept for history.

# RISEUP: 30-Day $5,000 Master Roadmap

**Created:** 2026-11-22. **Day 1** = the first working day after the team reads this.
**KPI:** **cash received by the end of Day 30 ≥ $5,000** (deposits and paid tests count once received; nothing else counts).

**Label legend:**
- [FACT] = sourced
- [ASSUMPTION] = our estimate
- [MISSING] = not found in the project

**Package contents** (this folder):

| File | Purpose |
|---|---|
| `PRODUCT_CATALOG_AND_PRICING.md` | What we sell |
| `ARMENIA_LEADS.md`, `RUSSIAN_MARKET_LEADS.md`, `EUROPE_US_LEADS.md`, `BLOGGER_PARTNERS.md` | Who we contact |
| `LEADS_DATABASE.csv` | Import-ready leads |
| `SALES_SCRIPTS.md` | What we say |
| `DEMO_AND_PORTFOLIO_PLAN.md` | What we show |
| `FINANCIAL_TARGET_AND_FORECAST.md` | Cash math, fees, payment rails |
| `DAILY_SALES_TRACKER.csv` | Daily numbers |
| `FIRST_72_HOURS_ACTION_PLAN.md` | Start here |
| `SALES_CONTROL_CENTER.md` | Sheets CRM structure and pipeline stages |
| `OPEN_QUESTIONS_AND_MISSING_ASSETS.md` | What's missing |

---

## 1. What we inspected (summary; detail in the demo plan and open questions)

| Asset | Status |
|---|---|
| riseup-group.com (this repo: Next.js 16, hy/ru/en, 3D, interactive demos, Telegram lead delivery) | **Ready to sell as portfolio.** Brand: RISEUP (decided 2026-11-22) |
| Lead-to-Booking demo video (en/hy, 16:9 + 9:16) | Ready |
| Developer Sales OS + Solar Alerts demos (30 s, en/hy) | Ready |
| Marketing reels 01–05, contest video (Remotion) | Ready as AI-video portfolio |
| Real delivered work: HosDog ordering + dashboard + printer; real-estate WhatsApp-group site; Shtigen hourly automation; AI admin (n8n + ManyChat) | Real. Needs **client permission** to show; the AI admin needs a recorded walkthrough |
| Sales docs: `docs/archive/riseup-os/REVENUE_SPRINT/*` (offers, contracts, proposals hy/en, warm-lead plans) | Reusable |
| Research: `docs/archive/riseup-os/PRODUCT_VALIDATION/*` (incl. the 30-day $5K decision) | Basis for this plan |
| **RISEUP Partnership PDF** | **[MISSING]**: not in the repo or any accessible location |
| **hai-ai.systems** | **[MISSING / UNVERIFIED]**: not reachable from this environment; no search results |
| Command Center docs | Not commercially useful now (paused) |

---

## 2. Challenge of the four-channel strategy (and the changes made)

| Question | Honest answer | Change made |
|---|---|---|
| 1. Highest-probability path? | White-label is still the best *primary* because agencies already have paying clients. **But** in Armenia our likely partners (web studios) are also our competitors, and local prices are low. The fastest *cash* this month will likely come from **warm direct clients + paid tests**, not partnerships | Kept A as primary for **time**. Made **existing warm leads + paid tests** the first-cash engine in week 1 |
| 2. Right customers? | Armenian *marketing/SMM agencies* and *CRM (Bitrix24) partners* fit better than Armenian *web studios*, because marketers sell sites and automations without having developers [ASSUMPTION] | Armenian targeting prioritises marketing agencies + CRM partners; studios get "overflow only" messaging |
| 3. Offers easy to buy? | 15 services was too many | Catalog cut to **3 agency offers + 3 direct offers + 1 paid test + 1 retainer + 1 creator offer** |
| 4. Prices realistic? | International $300 test / $700–3,000 projects fits evidence (rate guides $25–65/h; GoHighLevel builds $500–1,500 per Upwork postings). Armenian prices must be in AMD and lower | Two price lists (USD intl / AMD local) |
| 5. Enough direct selling? | Previous local cold calling produced 0 sales; the problem was targeting and offer, not volume | Direct channel = warm leads + 2 narrow industries only (doc §4 of the catalog) |
| 6. Right geography order? | Strict sequencing (Armenia → RU → Intl) delays international pipelines, which have longer cycles | **Run all three agency markets from week 1**, weighted 30% Armenia / 25% RU-speaking / 45% international outreach volume. **Russia itself is deprioritised** (payment and compliance risk; Meta banned); focus Georgia, Kazakhstan, relocated firms |
| 7. Too many things? | Yes, if bloggers get real time | Bloggers capped at **3 hours/week, Person B only**, validation-only; no building without a deposit |
| 8. Missing before selling tomorrow? | Brand decision (RISEUP vs RISEUP), a one-page agency capability sheet, 4 short Loom demos, payment rails (Payoneer/bank SWIFT details), Upwork/Contra profiles | Day 1–2 tasks |
| 9. What to stop? | Command Center, new research reports, website rebuilds, new product ideas, unpaid custom demos | Stopped for 30 days |
| 10. Single highest-priority first action? | **Call the 4 warm leads (HosDog, real estate client, Babasyan, Shtigen) and send the first 20 agency messages with a paid-test offer, on Day 1** | Day 1 |

**Time allocation** (of combined selling time; delivery time is protected separately):

| Channel | Share |
|---|---|
| A. White-label partnerships | **50%** |
| B. Direct clients (warm leads + 2 industries) | **25%** |
| C. Upwork / Contra | **20%** |
| D. Bloggers | **≤ 5%** (3 h/week, Person B) |

**Reallocation rule:** every Friday, move 10–20 points of time to the channel that produced cash or paid tests (see §5 gates).

---

## 3. Daily operating rhythm

| Time | Person A (tech lead + sales) | Person B (BD + ops) |
|---|---|---|
| 09:00–09:30 | Review tracker; pick today's calls | Review follow-ups due; queue messages |
| 09:30–12:30 | **Sales block:** calls, meetings, proposals | **Outreach block:** research + personalised messages |
| 12:30–13:30 | Upwork: review new jobs and send proposals that A approves | Upwork: shortlist jobs (filters below) |
| 14:00–18:00 | **Delivery block** (paid work only) or demo prep (week 1) | Follow-ups, scheduling, invoices, CRM hygiene |
| 18:00–18:30 | Day review | Update `DAILY_SALES_TRACKER.csv` |

When delivery load exceeds 5 h/day, Person A's sales block drops to 2 h. Person B never stops outreach.

**Upwork shortlist filters:**
- posted < 24 h;
- payment verified;
- client has a hire history;
- fixed price ≥ $300 or hourly ≥ $25;
- clear scope;
- fewer than 20 proposals.

**Categories:** n8n/Make automation, GoHighLevel builds, Next.js/React sites and dashboards, API/CRM integrations, AI-app fix/rescue.

---

## 4. Day-by-day plan (30 days)

**Column legend:**
- **Leads** = new sourced leads added
- **Msgs** = first-touch messages
- **FU** = follow-ups
- **Calls** = calls/meetings
- **UW** = Upwork/Contra proposals
- **Cash** = cumulative cash-received target (realistic path)

| Day | Main objective | Person A | Person B | Leads | Msgs | FU | Calls | UW | Cash |
|---|---|---|---|---|---|---|---|---|---|
| 1 | First cash moves + launch outreach | Call HosDog, the real estate client, Babasyan, Shtigen (scripts in `REVENUE_SPRINT/WARM_LEAD_ACTIONS.md`). Record 2 Looms (riseup-group.com tour; Lead-to-Booking). (Brand: RISEUP) | Import `LEADS_DATABASE.csv` into Sheets. Verify the top 20 leads (contact page, owner name). Send 20 first messages (10 Armenia, 10 intl). Create or refresh Upwork + Contra profiles | 20 | 20 | 0 | 4 | 3 | $0 |
| 2 | Assets ready | Write the 1-page agency capability sheet (PDF) + rate card. Record Loom 3 (n8n workflow) and Loom 4 (Developer Sales OS) | 20 msgs (RU market). Follow up warm-lead promises (send videos). 5 UW proposals with A | 20 | 20 | 4 | 2 | 5 | $0 |
| 3 | First calls; **Gate D3** | Build the white-label "client dashboard" demo (≤ 6 h, illustrative data). Take calls | 20 msgs (intl). 1st follow-ups to Day-1 sends | 20 | 20 | 20 | 2 | 5 | $0–150 |
| 4 | Convert interest into paid tests | Calls; send paid-test invoices the same day | 20 msgs (Armenia: marketing agencies + CRM partners). Follow-ups | 15 | 20 | 15 | 3 | 5 | $150 |
| 5 | **Gate D5**: first payment | Deliver test #1 if paid. Proposal for any warm lead that said yes | 20 msgs (RU). Book calls for A | 15 | 20 | 20 | 3 | 5 | $300 |
| 6 | Delivery + pipeline | Deliver tests. Direct-industry demo pitch (2 local visits) | 20 msgs (intl). 2nd follow-ups (Day-1/2 sends) | 15 | 20 | 20 | 2 | 5 | $450 |
| 7 | **Gate D7**: weekly review | Review numbers with B; reallocate time; improve the message from reply data | Weekly report; clean CRM; blogger shortlist (1 h) | 10 | 10 | 15 | 2 | 3 | $600 |
| 8 | Push tests → projects | After each test: a project proposal with a 50% invoice within 24 h | 20 msgs (Armenia + RU). Follow-ups | 15 | 20 | 20 | 3 | 5 | $800 |
| 9 | Close direct deals | Real estate client CRM / HosDog assistant: collect deposits; start delivery | 20 msgs (intl). 3rd (final) follow-ups to week-1 sends | 15 | 20 | 25 | 3 | 5 | $1,100 |
| 10 | **Gate D10** | Delivery. Calls | 20 msgs. Blogger outreach (5 creators, 1 h) | 15 | 25 | 20 | 2 | 5 | $1,400 |
| 11 | Delivery + proposals | Delivery 4 h; 2 calls | 20 msgs (best-performing segment ×2) | 15 | 20 | 20 | 2 | 4 | $1,600 |
| 12 | Deposits | Send all outstanding proposals; confirm start dates on payment | Payment reminders; follow-ups | 15 | 20 | 20 | 3 | 4 | $1,900 |
| 13 | Upwork conversion | Interviews; deliver fast on any Upwork contract | Shortlist + 6 proposals | 10 | 15 | 15 | 2 | 6 | $2,100 |
| 14 | **Gate D14** | Two-week review; drop or boost channels | Weekly report; new lead batch from the winning segment | 20 | 15 | 15 | 2 | 3 | $2,400 |
| 15 | Scale the winner | Calls; retainer pitch to the first satisfied agency | 25 msgs in the winning segment | 20 | 25 | 20 | 3 | 4 | $2,600 |
| 16 | Delivery | Delivery 5 h; 1 call | 20 msgs + follow-ups | 15 | 20 | 20 | 1 | 4 | $2,800 |
| 17 | Collect balances | Hand over projects → final invoices | Invoice tracking; reminders | 15 | 20 | 20 | 2 | 4 | $3,100 |
| 18 | New tests | Calls; paid tests from week-2 replies | 20 msgs | 15 | 20 | 20 | 3 | 4 | $3,300 |
| 19 | Upsell | Offer the retainer / next project to every paying client | Case-study draft (with permission) | 10 | 15 | 20 | 3 | 4 | $3,500 |
| 20 | Delivery | Delivery 5 h | 20 msgs; follow-ups | 15 | 20 | 20 | 1 | 4 | $3,650 |
| 21 | **Gate D21** | Review; decide the final push channel | Weekly report; prioritise hot pipeline | 10 | 10 | 20 | 2 | 3 | $3,800 |
| 22 | Close hot deals | Proposals → deposits | Follow-ups on all open proposals | 10 | 15 | 25 | 3 | 4 | $4,000 |
| 23 | Delivery + close | Delivery; 2 closing calls | 15 msgs; reminders | 10 | 15 | 20 | 2 | 4 | $4,150 |
| 24 | Collect | Final invoices for finished work | Payment chasing (polite, documented) | 10 | 15 | 20 | 2 | 3 | $4,350 |
| 25 | Last new tests | Only tests deliverable in ≤ 3 days | 15 msgs | 10 | 15 | 15 | 2 | 3 | $4,500 |
| 26 | Retainers | Close a retainer (prepaid) | Retainer paperwork | 5 | 10 | 20 | 2 | 3 | $4,650 |
| 27 | Delivery | Finish open projects | Reminders | 5 | 10 | 15 | 1 | 2 | $4,800 |
| 28 | Collect | Hand over → balances | Invoice follow-up | 5 | 10 | 15 | 1 | 2 | $4,900 |
| 29 | Close out | Last collections; testimonials | Testimonials, referrals | 0 | 5 | 15 | 1 | 2 | $5,000 |
| 30 | **Gate D30** | Final numbers; next-30-day plan | Final report: cash, signed value, outstanding, pipeline, MRR | 0 | 0 | 10 | 0 | 0 | **$5,000 target** |

**Totals [ASSUMPTION]:** ~390 leads, ~520 first messages, ~550 follow-ups, ~60 calls, ~115 proposals.

**End-of-day review (every day):**
- Were the message/follow-up targets hit?
- Any payment request sent today?
- Any invoice overdue?
- What one thing improves tomorrow?

---

## 5. Decision gates and pivot rules

| Gate | Success | Failure | Action |
|---|---|---|---|
| **D3** | ≥ 60 messages sent, ≥ 3 replies, warm leads all contacted, ≥ 2 calls booked | < 2 replies | Rewrite the first message (shorter, a more specific demo); check deliverability (warm up the sending email; use LinkedIn) |
| **D5** | ≥ 1 payment received (any channel) **or** ≥ 2 paid-test invoices sent | 0 invoices sent | Lower the paid test to $250 / 90k AMD. Person A makes 10 direct calls to Armenian marketing agencies |
| **D7** | ≥ $300 received, ≥ 8 positive replies, ≥ 5 calls | < $150 and < 4 calls | Shift 20% of time from the weakest market to the best-replying market. Upwork: change the profile headline to the single niche with the most views |
| **D10** | ≥ $1,000 received, ≥ 1 project deposit | < $500 | Drop the worst agency market entirely. Direct channel: offer warm leads a smaller fast package. Consider the GoHighLevel-only niche on Upwork |
| **D14** | ≥ $2,000 received, ≥ 2 paying clients, ≥ 1 repeat or retainer conversation | < $800 | **Pivot primary to whichever channel produced money** (e.g., if Upwork paid and agencies didn't, make Upwork 50%) |
| **D21** | ≥ $3,500 received, pipeline of proposals ≥ $3,000 | < $2,000 | Stop new outreach in weak segments; 100% on closing + collection + upsells |
| **D30** | ≥ $5,000 received | — | Report cash vs signed vs outstanding vs pipeline vs MRR; plan the next 30 days |

**Stop rules:**
- **Bloggers:** stop at D14 if no creator agrees to a paid pre-sale or minimum guarantee.
- **Any market:** stop at D10 with < 2 positive replies per 50 messages.

---

## 6. Rules we follow
- Invoice before work.
- Paid test before any custom build for a new partner.
- No free custom development.
- No unlimited revisions (2 rounds included).
- Written scope for everything.
- Never count unpaid invoices as revenue.
- Never message people who opted out.
- Upwork clients stay on Upwork for payment.
