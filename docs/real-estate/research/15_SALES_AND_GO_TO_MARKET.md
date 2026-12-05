# 15 — Sales and Go-to-Market (Armenia, first 20 days)

Labels: [F] fact, [E] estimate, [A] assumption, [H] hypothesis.

## 1. Strategy in one paragraph

Sell **face to face, with proof**. Use the free **Response Benchmark** to show each developer their own response times. Turn that into a 15-minute meeting, a live demo on their project name, and a **paid 30-day pilot** with the invoice ready on the spot. Warm introductions come first, benchmark-led direct outreach second. Meta ads are a **small, controlled test** that starts only once the video and landing page exist (Day 12+). Paid ads are not expected to produce the first sales: B2B purchases of this size in Armenia are relationship-led [H], and earlier cold calling without proof produced no sales (`docs/business/plan-60-days.md` §0, cited in `docs/archive/riseup-os/PRODUCT_VALIDATION/LEAD_RECOVERY_OS_VALIDATION.md`).

## 2. Target audience

| Priority | Segment | Decision maker | Size [E] | Why first |
|---|---|---|---|---|
| **1** | Mid-size residential developers, Yerevan + Kotayk/Ararat/Armavir/Aragatsotn, **1–3 active projects, 3–10 sales staff, running Meta ads** | Owner or sales director; marketing head influences | 40–100 | Highest value per sale; visible ad spend; small enough for a fast owner decision |
| 2 | Large developers (4+ projects, CRM in place) | Commercial director, IT | 10–20 | Higher contracts, but slower and more likely to have Bitrix24 + integrator. Offer the response-control layer **next to** their CRM. |
| 3 | Agencies with 5–20 agents | Owner | 50–150 | Cheaper plan; good for volume and references later |
| Later | Bitrix24 integrators in Yerevan | Partner owner | 5–10 | Resell or white-label our response-control layer to their real estate clients |

## 3. Channel plan and recommendation

| Channel | Role | Volume (20 days) | Expected yield [E] | Owner |
|---|---|---|---|---|
| **Warm introductions** (existing real estate client, friends, bankers, architects, suppliers) | **Best channel** | 15–25 asks → 5–8 meetings | 1–2 pilots | Both founders |
| **Response Benchmark + in-person visit** | **Best cold channel** | 30 benchmarks → 20 report deliveries → 8–12 meetings | 1–2 pilots | F2 runs benchmarks; F1 demos |
| Phone calls (to book the benchmark review) | Book meetings | 60–80 calls | 8–10 meetings (overlaps the above) | F2 |
| Instagram DM to the developer's account | Deliver the benchmark result; get the owner's contact | 30 | 5–8 replies | F2 |
| WhatsApp (to numbers on their ads / sites) | Follow-up after calls; send the 1-page result | as needed | — | F2 |
| LinkedIn | Founder posts (benchmark insights); connect with commercial directors | 3 posts, 50 connections | 1–3 conversations | F1 |
| Meta ads | Brand + retargeting + benchmark sign-ups | AMD 150–250k | 3–10 benchmark requests | F2 coordinates |
| Events | TOON Expo / developers' association contacts (if anything happens in December) [GAP] | opportunistic | — | F1 |

**Recommendation for the first 20 days:** **warm introductions + benchmark-led in-person outreach.** 80% of effort goes there. Meta ads get ≤10% of the effort.

## 4. Outreach scripts (short; translate into HY/RU)

**Call opener (after the benchmark):**
> "Good afternoon, I'm [name] from RISEUP. Last week we tested how quickly 30 Yerevan developers answer buyer inquiries, including [Project]. Your website form got a reply in [X], and the Instagram message in [Y]. I'd like to show you the 1-page result. It takes 15 minutes, at your sales office. Is Tuesday or Wednesday better?"

**Instagram/WhatsApp message:**
> "Hello! We're RISEUP, a Yerevan team that builds sales systems. We measured how fast [Project] answers inquiries on each channel and prepared a short report for your sales director, free of charge. Who should we send it to?"

**Warm intro ask:**
> "Do you know anyone who owns or runs sales at a residential developer? We help them make sure no paid inquiry is lost. I'd be grateful for an introduction, and I'll give them a free response-time report."

## 5. Meeting structure (30 minutes)

1. **2 min:** their benchmark result. "Your form: 3 h 12 min. Instagram: no reply after 48 h."
2. **8 min:** discovery (`14` §2, §4 questions). Write their numbers down.
3. **10 min:** live demo on their project name. Submit a form on their phone → their phone gets a Telegram alert → press Contacted → the 15-minute escalation → the owner's 19:00 report → cost per visit by source.
4. **5 min:** the ROI calculator with *their* numbers (break-even: X extra sales per year).
5. **5 min:** the pilot offer, invoice ready, start date. Objections → paid Sales Leak Audit as a step down.

## 6. Meta advertising — controlled test

| Item | Plan |
|---|---|
| **Objective** | Phase 1 (Days 12–15): **video views / ThruPlay** to build a warm audience. Phase 2 (Days 15–20): **Leads** (instant form) retargeting video viewers (≥50%) + website visitors: "Get a free Response Benchmark for your project". |
| **Audience** | Armenia, Yerevan + 30 km; age 28–65; interests: real estate investing, construction, real estate development, business owners (broad); Armenian + Russian language creatives. Retarget engaged audiences. **Don't upload lists of personal phone numbers without a lawful basis.** |
| **Creative angles** | (1) "Your buyer wrote at 21:40. Who answered?" (2) "Which of your ads sells apartments, not just leads?" (3) "We tested 30 developers. The median reply on Instagram was ___" (only if the data supports it). (4) The owner's 19:00 Telegram report on a phone, close-up. |
| **Formats** | 9:16 Reels (15–30 s cutdowns of the demo video); 1:1 carousel of the owner report; a static benchmark stat |
| **Budget** | **AMD 150,000–250,000 total (~$420–700)**: AMD 5–8k/day video, AMD 8–12k/day leads. Hard stop if no qualified form after AMD 100,000 of lead spend. |
| **Lead form** | Name, company, role (owner / sales head / marketing / other), number of active projects, phone. Higher-intent form type. Privacy notice. |
| **Qualification** | Qualified = a developer or agency with ≥3 sales staff, role owner/sales head/marketing head |
| **Follow-up workflow** | **Use RISEUP Revenue Desk itself:** Meta form → our system → Telegram alert to F2 → call within 15 minutes → benchmark scheduled → meeting. This dogfooding becomes a sales story. |
| **Conversion tracking** | UTM on all links; Meta Pixel + Conversions API on the landing page (consent banner); our own system tracks lead → meeting → pilot → paid. **Optimise on meetings booked, not on CPL.** |
| **KPIs** | ThruPlay cost; benchmark requests; qualified rate ≥40%; meetings from ads; cost per meeting. CPL benchmarks (US real estate ~$14 [`02` R21]) **do not apply** to a B2B audience in Armenia. Expect fewer, costlier leads. |

## 7. Landing page requirements (P0 by Day 10)

- One page, HY default, RU/EN toggles; fast (<2 s on mobile).
- Hero: the outcome ("Every buyer inquiry answered, followed up and traced to a sale") + the 90-second video.
- Problem section: 3 short stories (evening inquiry, unanswered DM, the manager who left).
- How it works: 4 steps (capture → assign + alert → timer + follow-up → owner report).
- Product visuals: real screens from the demo tenant (labelled demo data).
- **ROI calculator** (`07` §7).
- Pilot offer + "live in 5 working days or money back".
- Honest claims only; no fake testimonials, logos or numbers. Replace them with real ones after the first pilots.
- CTA: "Get a free Response Benchmark" (form → our own system).
- Privacy notice, cookie consent, company details.
- Lives under riseup-group.com (e.g. `/real-estate`), reusing the site's design system.

## 8. Pipeline management (Founder 2)

Use Revenue Desk's own demo tenant, or a simple pipeline sheet until Day 7: `Company · Project · Segment · Channel tested · Benchmark result · Contact · Status (listed → benchmarked → reported → meeting → demo → proposal → paid) · Next step · Date`. Daily 18:30 review between the founders (15 minutes).

## 9. Weekly targets

| Week | Benchmarks | Meetings | Demos | Proposals | Paid |
|---|---|---|---|---|---|
| 1 (Days 1–7) | 30 sent | 4 (warm) | 2 (prototype) | 1 | 0–1 |
| 2 (Days 8–14) | reports delivered | 8 | 6 (live v2) | 4 | 1 |
| 3 (Days 15–20) | — | 6 | 5 | 3 | 1–2 |
| **Total** | **30** | **18** | **13** | **8** | **2–3** |
