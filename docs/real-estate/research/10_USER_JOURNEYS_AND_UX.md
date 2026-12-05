# 10 — User Journeys and UX Direction

**No screens are designed here.** This document defines the experience that the design phase will turn into screens after approval. It extends the Lead Desk UX spec (`lead-desk-implementation-pack.zip` → `07-ux-ui-specification.md`).

## 1. Personas

| Persona | Role (system) | Device | Goal | Fear / frustration | Tech comfort |
|---|---|---|---|---|---|
| **Armen, 52, owner of a developer** (2 projects, 6 sales staff) | Company Owner | Phone in the evening, laptop rarely | "Are we selling? Where is my ad money going? Who is lazy?" | Being shown complicated software; staff gaming numbers | Low–medium. WhatsApp, Telegram, Instagram |
| **Lilit, 36, sales head** | Manager | Laptop at the office + phone | Every lead handled; the team coached; no surprises from the owner | Losing leads she never saw; manual Excel reports | Medium |
| **Davit, 27, sales manager** | Sales Agent | Phone (90%) | Get good leads fast, remember callbacks, hit sales targets | "Another system to fill in"; being watched | Medium–high |
| **Mariam, 30, marketing manager** (often an outside agency) | Manager (read-mostly) or Viewer (P1) | Laptop | Prove which ads work | Being judged on cheap leads | High |
| **RISEUP operator** | Super Admin | Laptop | Onboard fast, see integration health, support customers | Silent integration failures | High |

**Design implication:** Davit's experience decides adoption. Armen's evening report decides renewal.

## 2. Key journeys

### J1 — New inquiry to first contact (Davit)
1. A buyer submits a form or Meta lead form, or Lilit quick-adds a phone call.
2. Within ~15 s Davit gets a **Telegram message**: name, project, source, "received 14:05", buttons **Accept · Contacted · Open**.
3. He calls the buyer from the phone (the number is a tap-to-call link) and presses **Contacted**.
4. The bot asks: "Next step?" → *Visit / Call back / Not interested*. One tap sets the stage or the next action date.
5. **If nothing happens in 5 min:** reminder to Davit. **At 15 min:** Lilit gets an escalation with a **Reassign** button.

### J2 — Follow-up day (Davit, morning)
Opens the web app on the phone → **Today** tab: *Late (2) · Due today (7) · New (1)*. Each card: name, project, last note, next action. Swipe or tap: *Done / Move date / Lost (reason)*.

### J3 — Visit and reservation (Davit/Lilit)
Stage → *Visit scheduled* (date) → after the visit, *Visit done* + note → *Reserved* (unit text field in MVP; unit picker P1) → *Won* (sale value) or *Lost* (reason required).

### J4 — Owner's evening (Armen, 19:00)
A Telegram report in Armenian: "Today: 14 inquiries · 12 contacted (median 7 min) · **2 waiting > 1 h** · 3 visits booked · 1 reservation. Ad spend this month: 2.1M AMD · cost per visit 84k AMD. [Open dashboard]". The dashboard opens on the phone with the same numbers, and he can tap into "2 waiting".

### J5 — Weekly review (Lilit + RISEUP during the pilot)
Dashboard → **Funnel by source** → "Instagram ads: 120 leads, 6 visits, 0 reservations. Lead forms: 40 leads, 7 visits, 2 reservations." Decision: move budget. Lost reasons: "price" 40%. Decision: test a payment-plan message.

### J6 — Onboarding (RISEUP operator, ≤2 h)
Create tenant → projects → users (invite links) → sources (copy the form snippet; connector setup) → each manager taps "Link Telegram" → send a test lead → go live. Checklist in the admin panel.

### J7 — Manager leaves (Lilit)
Deactivate user → the system offers to reassign 23 open leads (round-robin or to a person) → history stays.

## 3. Information architecture (navigation)

**Five items only.** Avoid the 20-item CRM sidebar.

| Item | Owner | Manager (sales head) | Sales Agent | Super Admin |
|---|---|---|---|---|
| **Today** (my work queue) | — | ✔ | ✔ (home) | — |
| **Leads** (list + profile) | ✔ (read) | ✔ | ✔ (own) | ✔ |
| **Dashboard** (results) | ✔ (home) | ✔ (home) | own stats (P1) | ✔ |
| **Marketing** (sources, spend, cost per sale) | ✔ | ✔ | — | ✔ |
| **Settings** (team, projects, sources, hours, reasons) | ✔ | ✔ (limited) | profile only | ✔ + tenants, health |

Mobile: bottom tab bar (Today, Leads, Dashboard, More). Desktop: a slim left rail.

## 4. Dashboard structure (owner home)

Designed as a **story read top to bottom**, not a wall of charts:

1. **"Right now"** strip: buyers waiting (count and longest wait), overdue follow-ups, unassigned leads. Each is a tap target.
2. **Period headline** (Today / 7d / 30d / custom): inquiries → contacted → qualified → visits → reservations → sales, as **one funnel bar** with counts and drop-off %.
3. **Speed:** median first response, % within 5 / 15 min, plus data completeness ("42 of 50 leads have a recorded contact time").
4. **Where buyers are lost:** top lost reasons + stage drop-offs.
5. **Sources and money:** table of source → leads → visits → reservations → sales → spend → cost per sale. Sorted by **cost per sale, not cost per lead.**
6. **Team:** managers with leads, median response, overdue, visits, sales.
7. **Pipeline estimate:** open leads by stage × average price × stage probability, labelled "estimate".
8. Footer: "Operational metrics. Not proof of sales results."

## 5. Lead management experience

- **List:** dense on desktop, cards on mobile. Each row shows a **"clock chip"**: how long the buyer has waited, or when the next action is due. The chip turns signal orange when late.
- **Profile:** header (name, tap-to-call, project, stage, owner); **timeline** (every event: received, assigned, notified, accepted, contacted, notes, stage changes); right panel (fields, duplicates, next action).
- **Quick-add:** four fields (phone, name, project, source) with an inline duplicate warning.
- **Lost:** a bottom sheet with the reason list. It cannot be skipped.

## 6. Property management experience (P1, developers only)

A **unit board** per building: floors as rows, units as cells coloured by status (available / reserved with countdown / sold). Tap a unit → linked leads and reservation. Reuse the interaction proven in `src/components/demos/realestate.tsx` ("Reserve for 48 hours", "Agents see the same board"). The MVP only has a *project* and *unit text* field on the lead.

## 7. Mobile experience

- Managers live in **Telegram + mobile web**. No app store install in the MVP.
- 360 px minimum, 44 px tap targets, one-handed bottom actions (LD NFR-06).
- Works on 3G: list pages under 150 KB of JS where possible; skeleton states; offline is not supported, which is shown clearly.

## 8. Language

| Language | MVP | Notes |
|---|---|---|
| Armenian | **Default, P0** | All UI, Telegram messages, reports. Use plain words, not translated CRM jargon ("Հայտ" for lead, "Այց" for visit, "Ամրագրում" for reservation). Native-speaker review is required. |
| English | P0 | Internal and demo use, foreign developers |
| Russian | **P1** (strings extracted in P0) | Many sales staff and buyers use Russian [H] |

Language is per user. Buyer data is stored as entered. Dates are DD.MM.YYYY, times 24 h, Asia/Yerevan; money in AMD with thin-space thousands separators.

## 9. Visual identity direction

Goal: premium, calm, unmistakably RISEUP. It must not look like a template CRM.

| Element | Direction |
|---|---|
| **Concept** | **"Signal"**: the interface is quiet, and colour appears only where a buyer is waiting or money is at stake. This matches the RISEUP brand's single accent. |
| Colour | Warm off-white "paper" surfaces, deep ink text (near-black blue), graphite neutrals. **One accent: RISEUP signal orange `#FF5B14`** (from `docs/website/BRAND_REPLACEMENT_GUIDE.md`) for "needs action now". A muted green for won; a quiet slate for lost. Dark mode for the owner's evening view (P1). |
| Typography | **Geist** (UI) + **Geist Mono** with tabular numerals for metrics, timers and money. **Noto Sans Armenian** for Armenian (same fonts as the RISEUP site, which already cover Armenian and Cyrillic). Large numerals for headline KPIs. |
| Layout | Generous whitespace; an 8-pt grid; hairline dividers instead of boxed cards; a funnel as the hero visual; maximum 2 chart types (bars and the funnel). Clocks and time chips instead of colourful pie charts. |
| Motion | Purposeful only: the timer ring counting, a new-lead slide-in, the number roll-up in reports. ≤200 ms, `prefers-reduced-motion` respected. |
| Iconography | Thin-line icons; no stock illustrations. Architectural line drawings (floor plans) only in the property module and marketing. |
| Tone of copy | Short, plain, respectful: "Buyer waiting 18 min", not "SLA breach". |
| Accessibility | WCAG 2.1 AA contrast; never colour alone (chips also show text); keyboard navigation (LD NFR-11). |

## 10. Understandability for non-technical users

- Every number has a one-line "what this means" tooltip in Armenian.
- No configuration on customer screens in the MVP. RISEUP configures.
- Empty states teach ("No late buyers today. Good.").
- **Weekly 30-minute review call** during the pilot is part of the UX.
