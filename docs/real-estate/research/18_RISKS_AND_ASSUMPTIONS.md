# 18 — Risks and Assumptions

## 1. Risk register

Probability (P) and impact (I): 1 (low) – 5 (high). Score = P × I.

| # | Risk | P | I | Score | Early warning | Mitigation | Owner |
|---|---|---|---|---|---|---|---|
| R1 | **Sales cycle longer than 20 days** (multi-person decisions; pre-holiday slowdown) | 4 | 5 | **20** | Meetings end with "send a presentation" | Warm intros; meet the owner; 100%-upfront pilot with a "live in 5 days or refund" guarantee; pre-holiday start offer; paid audit as a step down | F1 |
| R2 | **Pain not felt strongly enough** ("our managers answer fast") | 3 | 5 | **15** | Gate 1 conversations | The benchmark proves or disproves it with their own data. If they really are fast, sell visibility and cost per sale instead, or drop them | F2 |
| R3 | **Build slips** (one developer, 14 days) | 3 | 4 | **12** | Day 7 demo v1 not working | Reuse the Lead Desk pack; strict P0; cut list in `09` §4; selling uses demo v1 if needed | F1 |
| R4 | **Adoption: managers don't press "Contacted"** | 3 | 4 | **12** | <80% of leads with a contact time in week 1 | Telegram one-tap; the owner sees completeness; weekly review; the escalation creates natural pressure | F1 |
| R5 | Founders split between building and selling; selling loses | 4 | 3 | **12** | <4 meetings by Day 7 | Fixed afternoon selling blocks for F1 from Day 4; F2 never builds | Both |
| R6 | Price too high for the market | 3 | 3 | 9 | Feedback form "too high" ≥50% | Paid audit as a lower entry; adjust at Gate 2; never discount the pilot below AMD 290k | F1 |
| R7 | Meta connector or App Review problems | 3 | 2 | 6 | Connector errors; review rejection | Quick-add + email intake still work; reapply; vendor fallback | F1 |
| R8 | Data protection / cross-border issue | 2 | 4 | 8 | Lawyer flags a problem | EU hosting, DPA, privacy notices, minimal PII in Telegram; 1-hour consult before live data | F1 |
| R9 | Benchmark seen as deceptive, harming reputation | 2 | 4 | 8 | Negative reaction on disclosure | One inquiry per channel; disclose within 7 days; apologise for the time used; free report; legal check | F2 |
| R10 | Customer wants "a full CRM / unit chessboard / 1C" now | 3 | 3 | 9 | Repeated requests in demos | Sell the pilot as-is; P1 roadmap; paid custom work at AMD 14,000/h after go-live | F1 |
| R11 | Competitor reaction (Bitrix24 integrators) | 2 | 2 | 4 | Prospect cites an integrator offer | Position next to Bitrix24; offer partnership to integrators | F1 |
| R12 | Single-server outage during a pilot | 2 | 4 | 8 | Uptime alert | Monitoring, backups, a restore runbook, email fallback | F1 |
| R13 | Payment delays (bank transfer through approval chains) | 3 | 4 | **12** | "Accounting will pay next week" | Invoice at the meeting; card payment link; ask who approves payments before sending the proposal | F2 |
| R14 | AI misstatement (P1) | 2 | 4 | 8 | Wrong facts in drafts | Human approval; grounded facts only; no prices or availability unless in data | F1 |
| R15 | Regulatory change in brokerage (agencies) | 2 | 2 | 4 | Law adopted | Opportunity: compliance features for agencies (P2) | F2 |

**Biggest risks: R1 (time to cash), R2 (pain intensity), and R5/R3 (two people, two jobs).**

## 2. Key assumptions to validate

| # | Assumption | Used in | How to validate | By |
|---|---|---|---|---|
| A1 | Developers receive ~100–500 inquiries/month across channels | `07`, `08` | Interviews, pilot data | Day 10 |
| A2 | ~20–40% of inquiries are not contacted in useful time | `04`, `07` | **Benchmark** + pilot week 1 | Day 5 / pilot |
| A3 | Inquiry-to-sale ~1–3% for developers | `07` | Interviews (sales ÷ inquiries) | Day 10 |
| A4 | Average sale ~AMD 30–60M; margin ~15–25% | `07` | Price lists; owner | Day 10 |
| A5 | Owners will pay AMD 290k/month for control and visibility | `08` | Proposal outcomes | Day 14 |
| A6 | Telegram is acceptable to sales staff for work alerts | `11`, `10` | Ask in every demo | Day 7 |
| A7 | Sales heads will accept response-time measurement | `10` | Demo feedback Q3 | Day 10 |
| A8 | A pilot can go live in ≤5 working days | `08` guarantee | First onboarding | Day 15 |
| A9 | Meta Lead Ads through Make/Zapier is reliable enough for a pilot | `13` | Test on Day 12 | Day 12 |
| A10 | Regional developers have a pre-1-January rush | `02`, `14` | Interviews in Kotayk/Ararat | Day 7 |
| A11 | AMD 360/$ | all | cba.am | Day 1 |
| A12 | The existing real estate client is willing to buy or introduce | `08` combo E | Call | Day 3 |

## 3. Verified facts vs hypotheses (summary)

| Verified (with sources in `02`, `03`, `13`) | Hypotheses (need interviews) |
|---|---|
| New builds are the majority of Yerevan housing sales; most bought directly from developers (reported) | How Armenian developers route and track inquiries |
| The tax refund ended in Yerevan (2025) and ends in 4 regions on 1 Jan 2027 | Their actual response times and loss rates |
| Prices rose in all Yerevan districts in 2026 | Their ad budgets and CRM usage |
| Instagram/Meta reach ~56% of the population | Willingness to pay AMD 290k/month |
| Meta/WhatsApp API rules: App Review, 24 h window, per-message pricing, 2026 AI policy | Telegram acceptance for internal alerts |
| International studies show large shares of real estate inquiries answered late or never (mostly vendor/trade studies) | That the same holds in Armenia |
| Competitor pricing (from vendor pages, some secondary) | Local integrator prices |

## 4. Disagreement with earlier internal research (stated openly)

`docs/archive/riseup-os/PRODUCT_VALIDATION/LEAD_RECOVERY_OS_VALIDATION.md` (22 Nov 2026) recommended **private clinics** over real estate for fast cash, because real estate ROI is hard to prove within 30 days and developers decide slowly. That concern is valid, and it is **risk R1** here. This plan differs because (a) the founders have chosen real estate and already invested in the Lead Desk specification and a real estate demo; (b) the **Response Benchmark** gives proof in days, not months; (c) the pilot sells **measurement and control**, not sales uplift, so it doesn't need a 30-day ROI proof. **If Gate 1 or Gate 3 fails, the clinic option should be reconsidered** with the same core product (bookings instead of visits).
