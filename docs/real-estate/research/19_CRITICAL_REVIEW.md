# 19 — Critical Review of Documents 01–18

**Reviewer stance:** independent and sceptical. The goal is to find where documents 01–18 are wrong, optimistic or unsupported, not to defend them. Labels as before: [F] sourced fact, [E] estimate, [A] assumption, [H] hypothesis.

**Bottom line of this review:** the *direction* (help developers stop wasting paid inquiries) is plausible, but documents 01–18 **overstate how expensive the problem is proven to be, lean on an ROI model that cannot fail, price above what local evidence supports, and plan more building and selling than two people can do in 20 days.** The product should be **modified**, not built as specified.

---

## 1. Is the problem expensive enough for Armenian developers?

**What the research actually proves:** nothing about Armenian developers' response behaviour. Every operational claim about Armenia is a hypothesis (`02` §2 says so itself). The "lead loss" evidence is from US agents and brokerages, mostly vendor or trade-press studies (`02` §4). The US resale agent market is structurally different from Armenian off-plan developer sales.

**Arguments that the problem is *less* expensive than claimed:**

| Counter-argument | Evidence | Effect on the thesis |
|---|---|---|
| **It is a seller's market.** Yerevan prices rose ~20% in 12 months; the Central Bank warns of overheating; 40–70% of ready-to-move-in units are already sold [F `02` R2, R3]. | When demand exceeds supply, a lost inquiry is often replaced by the next buyer. | Lost leads may cost **little or nothing** in final sales. |
| **Finite inventory.** A developer sells a fixed number of units per phase (acknowledged in `07` §3.3, but the headline numbers ignore it). | "Incremental sales" are mostly *earlier* sales. | Value is the speed of sell-out and less discounting, which is real but smaller and harder to show. |
| **The owner already sees sales.** Developers track reservations and contracts closely because they are cash. | The "owner can't see" pain (D3) may be weaker than assumed. | Visibility of *inquiries* is the gap, not visibility of *sales*. |
| **89% buy directly from developers** [F weak, R3] | This also means developers don't depend on agents, and buyers come to them anyway. | It supports the volume claim, not the "losing buyers" claim. |

**Arguments that the problem *is* expensive (still valid):**
- Ad spend is real cash, and cost per *visit/sale* by source is usually unknown [H]. This pain survives a seller's market.
- Demand cooled after the Yerevan refund ended (2025 transactions fell [F R1]). Regional refunds end 1 Jan 2027 [F R4]. **In 2027 the market may turn from seller's to buyer's.** That is when this product matters most, *after* our 20-day window.
- Staff turnover taking buyer history away is a durable risk.

**Verdict:** the problem is **plausible but not yet shown to be expensive in Armenia now**. The strongest, most defensible pain is **"we spend on ads and can't see which spend produces visits and sales"** and **"we can't see if inquiries are handled"**, not "you are losing 2 sales a month". The Response Benchmark is the only planned instrument that can prove or kill the thesis. It should be treated as the **primary deliverable of week 1**, ahead of building software.

## 2. Unsupported assumptions

| # | Assumption | Where | Problem | Severity |
|---|---|---|---|---|
| U1 | Baseline: **70% of inquiries contacted in useful time** | `07` §2 | No Armenian data. If the real figure is 90%, most of the modelled value disappears. | **High** |
| U2 | **300 inquiries/month** per developer | `07` | Taken from the brief, not from the market. A small developer may get 60–150. | High |
| U3 | **20% margin** | `07` §1 | Not sourced; developers rarely disclose it. | Medium |
| U4 | Funnel rates (35% / 40% / 20%) | `07` §2 | The 20% visit-to-sale rate is from US homebuilder benchmarks; the rest are invented. | High |
| U5 | Scenario uplifts (+10 to +25 pp contact) | `07` §3 | Arbitrary; no study measures uplift *caused by* such a tool. | High |
| U6 | **25% attribution** as "conservative" | `07` §3.1 | Arbitrary. The real attributable effect could be ~0% in a seller's market. | High |
| U7 | 40–100 developers in the segment | `02` §1.3 | Not counted. Founder 2's list will tell. | Medium |
| U8 | Managers will press "Contacted" honestly and promptly | `09`, `10` | Self-reported data is gameable; adoption is the top delivery risk. | **High** |
| U9 | Telegram is acceptable for staff alerts | `11` AD-5 | Supported only by old usage data [R9]; many staff may prefer WhatsApp. | Medium |
| U10 | Pilot live in ≤5 working days | `08` guarantee | Depends on the customer's web agency, Meta Business Manager owner and staff availability (see §6). | **High** |
| U11 | 30 benchmarks → 18 meetings → 8 proposals → 2–3 paid | `15` §9 | A 60% benchmark-to-meeting rate is very optimistic for an unknown vendor. Prior cold calling (300–400 calls) produced no sale. | **High** |
| U12 | 25–35% chance of $3,000 by Day 20 | `01`, `08` | No basis beyond judgement. This review revises it to **~10–20%** (§7). | High |
| U13 | The mystery-shopper benchmark will be received well | `14` §6 | Some owners will feel tricked; disclosure can backfire. Untested. | Medium |
| U14 | The 89% "bought from developer" figure | `02` R3 | One article, no method. | Low (directional) |
| U15 | AMD 360 per $ | all | Aggregator source; minor. | Low |
| U16 | Make/Zapier can serve as the Meta connector for multiple customers under RISEUP's account | `13` §2 | Needs each customer's Page admin to authorise RISEUP's connector account; terms and multi-client use must be checked. | Medium |
| U17 | Regional pre-1-January rush | `02` §1.2, `14` §10 | Grant Thornton *expects* it [R4]; not observed. | Medium |

## 3. Recalculated ROI and pilot economics

### 3.1 The structural flaw in the ROI model
Because one sale carries ~AMD 7.15M of assumed margin, **any non-zero effect produces a huge ROI.** The model cannot fail on paper, which makes it useless as a decision tool and weak as a sales tool with sceptical owners.

Sensitivity check (same funnel, recomputed):

| Case | Contact rate change | Extra sales / month | Margin @100% | @25% | vs AMD 290k/month |
|---|---|---|---|---|---|
| Doc 07 conservative | 70% → 80% | 0.71 | AMD 5.11M | AMD 1.28M | 4.4× |
| **Team already fast** | 90% → 95% | 0.36 | AMD 2.55M | AMD 0.64M | 2.2× |
| **Seller's market** (lost leads replaced by other buyers; 10% of extra sales real) | 70% → 80% | 0.07 | AMD 0.51M | AMD 0.13M | **0.44× (loss)** |
| **Small developer: 100 inquiries** | 70% → 80% | 0.24 | AMD 1.70M | AMD 0.43M | 1.5× |
| Small developer in a seller's market | 70% → 80% | 0.02 | AMD 0.17M | AMD 0.04M | **0.15× (loss)** |

Computation: unique = inquiries × 0.85; extra sales = unique × Δcontact × 0.35 × 0.40 × 0.20; margin = AMD 7.15M per sale.

**The honest conclusion:** ROI is positive *if* the gap exists, the market is not supply-constrained, and the owner believes the attribution. None of these can be shown inside a 30-day pilot, because a buyer contacted in December signs in January–March [H].

**A more defensible value lens is advertising efficiency:**
- AMD 3M/month ad spend [A] ÷ 25 visits = **AMD 120k per visit** today.
- If better follow-up turns the same spend into 28.6 visits (doc 07 conservative), cost per visit becomes **AMD 105k (−12.5%)**, worth ~AMD 375k/month of spend.
- This is **about 1.3× a AMD 290k subscription.** It is real but not dramatic, and it depends on the customer spending ≥ AMD 2.5M/month on ads.
- **Below ~AMD 2M/month of ad spend, the efficiency lens does not cover AMD 290k.**

### 3.2 Pilot economics (AMD 390,000) from RISEUP's side

| Item | Hours [E] | Note |
|---|---|---|
| Kick-off, data collection, configuration | 6 | |
| Source connections (form, Meta connector), testing | 4–8 | More if the customer's web agency is slow |
| Training (managers, sales head) | 3 | Likely in person |
| 4 weekly reviews + preparation | 6 | |
| Support and fixes during 30 days | 8–12 | First customers will find bugs |
| Final results report | 4 | |
| **Total delivery** | **31–39 h** | |
| Infrastructure + connector share | ~AMD 15k | |

- **Effective rate:** (390k − 15k) ÷ 31–39 h ≈ **AMD 9.6–12.1k per hour (~$27–34)**. That is *below* RISEUP's own custom-development rate (AMD 14k/h). **The pilot breaks even on labour; it is not profitable by itself.**
- **The build is not recovered by 20-day cash.** About 110–140 h of Founder 1's build time (`09`) at AMD 14k/h ≈ **AMD 1.5–2.0M of opportunity cost**, plus AMD 370–660k of cash costs (`17` §4). Three pilots (AMD 1.17M) do not cover that.
- **The business case rests entirely on conversion to subscription.** Month 2+ at AMD 290k with ~6 h/month of support ≈ AMD 48k/h, which is attractive. **If fewer than 2 of 3 pilots convert, the product loses money in its first quarter.**
- **Waiving the AMD 350k setup after the pilot** is fine (the pilot *is* the setup). But the "founding customer −25% for 6 months" takes the subscription to AMD 217.5k, cutting the main profit source by 25% in exactly the period that must fund the build. **Recommend: limit the discount to 3 months, or replace it with a free add-on.**

## 4. Is AMD 290,000/month realistic?

| Anchor | Monthly AMD [E] | Comparison |
|---|---|---|
| Bitrix24 Professional (100 users), licence only | ~72–104k ($199–289) [F `03` S1] | We are **~3–4× the licence** of a tool many developers already own |
| Average gross salary, Armenia | ~311k [F R12] | **We cost about one employee.** An owner will ask: "why not hire a sales coordinator to chase callbacks?" |
| Follow Up Boss Pro (10 users) | ~180k ($499) [F `03` S7] | Mature US product, US-market prices |
| Kommo Advanced, 8 users | ~100k ($35 × 8) [F `03` S6] | Includes WhatsApp/Instagram inbox, which we don't |
| Our own Agency plan | 120k | |

**Assessment:**
- AMD 290k is **defensible only for developers spending ≥ AMD 2.5–3M/month on ads** with ≥5 sales staff, and only if RISEUP's weekly review is perceived as a managed service (a "sales operations person as a service").
- For the median prospect it is likely to be **too high** [H]. The realistic range for software plus a light service, judged against local anchors, is **AMD 150–220k/month** [E].
- **Recommendation:** keep AMD 290k as the list price for "Professional + weekly review", but **add a AMD 180k "Core" tier (no weekly review, 1 project)**. Let interviews decide. Never present 290k without the ad-spend comparison.

## 5. Is the 5-minute response target practical and measurable?

**Practical?** Only partly.
- Sales managers in sales offices are at viewings, on calls, or on site. Five minutes is a US speed-to-lead norm for online leads with dedicated inside sales staff [F R16, vendor].
- After hours, buyers in Armenia may *expect* a reply the next morning [H].
- A hard 5-minute rule with escalation at 15 minutes will feel like surveillance. Sales heads may reject it (U8), and staff may push back.

**Measurable?** Only for some sources.

| Source | Clock starts | Clock stops | Measurable? |
|---|---|---|---|
| Website form, Meta lead form | System receipt time (true) | "Contacted" pressed (self-reported) | **Start yes; stop gameable** |
| Email/portal forward | Email receipt (approx.) | Self-reported | Partly |
| Instagram DM / WhatsApp / phone entered by quick-add | **When someone types it in** | Self-reported | **No.** The real wait before entry is invisible. The metric measures data entry, not responsiveness. |
| Calls through a cloud PBX (P1) | Call time (true) | Outbound call logged (true) | Yes, verified, but not in the MVP |

**Gaming risk:** a manager can press "Contacted" without calling. Nothing in the MVP verifies it.

**Recommendation:**
- Default the target to **15 business minutes**, with 5 minutes as an optional stretch goal. Escalate at 30 minutes, not 15.
- **Report the response metric only for system-captured sources** (forms, Meta, email), and label it "self-reported".
- For quick-add leads, report only follow-up discipline, not speed.
- Add "contact attempt outcome" (reached / no answer / wrong number), which is harder to fake casually.
- Position verified measurement (call logs) as the P1 upgrade.

## 6. Technical dependencies that could delay the MVP

| # | Dependency | Why it delays | Likely delay | Mitigation |
|---|---|---|---|---|
| T1 | **The customer's website is run by an outside web agency** | We need them to add a snippet or change the form's target | 3–10 days | Hosted RISEUP form/landing link as a fallback; or a form-to-email forward |
| T2 | **Meta Business Manager is owned by an SMM agency or a freelancer** | They must authorise the connector for the Page | 2–7 days | Ask in the first meeting; start the access request on signature day |
| T3 | Make/Zapier multi-client setup and terms | One RISEUP account serving several clients' Pages | 1–2 days + compliance check | One connector account per customer, owned by the customer and paid by RISEUP |
| T4 | **Supabase migration of the Lead Desk design** | The pack assumed self-hosted Postgres and its own auth. RLS with Supabase JWT claims, auth hooks for `tenant_id`, and the pg-boss worker connection all need rework. | 1–3 days | Decide on Day 1; or keep the pack's Hetzner design unchanged |
| T5 | Next.js 16 breaking changes (`AGENTS.md`) | Training-data patterns may not work | 0.5–2 days | Read the bundled docs first; keep the UI simple |
| T6 | Business-minute timers, holidays, idempotent jobs | Logic is easy to get subtly wrong | 1–2 days | Use the pack's test cases; consider plain-minute timers in the MVP |
| T7 | Telegram bot linking for every manager | Each person must start the bot; some won't | Ongoing | In-person onboarding; email fallback |
| T8 | Armenian copy quality | Machine-translated UI loses trust | 1 day | A native reviewer for ~150 strings |
| T9 | Email deliverability of reports | New domain, spam folders | 1–2 days | SPF/DKIM/DMARC on Day 2 |
| T10 | Legal review (cross-border, Telegram, mystery shopping) | Needed before real data | 2–5 days to book | Book on Day 1 |
| T11 | Customer data for reports (ad spend, sale values) | Owners may not provide it | Ongoing | Make spend entry part of the weekly review |

**Most dangerous: T1 and T2.** They are outside our control and are not in the "live in 5 working days" guarantee's fine print. **Rewrite the guarantee:** "live within 5 working days *after* we receive website and Meta access".

## 7. Is the 20-day plan achievable with two founders?

**Founder 1's load as planned:**
- Build ~110–140 h (`09`, pack estimate + new scope).
- Selling from Day 4: ~13 demos + closing calls + travel ≈ 30–40 h.
- Onboarding pilots ≈ 15–25 h.
- **Total: ~155–205 h in 20 days ≈ 8–10 h/day, every day, including weekends, with no slack.** Not credible, and the selling will be squeezed first.

**Founder 2's load:** 60-company list, 30 benchmarks (4–6 channels each, timed and tracked) ≈ 30–40 h; 30 report deliveries; ~80 calls; landing page copy, video coordination, ads; pipeline. **Heavy but feasible** if the benchmark is limited to 2–3 channels per company.

**Sales funnel realism:** given that 300–400 earlier cold calls produced no sale, the planned 18 meetings and 8 proposals are optimistic. A more realistic expectation is **8–12 meetings, 3–5 proposals, 0–2 paid** [E].

**Revised probability of ≥ $3,000 collected by 24 December: ~10–20%** [E] (documents 01/08 said 25–35%). The probability of at least one paid engagement (≥ AMD 150k): ~45–60% [E].

**Structural problem:** the plan builds first and sells in parallel. With two people, **the build steals the selling time that the cash target depends on.**

**Fix:** sell first and deliver the first pilots with a thinner product (see §10 and `20`).

## 8. Developers vs agencies for the fastest first $3,000

| Factor | Developers | Agencies |
|---|---|---|
| Ticket for $3,000 | 3 pilots (AMD 390k) | ~4 Agency Start first payments (AMD 270k) or 7 audits (AMD 150k) |
| Number of yeses needed | **2–3** | **4–7** |
| Decision maker | Owner + sales director (+ marketing) | Usually the owner alone |
| Decision speed | Slower (weeks) [H] | Faster (days) [H] |
| Ability to pay | High | Low–medium |
| Pain strength | Ad spend visibility; inquiry handling [H] | Agent control, client ownership [H] |
| ROI case | Strong on paper, weak to prove | Weak (`07` §5) |
| Fit with the MVP | Good | Medium (they need listings, which the MVP lacks) |
| Reference value | High (few developers, visible brands) | Low–medium |

**Verdict:** developers remain the better target **for revenue**, but they are slower. Agencies are a **poor route to $3,000** because they need too many yeses at low prices, and the MVP lacks the listings they need.

**Fastest mix:** 2 developer pilots + 1–2 paid audits, with warm introductions as the main source. Use agencies only for **paid audits** (AMD 100–150k) where an owner is interested. Do not build agency features.

## 9. The 10 most important questions for prospective customers

Each question tests a specific assumption.

| # | Question | Tests |
|---|---|---|
| 1 | "How many inquiries did you receive last month, from which channels? Can you show me where you count them?" | U2; whether they measure anything at all |
| 2 | "Of the units in your current phase, how many are left, and when do you need them sold?" | Seller's-market risk; finite inventory (§1) |
| 3 | "What did you spend on ads last month, and do you know which ad brought the buyers who reserved?" | The strongest pain; ad-efficiency lens |
| 4 | "What happens to an Instagram message or form that arrives at 21:00 on Saturday? Who sees it, and when?" | U1; the core pain |
| 5 | "When did you last find out that a serious buyer was never called back? What happened?" | Whether the pain is real and remembered |
| 6 | "How do you check today whether managers call buyers back? Would your sales team accept their response time being measured?" | U8; adoption and staff resistance |
| 7 | "Who runs your website and your Facebook/Instagram ad account: your staff or an agency?" | T1/T2; the go-live timeline |
| 8 | "What tools do you pay for today, including integrators, and what do they cost per month?" | Price anchors (§4); Bitrix24 coexistence |
| 9 | "If we measured every inquiry for 30 days and showed you exactly where buyers drop off, what would that be worth to you? Who else decides?" | Willingness to pay; decision process |
| 10 | "Could we start this week with a paid pilot if the terms are right? What would stop you?" | Real buying intent vs politeness |

## 10. The exact MVP that can be sold and delivered in 20 days

**Principle:** build only what a pilot customer touches in the first two weeks, and do the rest by hand ("concierge") until a customer pays for it.

| In (build) | Out (do manually or postpone) |
|---|---|
| Multi-tenant base with RLS, but **no admin console**; tenants created by a seed script | Admin onboarding screens |
| Capture: **website form webhook + hosted RISEUP form link + quick-add (4 fields)** | Email intake; CSV upload |
| **Meta Lead Ads via a connector**, set up per customer by hand | Native Meta app (start App Review anyway) |
| Contact + lead, duplicate check by phone | Merge UI |
| Round-robin assignment per project; reassignment | Workload rules |
| **Telegram alert with Accept / Contacted / Not reached buttons** + email fallback | |
| Timer: **15-minute reminder, 30-minute escalation**, plain clock minutes inside configured working hours | Holiday calendars |
| Follow-up reminders D+1/3/7 in Telegram; required lost reason | |
| Stages incl. visit and reserved/won | Sale-value analytics |
| **Daily 19:00 Telegram report to the owner** (counts, late leads, overdue follow-ups, visits) | Weekly report (done by hand in the review call) |
| **One owner page**: funnel + sources + managers for a period | Full dashboard; pipeline estimate |
| | **Ad spend and cost per sale: done in a spreadsheet by RISEUP in the weekly review**, built in P1 once a customer provides spend data |
| Armenian UI only (managers' screens + owner page) | English/Russian UI |
| CSV export; audit log of key actions | Deletion UI (do it on request) |

**Estimated build: ~55–70 hours** [E] (about half of documents 09/17), which leaves Founder 1 ~50% of the time to sell. Demo v1 by Day 5; pilot-ready by Day 10–12.
