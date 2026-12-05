# 20 — Final Product Decision

**Date:** 4 December 2026 · **Inputs:** documents 01–18 and the critical review in `19`.

## Decision: **MODIFY**

Do **not** build RISEUP Revenue Desk as specified in documents 01–18. Do **not** abandon it either. Build a **smaller, sell-first version** whose promise is **measurement and control of inquiry handling**, not "more sales", and let the first 10 customer conversations decide whether it grows.

### Why not BUILD (as specified)
- The cost of the problem in Armenia is **unproven**. It may be small in today's seller's market (`19` §1).
- The ROI model can't fail on paper and so proves nothing (`19` §3.1). In realistic adverse cases the product costs more than it returns.
- At ~155–205 hours, Founder 1's load is not achievable, and building would consume the selling time the cash target depends on (`19` §7).
- AMD 290k/month is high against local anchors for the median prospect (`19` §4).

### Why not DO NOT BUILD
- Ad-spend visibility and inquiry handling are credible pains for developers who spend heavily on Meta, and they should be sharper in 2027 as the remaining tax refunds end [F `02` R4].
- About 80% of the design already exists. A thin version costs ~55–70 build hours.
- The Response Benchmark can test the core hypothesis within a week at almost no cost, before most of the build.
- Nothing in the review shows the idea is wrong. It shows that it is **unproven** and that the plan is **too big**.

## What changes

| Area | Documents 01–18 | **Modified decision** |
|---|---|---|
| Promise | "Every inquiry answered, followed up, traced to a sale"; break-even of 0.54 sales/year | **"See every inquiry, who handled it and when, and what your ads produce in visits."** ROI only as an illustration, with the owner's own numbers, never as the headline |
| Sequence | Build 14 days, sell in parallel | **Sell first:** benchmark and warm meetings in Days 1–7; build the thin MVP in Days 1–12; deliver the first pilot with manual (concierge) help |
| MVP scope | 16 P0 items, ~110–140 h | **Thin MVP, ~55–70 h** (`19` §10): form + hosted form + quick-add + Meta connector → Telegram alerts → 15/30-min timers → follow-ups → 19:00 report → one owner page. Ad-spend analytics done by hand in the weekly review. |
| Response target | 5 min, escalation at 15 | **15 business minutes, escalation at 30**, measured only for system-captured sources, labelled "self-reported" |
| Pilot | AMD 390k, 30 days | **Keep AMD 390k**, with a "Core" fallback pilot at **AMD 250k** (1 project, no weekly review). Guarantee wording: "live within 5 working days **after** access is received" |
| Subscription | AMD 290k | **Two tiers to test:** Core **AMD 180k**, Professional **AMD 290k** (with weekly review). Founding discount only for **3** months |
| Segment | Developers; agencies on a cheap plan | **Developers only** in this window. Agencies only for paid audits; no agency features |
| Benchmark | 30 companies, all channels | **25 companies, 2–3 channels each** (form, Instagram, phone); disclose within 7 days; legal check first |
| Cash expectation | 25–35% chance of $3,000 | **10–20% chance of $3,000 by 24 Dec; ~45–60% chance of ≥1 paid engagement.** Plan financially as if January is the first real revenue month. |

## Kill criteria (hard)

| Checkpoint | Continue if | Otherwise |
|---|---|---|
| **Day 7** | Benchmark shows a real gap (e.g. ≥30% of tested channels unanswered within 2 business hours) **and** ≥3 owner/sales-director meetings held or booked | Stop building after the alert loop. Run 10 more interviews; pitch the ad-spend visibility angle only |
| **Day 12** | ≥2 prospects with ≥4 intent signals (`14` §9), or ≥1 paid | Freeze the build; both founders sell; offer the paid audit as the main product |
| **Day 20** | ≥1 pilot paid and live | Under 1 paid and fewer than 3 proposals with January dates → **DO NOT BUILD further.** Keep the benchmark/audit as a service; revisit the clinic option (`18` §4) |
| **Day 50 (end of pilots)** | ≥2 pilots convert to a subscription at ≥ AMD 180k | Stop product investment; the problem isn't expensive enough to pay for |

## First actions (Saturday 5 December)

1. **Founder 2:** list 40–60 developers; send benchmarks to the first 10 (2–3 channels each).
2. **Both founders:** message 10 warm contacts, starting with the existing real estate client.
3. **Founder 1:** decide on hosting, keeping the pack's Hetzner design if the Supabase rework (`19` T4) would cost more than a day. Then build only the alert loop: form → lead → Telegram → Contacted.
4. **Founder 1:** book the one-hour legal consult (data transfer, Telegram, mystery shopping).
5. **Both:** rewrite the one-page pilot offer with the modified promise, tiers and guarantee wording.

## Final word

**MODIFY.** Build the thin version. Sell measurement, not miracles. Let the benchmark and the first paid pilots, not this research, decide whether RISEUP Revenue Desk becomes a product.
