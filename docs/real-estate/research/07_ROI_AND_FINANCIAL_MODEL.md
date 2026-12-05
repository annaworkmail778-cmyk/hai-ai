# 07 — ROI and Financial Model

Labels: [F] fact, [E] estimate, [A] assumption, [H] hypothesis (see `02` §0). FX: **AMD 360 = USD 1** [F, R13; verify].

> **Read this first.** Every improvement below is an **assumption to test**, not a promise. RISEUP must never say "you will get X more sales". We say: *"Here is what a small improvement would be worth to you. Let's measure your real numbers for 30 days."*

## 1. Customer economics (developer, example) [A]

| Input | Value | Basis |
|---|---|---|
| Average unit | 65 m² | [A] typical 2-room new build |
| Price per m² | AMD 550,000 | [A] between the Shengavit (505k) and Nork-Marash (553k) averages; Kentron is far higher [F R2] |
| **Average sale value** | **AMD 35.75M (~$99,300)** | calc |
| Developer margin | 20% | [A] **must be asked**; we use margin, not revenue, for value |
| **Margin per sale** | **AMD 7.15M (~$19,860)** | calc |

## 2. Baseline funnel: 300 inquiries per month [A]

| Step | Rate (baseline) | Count/month | Basis |
|---|---|---|---|
| Raw inquiries | — | 300 | Scenario given in the brief |
| Unique, real (after duplicates/spam) | 85% | 255 | [A] |
| Contacted in a useful time (same business day) | **70%** | 178.5 | [A]; intl. studies suggest 30–80% get timely replies (R17, R18) |
| Qualified (real budget, timing) | 35% of contacted | 62.5 | [A] |
| Visit (office or site) | 40% of qualified | 25.0 | [A] |
| Sale (via reservation) | 20% of visits | **5.0** | [A]; ~20% appointment-to-sale in US homebuilder benchmarks (R20) |
| Inquiry-to-sale | | 1.67% | inside the 0.4–5% range in R20 |

**Current estimated monthly loss (the headline number):** 255 × 30% = **~76 unique inquiries a month are not contacted in useful time.** At the funnel rates above, that is roughly **2.1 sales a month** of potential (76 × 0.35 × 0.40 × 0.20) [E]. Not all of these are recoverable: some buyers were never serious. This is why the scenarios below assume we recover only part of the gap.

## 3. Three scenarios (what changes, and what does not)

We change **only two levers** that the product directly influences. We keep qualification and close rates **unchanged** to stay conservative.

| Lever | Baseline | Conservative | Realistic | Optimistic |
|---|---|---|---|---|
| Contact rate (timely) | 70% | 80% | 88% | 95% |
| Visit rate (of qualified), via follow-up discipline | 40% | 40% | 42% | 45% |
| Qualified rate | 35% | 35% | 35% | 35% |
| Close rate (of visits) | 20% | 20% | 20% | 20% |

| Result (per month) | Baseline | Conservative | Realistic | Optimistic |
|---|---|---|---|---|
| Contacted | 178.5 | 204.0 | 224.4 | 242.2 |
| Qualified | 62.5 | 71.4 | 78.5 | 84.8 |
| Visits | 25.0 | 28.6 | 33.0 | 38.2 |
| Sales | 5.00 | 5.71 | 6.60 | 7.63 |
| **Incremental sales / month** | — | **+0.71** | **+1.60** | **+2.63** |

### 3.1 Value created (margin, not revenue)

Two views: **100% attribution** (all improvement credited to the system) and **25% attribution** (we assume most of the gain would come from other causes or would not happen). **Use the 25% column in sales conversations.**

| | Conservative | Realistic | Optimistic |
|---|---|---|---|
| Incremental margin / month @100% | AMD 5.11M ($14.2k) | AMD 11.44M ($31.8k) | AMD 18.83M ($52.3k) |
| **Incremental margin / month @25%** | **AMD 1.28M ($3.5k)** | **AMD 2.86M ($7.9k)** | **AMD 4.71M ($13.1k)** |

### 3.2 Cost, ROI, payback (Professional plan, see `08`)

| | Value |
|---|---|
| Pilot / implementation (one-time) | AMD 390,000 (~$1,083) |
| Monthly subscription | AMD 290,000 (~$806) |
| **Year-1 total cost** | **AMD 3.87M (~$10,750)** |
| **Break-even** | **0.54 additional sales per year** (one extra apartment every ~22 months) |

| Year-1 ROI = (value − cost) / cost | Conservative | Realistic | Optimistic |
|---|---|---|---|
| @25% attribution | **~296%** | ~786% | ~1,359% |
| @100% attribution | ~1,483% | ~3,446% | ~5,737% |

**Payback.** The cash payback is formally under one month, but that ignores the **sales lag**: a recovered inquiry today becomes a sale 1–3 months later [H]. Honest framing: *"payback after the first recovered sale, typically within the first quarter if the gap exists."*

### 3.3 Important caveats (say these out loud)
1. **Finite inventory.** A developer cannot sell more units than it builds. For a developer, "more sales" really means **selling out faster** (less carrying cost and interest, earlier cash for the next phase) and **needing fewer discounts and less ad spend** for the same result. The value is real but takes a different form.
2. **Attribution is hard.** Market conditions (prices, the end of the tax refund) move sales more than any tool.
3. **Self-reported contact.** In the MVP "contacted" is pressed by the manager. Treat early data as directional.
4. **The model is only as good as the inputs.** Every customer gets their own calculation from their own data (§6).

## 4. Other value lenses

| Lens | Calculation [A] | Monthly value |
|---|---|---|
| **Ad efficiency** | Ad spend AMD 3M/month [A] ÷ 5.0 sales = **AMD 600k cost per sale**. At 5.71 sales (conservative) = AMD 525k, **−12.5%** | Same sales on ~AMD 375k less ad spend, or more sales for the same spend |
| **Time saved** | 5 managers × 20 min/day logging and searching × 22 days ≈ 36.7 h, plus sales head reporting 12 h ≈ **48.7 h/month** at AMD 2,500/h loaded [A; avg salary AMD 310,787/month, R12] | **~AMD 122k** (secondary argument only) |
| **Staff turnover protection** | Buyer history stays in the company | Not quantified |
| **Faster sell-out** | 1 month earlier sell-out of a 60-unit phase | Customer-specific (interest, holding costs) |

## 5. Agency scenario (why agencies get a cheaper plan)

| Input [A] | Value |
|---|---|
| Average resale deal | AMD 25M (70% of the new-build example) |
| Agency commission received | 3% of price (2% + 2% split, net of agent share, varies) [F R11, A] |
| **Commission per deal** | **AMD 750k (~$2,085)** |
| Funnel | 300 → 240 unique → 60% contacted → 30% qualified → 50% viewing → 10% deal = **2.16 deals/month** |

| | Conservative | Realistic | Optimistic |
|---|---|---|---|
| Contact rate / viewing rate | 70% / 50% | 80% / 52% | 90% / 55% |
| Incremental deals/month | +0.36 | +0.84 | +1.40 |
| Commission value @100% | AMD 270k ($751) | AMD 627k ($1,742) | AMD 1.05M ($2,928) |
| Commission value @25% | AMD 68k | AMD 157k | AMD 264k |

**Reading:** at the Agency plan (AMD 120k/month), ROI is positive at full attribution and **only marginal at 25%**. Sell agencies on **control and visibility** (owner sees every agent's pipeline; clients don't leave with agents) as much as on ROI, and keep their price low.

## 6. Data needed from each real customer (to build *their* ROI)

| # | Data | Where it comes from |
|---|---|---|
| 1 | Inquiries/month by channel | Estimate in interview; the pilot measures it exactly |
| 2 | Share contacted the same day (current) | Response Benchmark + pilot week 1 |
| 3 | Visits/month, reservations/month, sales/month | Sales head |
| 4 | Average unit price and size per project | Price list |
| 5 | Gross margin (or let them use their own number privately) | Owner (may refuse; then use revenue and a range) |
| 6 | Ad spend/month by channel | Ads Manager screenshot |
| 7 | Sales team size, hours, weekend coverage | Sales head |
| 8 | Units left to sell, target sell-out date | Owner |

## 7. ROI calculator specification (for the website and the demo)

### 7.1 Purpose
Let an owner see, in under 60 seconds, **what their unanswered inquiries may be costing** and **the break-even for RISEUP**, without overpromising. Then capture the lead for a Response Benchmark.

### 7.2 Inputs (with defaults and allowed ranges)

| Field | Default | Range | Help text (EN; HY/RU translations required) |
|---|---|---|---|
| Inquiries per month | 300 | 20–5,000 | All channels |
| Duplicate/spam share | 15% | 0–50% | |
| Contacted the same day today | 70% | 10–100% | "If unsure, keep 70%; we can measure it for you" |
| Qualified share | 35% | 5–80% | |
| Visit share of qualified | 40% | 5–90% | |
| Sale share of visits | 20% | 2–60% | |
| Average sale value (AMD) | 35,750,000 | 5M–500M | Toggle: m² × price/m² |
| Margin | 20% | 5–50% | Optional; if hidden, show revenue with a warning |
| Ad spend per month (AMD) | 3,000,000 | 0–100M | Optional |

### 7.3 Formulas
```
unique        = inquiries × (1 − dup)
lost_now      = unique × (1 − contact_rate)
sales_now     = unique × contact × qual × visit × close
sales_with(c, v) = unique × c × qual × v × close
scenario c/v  = conservative (min(contact+10pp, 95%), visit)
                realistic    (min(contact+18pp, 95%), visit+2pp)
                optimistic   (min(contact+25pp, 97%), visit+5pp)
inc_sales     = sales_with − sales_now          (floored at 0)
value_month   = inc_sales × sale_value × margin × attribution   (attribution default 25%, user can move 10–100%)
annual_cost   = implementation + 12 × monthly_price
breakeven_sales_per_year = annual_cost ÷ (sale_value × margin)
cost_per_sale_now  = ad_spend ÷ sales_now
cost_per_sale_with = ad_spend ÷ sales_with
```

### 7.4 Outputs
1. **"Inquiries not contacted the same day: ~N per month"** (large number).
2. Range of incremental sales (conservative to optimistic) at the chosen attribution.
3. **Break-even: "RISEUP pays for itself if it helps you close X extra sale(s) per year."**
4. Cost per sale now vs. with improvement (if ad spend is entered).
5. CTA: **"Measure my real response time — free Response Benchmark"** (form: name, company, phone, preferred channel).

### 7.5 Guardrails
- Never show a single "you will earn" number. Always a range plus the attribution slider.
- Footer: "Illustrative estimate based on your inputs. Not a forecast or a guarantee. Actual results depend on your market, team and data."
- Cap the contact rate at 97%. The close rate is not editable in scenarios.
- No data is stored unless the visitor submits the CTA form. Analytics must be consent-based.
- Languages: Armenian (default), Russian, English. Numbers in AMD with a USD toggle.

### 7.6 Where it appears
- The sales website (P0 for marketing, Day 10).
- Inside the demo tenant (owner dashboard → "ROI view", P1), filled with **measured** data after 30 days of the pilot.
