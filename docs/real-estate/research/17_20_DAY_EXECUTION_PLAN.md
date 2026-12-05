# 17 — 20-Day Execution Plan

**Window:** Day 1 = Saturday 5 December 2026 → Day 20 = Thursday 24 December 2026.
**Why it ends on the 24th:** New Year holidays slow Armenian business from late December to mid-January [E]. Every invoice must be **paid by 23 December** to count.

**Roles**
- **F1 — Founder 1:** product, development (with Claude Code), architecture, demos, sales calls and closing.
- **F2 — Founder 2:** market research, the Response Benchmark, outreach, pipeline/CRM, follow-ups, marketing coordination (landing page copy, video, ads).

Build steps refer to the Lead Desk pack prompts (`prompts/00…11`) updated by `09`, `11`, `12`.

## 1. Day-by-day plan

| Day | Date | Main objective | F1 — development & selling | F2 — research, outreach & marketing | Deliverables | KPIs |
|---|---|---|---|---|---|---|
| 1 | Sat 5 Dec | Approve the direction; start the list | Read and approve 01–18; decide Supabase vs Hetzner Postgres (`11` AD-2); new repo `riseup-revenue-desk`; Lead Desk prompt 00 (audit) | Developer list v1 from gis.yerevan.am, portals, Instagram Ad Library (target 60); channel map per company | Approved scope; repo; list v1 | 60 developers listed |
| 2 | Sun 6 Dec | Foundation; first benchmarks | Prompt 01 (foundation: Next.js, Supabase, auth, i18n HY/EN, CI) | Benchmark sheet; send the first 10 benchmark inquiries (form + Instagram); warm-intro list (25 names) | Running skeleton; 10 benchmarks | 10 sent |
| 3 | Mon 7 Dec | **Milestone D3** | Prompt 02 (schema + RLS, incl. projects, campaigns, ad_spend); seed the demo tenant; 3 seeded screens for outreach | 10 more benchmarks (phone + WhatsApp); ask the existing real estate client for a meeting + 2 intros; 10 warm-intro messages | Schema; seeded screens; benchmarks 20 | 20 benchmarks; 10 intro asks; 2 meetings booked |
| 4 | Tue 8 Dec | Capture | Prompt 03 (ingest API, form, quick-add, duplicates). **Evening:** first warm meeting (F1 + F2) | 10 benchmarks (evening sends); 1-page benchmark report template HY | Capture works | 30 benchmarks; 1 meeting held |
| 5 | Wed 9 Dec | **Milestone D5 + gate 1** | Prompt 04 (assignment + Telegram bot alerts). 1–2 meetings | Follow up benchmarks (72 h replies); deliver the first 5 reports by phone/DM; book meetings | Telegram alert working in demo | ≥6 conversations; ≥4 meetings booked |
| 6 | Thu 10 Dec | Timers | Prompt 05 part 1 (timers, escalation, business hours). 1 meeting | Deliver 10 reports; call to book; draft landing page copy (HY) | Escalation working | 15 reports delivered; 6 meetings booked |
| 7 | Fri 11 Dec | **Milestone D7: live demo v1** | Prompt 05 part 2 (follow-ups, lost reasons); record a 2-min screen video of demo v1 for WhatsApp follow-ups. 2 meetings | Deliver the remaining reports; write the video script (HY) | **Live demo v1** | 8 interviews done; 1 proposal sent |
| 8 | Sat 12 Dec | UI core | Prompt 06 part 1 (lead list, profile, manager Today view, mobile) | Weekend: LinkedIn post #1 (benchmark insight, anonymised); prep visit routes for week 2; video storyboard frames | Manager UI | — |
| 9 | Sun 13 Dec | Stages to sale | Stages visit/reserved/won + sale value; quick UX polish | Proposal and invoice templates (HY/RU/EN); founding-customer terms; data processing addendum draft | Full lead life cycle | — |
| 10 | Mon 14 Dec | **Milestone D10: live demo v2 + gate 2** | Demo script dry-run (7 min); 2–3 meetings (in person) | 2–3 meetings with F1; landing page build starts (reuse riseup-group.com design system); ROI calculator copy | **Demo v2**; landing page draft | 12 interviews; 8 demos held; 3 proposals out |
| 11 | Tue 15 Dec | Owner dashboard | Prompt 06 part 2 + `08` (dashboard, ad spend entry, cost per sale). 1–2 meetings | Screen captures for the video; follow up proposals (call + WhatsApp) | Dashboard | 4 proposals out |
| 12 | Wed 16 Dec | Reports + Meta path | 19:00 report, weekly report; Make → ingest for Meta Lead Ads tested; **start Meta app + Business Verification** | Video edit (90 s + 30 s); launch Meta video-view campaign (AMD 5–8k/day) | Reports; Meta connector tested | First pilot invoice paid (target) |
| 13 | Thu 17 Dec | Email intake + admin | Email intake; admin onboarding screens and checklist; CSV spend upload (if time) | Landing page live with ROI calculator + video; ads link there | Landing live | 5 proposals; ≥1 paid |
| 14 | Fri 18 Dec | **Milestone D14: pilot-ready + gate 3** | Security pass (`11` §11), backups, monitoring; acceptance AC-1…AC-12. **Onboard pilot #1** | Lead-form retargeting campaign (AMD 8–12k/day); chase all open proposals: "start before the holidays" | **Pilot-ready release**; pilot #1 onboarding | AC pass; ≥1 paid |
| 15 | Sat 19 Dec | Pilot #1 go-live | Pilot #1: users, Telegram links, test leads, go-live | Pilot #1 kick-off notes; prepare pilot #2 data | Pilot #1 live | Leads flowing in pilot #1 |
| 16 | Sun 20 Dec | Buffer | Fix pilot #1 issues; Russian strings extracted | Weekly summary; LinkedIn post #2; ad results check | — | — |
| 17 | Mon 21 Dec | Close week | Meetings / closing calls; onboard pilot #2 | Final proposal follow-ups; paid audit offer for undecided prospects | Pilot #2 onboarding | 2 paid |
| 18 | Tue 22 Dec | Collect | Pilot #2 go-live; first daily reports delivered | Invoices followed up; payment confirmations | Pilot #2 live | Cash collected ≥ AMD 780k |
| 19 | Wed 23 Dec | **Last payment day** | Pilot #3 or audit delivery; first weekly review with pilot #1 | Confirm all payments received; January meetings booked for undecided prospects | — | Cash ≥ AMD 1,080,000 ($3,000) |
| 20 | Thu 24 Dec | **Milestone D20: review** | Retro; P1 plan (Meta app, RU UI, missed calls, AI drafts) | Results report: funnel, benchmark data, objections, price feedback; January pipeline | Day 20 decision memo | See gates |

**Daily rhythm:** 09:00 plan (10 min) · F1 builds in the morning, sells in the afternoon (from Day 4) · 18:30 pipeline review (15 min) · F2 updates the tracker every evening.

## 2. Milestones

| Day | Milestone | Measurable target |
|---|---|---|
| **3** | Research engine running | 60 developers listed · 20 benchmarks sent · 2 meetings booked · schema + seeded screens |
| **5** | Pain validated | ≥6 conversations · ≥4 confirm lost/late inquiries unprompted · Telegram alert demo works |
| **7** | Live demo v1 | Form → Telegram → Contacted end-to-end · 8 interviews · 1 proposal |
| **10** | Live demo v2 + offer frozen | Full lead life cycle · 12 interviews · 8 demos · 3 proposals · prices confirmed or changed |
| **14** | Pilot-ready | AC-1…AC-12 pass · landing + video live · **≥1 paid pilot** |
| **20** | Revenue | **≥ AMD 1,080,000 ($3,000) collected** · 2–3 pilots live · January pipeline ≥ 5 qualified prospects |

## 3. Go / no-go decisions

| Gate | Condition | If met | If not met |
|---|---|---|---|
| **Gate 1 (Day 5)** | ≥4 of 6 conversations confirm D1–D3 pains unprompted **and** ≥3 meetings booked | Continue as planned | **Re-scope:** (a) if pain exists but owners don't care → switch the pitch to agencies/visibility; (b) if pain is not confirmed → pause the build at prompt 04, spend Days 6–9 on 10 more interviews; consider the clinic vertical from the earlier validation report |
| **Gate 2 (Day 10)** | ≥3 proposals sent; ≥1 prospect shows ≥4 intent signals (`14` §9) | Freeze scope; build the dashboard | Cut P0 to the "core 3" (capture, alerts/timers, owner report); F1 spends 70% of time selling; offer the paid Sales Leak Audit as the main product |
| **Gate 3 (Day 14)** | ≥1 paid **or** ≥3 proposals with a decision date ≤ 23 Dec | Onboard pilots | **Stop new feature work.** Both founders sell full-time until Day 20. Offer a pre-holiday start (invoice now, go-live 8 January) to secure cash |
| **Gate 4 (Day 20)** | ≥ $3,000 collected | Continue to P1 and January sales | **$1,000–3,000:** continue with a narrowed plan; review pricing. **< $1,000 and < 2 qualified proposals open:** stop product investment; keep the benchmark + audit as a service; re-run opportunity selection with the interview data |

## 4. Resource and cost budget (20 days) [E]

| Item | AMD |
|---|---|
| Meta ads test | 150,000–250,000 |
| Video (VO, music, optional freelance motion designer) | 100,000–250,000 |
| Infrastructure (Supabase, VPS, email, Make) | ~40,000 |
| Phone line + data for benchmarks, transport for visits | ~40,000 |
| 1-hour legal consult (data protection, contract) | ~40,000–80,000 [GAP] |
| **Total cash out** | **~AMD 370,000–660,000 (~$1,030–1,830)** |

This means the **net** cash result at $3,000 collected is ~$1,200–2,000. Cut video spend first if needed (screen-recorded demo + Armenian VO by a founder).
