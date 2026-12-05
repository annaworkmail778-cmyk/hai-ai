# 01 — Executive Summary

**RISEUP — Real Estate Revenue & Operations Platform**
**Prepared:** 4 December 2026 (Asia/Yerevan) · **Status:** research and strategy for approval. **No code, no MVP, no UI screens.**
**Folder:** `docs/real-estate/research/` (18 documents, listed in §6).

---

## 1. The answer in one paragraph

Build **RISEUP Revenue Desk**: a managed system for **residential developers in Yerevan and the four nearby regions**. It makes sure **every paid buyer inquiry is captured, owned by a named manager, answered against a 5-minute target, followed up, and traced to visit → reservation → sale with ad spend attached**, and it gives the owner a **19:00 Telegram report** on where buyers are being lost. Sell it as a **30-day paid pilot (AMD 390,000, upfront)** that converts to **AMD 290,000/month**. Open doors with a **free Response Benchmark** that measures each developer's real response times. Do not build a generic CRM, an AI chatbot, or an inventory system first. Most of the build is already specified in the existing Lead Desk pack.

## 2. Why this, in five facts

1. **Developers hold the money.** More than half of Yerevan housing sales are new builds, and **89% of those buyers bought directly from developers** (reported) [`02` R3]. One 65 m² apartment ≈ **AMD 35.75M** at current prices [`02` R2, A].
2. **The market is getting more price-sensitive.** The mortgage tax refund ended in Yerevan in 2025 and ends in Aragatsotn, Ararat, Armavir and Kotayk on **1 January 2027** [`02` R4]. Each lead matters more.
3. **Inquiries are lost everywhere.** US secret-shopper studies found more than a third of online real estate inquiries got no reply [`02` R17]. Armenian data doesn't exist. **We will create it with the benchmark.**
4. **The product's cost is small next to one sale.** Year-1 cost ≈ AMD 3.87M. **Break-even = 0.54 extra sales per year** [`07`].
5. **It is fast to build.** ~80% is specified in `lead-desk-implementation-pack.zip` (~89–119 build hours). Pilot-ready by **Day 14** [`09`].

## 3. Executive decision

### 3.1 The strongest product opportunity
**O1 — Lead Response & Revenue Control** (score **7.7/10**, vs 5.8 for a developer inventory desk and 5.3 for an AI multichannel inbox; `05`). It is measurable within a week, needs no new Meta approvals for the MVP, sits next to Bitrix24 instead of replacing it, and is already specified.

### 3.2 The exact first customer segment
**Residential developers in Yerevan, Kotayk, Ararat, Armavir and Aragatsotn with 1–3 projects actively selling, 3–10 sales staff, and running Meta/Instagram ads.** Decision maker: the owner or sales director. Estimated 40–100 companies [E]. Agencies come second, on a cheaper plan.

### 3.3 Top 5 MVP features
1. **Capture** from website forms, Meta Lead Ads (via an approved connector), email/portal notifications, and 4-field quick-add for calls and DMs, with duplicate detection.
2. **Assignment + Telegram alerts** with one-tap Accept / Contacted.
3. **5-minute target, 15-minute escalation** to the sales head, plus **D+1/3/7 follow-ups** and a required lost reason.
4. **Stages to sale** (visit → reservation → won) with **ad spend entry → cost per lead / visit / reservation / sale by source**.
5. **Owner dashboard + 19:00 Telegram/email report** in Armenian.

### 3.4 The strongest financial value proposition
> *"You pay for every inquiry. We make sure none of them is wasted, and we show you which ads actually sell apartments. If RISEUP helps you save one sale in two years, it has paid for itself."*

That is the break-even of 0.54 sales/year at the assumed margin. It is a **break-even statement, not a promise**. In the 25%-attribution conservative scenario, modelled value is ~AMD 1.28M/month against a cost of AMD 290k (`07` §3).

### 3.5 Recommended pricing (test prices, AMD; ≈ $ at 360)
| Offer | Price |
|---|---|
| Response Benchmark | Free (max 30 companies) |
| Sales Leak Audit (optional) | AMD 150,000 (~$417), credited to a pilot |
| **30-day pilot** | **AMD 390,000 (~$1,083), 100% upfront**, live in 5 working days or a refund |
| **Developer Professional** | **AMD 290,000/month (~$806)**, setup waived after the pilot; founding customers −25% for 6 months |
| Agency Start | AMD 120,000/month + AMD 150,000 setup |
| Developer Enterprise | From AMD 490,000/month + setup from AMD 750,000 |
| Custom development | AMD 14,000/hour |

### 3.6 Realistic development scope for 20 days
- **Day 7:** live demo v1 (form → Telegram alert → Contacted).
- **Day 10:** full lead life cycle (timers, follow-ups, stages to sale).
- **Day 14:** pilot-ready (owner dashboard, ad spend and cost per sale, daily report, Meta via connector, security baseline).
- **Days 15–20:** 1–3 pilots live.
- **Not in 20 days:** unit board/reservations, AI, Instagram/WhatsApp inbox, native Meta app, telephony, CRM sync, Russian UI. All are P1/P2 (`09`).

### 3.7 Fastest route to the first $3,000 collected
**Warm introductions + the Response Benchmark → in-person 30-minute meeting with a live demo on their project → pilot invoice on the spot.** Three pilots = AMD 1,170,000 ($3,250). Or two pilots + two paid audits = AMD 1,080,000 ($3,000) (`08` §5). Pipeline needed: ~30 benchmarks → ~18 meetings → ~8 proposals → 2–3 paid. **All payments must clear by 23 December.** Meta ads are a small test (AMD 150–250k) and are not relied on for the first sales.

**Honest odds:** ~**25–35%** of reaching $3,000 collected by Day 20 [E]. Reaching $1,000–3,000 is more likely. The pre-holiday timing and developers' multi-person decisions are the main reasons (`18` R1).

### 3.8 Biggest risks
1. **Time to cash:** a 20-day window that ends at the New Year slowdown (R1).
2. **Pain intensity:** owners may believe their team answers fast. The benchmark settles it (R2).
3. **Two founders, two jobs:** building and selling at the same time (R3, R5).
4. **Adoption:** managers must press "Contacted", or the numbers are empty (R4).
5. **Payment delays** through approval chains (R13).
Mitigations and go/no-go gates on Days 5, 10, 14 and 20 are in `17` §3 and `18`.

### 3.9 The first 5 actions for tomorrow (Saturday 5 December)
1. **Approve or amend this folder** (30–60 min, both founders). Decide hosting: Supabase (recommended) or Hetzner Postgres (`11` AD-2).
2. **F2: build the developer list v1 (60 companies)** from gis.yerevan.am, estate.am/myrealty.am new-building sections and the Meta Ad Library, with each company's public channels.
3. **F2: send the first 10 Response Benchmark inquiries** (website forms and Instagram DMs), timed in the benchmark sheet (method in `14` §6).
4. **Both: message 10 warm contacts**, starting with the existing real estate client (`docs/archive/hai-ai-30-day/ARMENIA_LEADS.md` #30). Ask for a meeting or two introductions to developer owners and sales directors.
5. **F1: create the `riseup-revenue-desk` repository and run Lead Desk prompt 00** (repository audit), with the updates from `09`, `11` and `12`. Read the Next.js guide in `node_modules/next/dist/docs/` first.

## 4. What we did not find (and must learn from customers)

How Armenian developers actually route inquiries; their response times; their CRM usage; their ad spend; their margin; local integrator prices; whether portals have APIs; whether Armenian virtual numbers are available on cloud PBX platforms; the status of the draft realtor law; the current consolidated data protection rules for cross-border transfer. See `02` §6 and `18` §2.

## 5. Relationship to earlier RISEUP work

- **Builds on** the Lead Desk implementation pack (29 Nov 2026). It adds the revenue layer, renames the roles to Owner/Manager/Agent, and moves the database to Supabase.
- **Reuses** the real estate demo concept on riseup-group.com (`src/components/demos/realestate.tsx`) for the P1 unit board.
- **Disagrees in part** with the 22 Nov 2026 validation report, which preferred clinics for fast cash. The reasoning and the fallback trigger are in `18` §4.

## 6. Document index

| # | File | Content |
|---|---|---|
| 01 | `01_EXECUTIVE_SUMMARY.md` | This decision |
| 02 | `02_MARKET_RESEARCH.md` | Armenian market, developers vs agencies, international evidence, **source register** |
| 03 | `03_COMPETITOR_ANALYSIS.md` | 12 competitors and competitor groups, feature matrix, positioning |
| 04 | `04_CUSTOMER_PAIN_POINTS.md` | Ranked pains, root causes, buyer language |
| 05 | `05_PRODUCT_STRATEGY.md` | Top 3 opportunities scored; recommendation |
| 06 | `06_FEATURE_PRIORITY_MATRIX.md` | Modules A–J with P0/P1/P2 |
| 07 | `07_ROI_AND_FINANCIAL_MODEL.md` | Three scenarios, break-even, ROI calculator spec |
| 08 | `08_PRICING_AND_PACKAGES.md` | Packages, add-ons, $3,000 combinations |
| 09 | `09_MVP_SCOPE.md` | P0/P1/P2; what is built by Day 3/7/14/20 |
| 10 | `10_USER_JOURNEYS_AND_UX.md` | Personas, journeys, IA, dashboard, visual direction |
| 11 | `11_TECHNICAL_ARCHITECTURE.md` | Stack, tenancy, roles, AI layer, security, privacy |
| 12 | `12_DATABASE_SCHEMA.md` | ERD, tables, metrics, RLS |
| 13 | `13_INTEGRATION_FEASIBILITY.md` | Meta, Instagram, WhatsApp, Telegram, phone, CRMs, portals |
| 14 | `14_CUSTOMER_VALIDATION_PLAN.md` | Interview questions, benchmark, pilot offer, intent signals |
| 15 | `15_SALES_AND_GO_TO_MARKET.md` | Channels, scripts, Meta test, landing page |
| 16 | `16_DEMO_VIDEO_STORYBOARD.md` | 90-second film, scene by scene |
| 17 | `17_20_DAY_EXECUTION_PLAN.md` | Day-by-day plan, milestones, go/no-go |
| 18 | `18_RISKS_AND_ASSUMPTIONS.md` | Risk register, assumptions, facts vs hypotheses |
