# 22 — RISEUP Revenue Desk: Page Specifications

> Status: **every page below is built and interactive** in `apps/revenue-desk/` with DEMO data. None is a static placeholder. Each spec covers purpose, layout, metric definitions, interactions, states and mobile behaviour, as implemented and checked in a browser.
> Design tokens and components: see doc 21. Implementation details: see doc 23.

---

## 0. Shared rules

### 0.1 Demo context
- **Company:** Ararat Development (fictional). **Projects:** Central Residence (Kentron, Yerevan) and Green Hills (Abovyan, Kotayk).
- **Team:**

  | Name | Role | Note |
  |---|---|---|
  | Aram Petrosyan | Owner | Signed-in user |
  | Lilit Hakobyan | Sales manager | Escalation target; enters ad spend |
  | Ani Grigoryan | Agent | Fast |
  | Narek Sargsyan | Agent | Steady |
  | Davit Avetisyan | Agent | Slow |
  | Mariam Karapetyan | Agent | Telegram not linked |

- **Clock:** fixed at **Friday 4 December 2026, 16:42 (Asia/Yerevan)**, so every number is reproducible. The data covers 60 days (~520 leads), with weekly ad spend for 10 weeks.
- **Contacts:** phones are `+374 00 xxx xxx` (not dialable) and emails are `@example.com`. A **DEMO DATA** badge sits in the top bar on every screen, and a DEMO box in the sidebar.

### 0.2 Global definitions

| Term | Definition |
|---|---|
| **Business minutes** | Minutes inside working hours (Mon–Fri 09:30–19:00, Sat 10:00–16:00, Sun closed). An inquiry at 21:41 starts its clock at 09:30 the next working day. |
| **First response time** | Business minutes from *received* to *first contact*. |
| **System-recorded** ⚡ | The timestamp came from the system: form or Meta submission, an assignment, an alert, or a tap on "Contacted" in Telegram or the app. |
| **Manually entered / Self-reported** ✎ | Typed by a person: phone and walk-in quick-adds, Instagram DMs, contact times entered after the fact, ad spend. |
| **Response KPIs** | Use **system-recorded only** by default. Self-reported times are counted separately and are only included when the user switches them on (Response page). |
| **Unhandled** | Status New or Assigned and no first contact yet. |
| **Target / escalation** | 15 / 30 business minutes. |
| **Visit scheduled (count)** | Leads whose visit was *booked* inside the period, whatever their current status. |
| **Range** | Today, Yesterday, Last 7 days, Last 30 days, This month. Comparisons are with the previous period of equal length. "Today" is compared with **yesterday up to the same time of day**. |

### 0.3 Shell (every page)
- **Sidebar (≥1024px):** RISEUP Revenue Desk logo, company and **project selector** (All projects / Central Residence / Green Hills), seven navigation items. Leads shows a red count of unhandled leads and Follow-ups a red count of overdue follow-ups. At the bottom is the DEMO box with the **Preview state** switch (Data / Empty / Loading / Error).
- **Top bar:**
  - Global search ("Search leads by name or phone", focus with `/`) opens `/leads?q=…`.
  - DEMO badge.
  - **Notifications** bell: lists each unhandled inquiry with its waiting time, plus one grouped "N overdue follow-ups" item; each opens the lead or the Follow-ups page.
  - **User menu**: name and role, language (English ✓, Հայերեն and Русский marked *planned*), and the note "No sign-in in this prototype".
- **Mobile (<1024px):** a compact top bar (logo, project selector, DEMO, bell, avatar) and a bottom tab bar (Overview, Leads, Response, Follow-ups, More). **More** opens a sheet with Advertising, Reports, Settings and the preview-state switch.
- **Lead drawer:** opening any lead from any page slides in the drawer (right side on desktop, full screen on mobile). It contains the lead detail (§2.3) and "Open full page".
- **Preview states:**
  - **Empty:** every page shows its designed empty state.
  - **Loading:** skeletons shaped like the page; badges and notifications are hidden because counts are unknown.
  - **Error:** an error card with "Try again", which returns to Data.

---

## 1. Overview (`/`)

**Purpose:** a 10-second answer to "is anything burning, and how is today going?"

**Layout (desktop ≥1280):** page header (date, time and project; range picker), a row of **6 KPIs**, then two columns. The left (2/3) holds the response distribution and recent inquiries. The right (1/3) holds response alerts and the ads overview.

| KPI | Definition | Sub-line / emphasis |
|---|---|---|
| Total inquiries | Leads received in range | Delta vs previous period |
| New | Leads in range still in status New (no owner) | "not yet assigned" |
| Contacted | Leads in range with a first contact | Delta |
| **Unhandled** | All currently unhandled leads (live, not range-bound) | Red left bar and red value when > 0; "oldest 41 min". Links to `/leads?view=unhandled` |
| Avg first response ⚡ | Mean business minutes, system-recorded, leads in range | Amber > 15, red > 30; "target 15 min"; delta (more minutes = red) |
| Visits scheduled | Visits *booked* in range | Delta |

- **Response time distribution:** five buckets (0–5, 5–15, 15–30, 30–60, 60+ min). Green within target, amber late, red over 30. Shows count and %, a summary "57% within target · 7 measured", and an employee filter.
- **Recent inquiries:** the latest 8 for the selected project.
  - Columns: Name + phone, Source + project, Status, Received + SLA (minutes only, coloured).
  - The Assignee column appears at ≥1536px; below that the assignee shows under the status.
  - Clicking a row opens the drawer. "View all" goes to Leads.
- **Response alerts** (live at 16:42):
  1. **Unhandled · past 15-min target:** red; shows "escalated to Lilit" or "escalates in N min".
  2. **Unhandled · approaching target:** amber; "target in N min".
  3. **Overdue follow-ups:** the 4 oldest with their overdue age; "View all" goes to Follow-ups.

  When nothing is pending, a calm "Nothing needs attention right now" state appears.
- **Advertising overview** (last 30 days, always): Ad spend ✎, Inquiries ⚡, Cost per inquiry, Visits scheduled ⚡, plus a cost-per-inquiry bar list by campaign and a provenance legend.

**Interactions:** the range changes KPIs, distribution and recent; project scopes everything; the employee filter scopes the distribution only.
**States:** Empty ("No inquiries in this period", with the KPIs at zero and the calm alerts state); Loading (6 KPI skeletons and card skeletons); Error.
**Mobile order:** KPIs (2 × 3) → alerts → distribution → recent (as cards) → ads.

---

## 2. Leads (`/leads`, `/leads/[id]`)

### 2.1 List
**Purpose:** find any inquiry, see who owns it and what happens next.

- **Search:** name, phone or lead ID (e.g. `L-1523`).
- **Filters (chips):** Needs action (unhandled only, with a count badge), Status, Source, Employee, Received (Last 60 days = all, Today, Yesterday, Last 7 days, Last 30 days, This month).
- **Sort:** Newest first / Slowest response.
- **Filters live in the URL** (`?q=&status=&source=&employee=&range=&view=unhandled&sort=&page=`), so views can be shared and the back button works. "Clear filters" appears when any filter is set.
- **Table (≥1024):**
  - Name + phone; Source + project; Assignee (short name); Received + response time (SLA badge); Status; Next action (what + when; red when overdue).
  - Unhandled rows get a faint red tint.
  - A legend shows ⚡ System-recorded and ✎ Manually entered.
- **Pagination:** 25 per page, "1–25 of 523".
- **Mobile:** card rows (name, status, source, SLA, assignee, next action); filters scroll horizontally.
- **States:** "No leads match these filters" with Clear filters; Empty ("No leads yet"); Loading; Error ("Couldn't load this data").

### 2.2 Lead drawer
Opens from any page without losing context. Header: name, `L-ID · project`, "Open full page", close. Tabs: **Activity / Follow-ups / Notes** with counts.

### 2.3 Lead detail (drawer and `/leads/[id]` page)
- **Waiting banner** (unhandled only): "Waiting 3 min · target in 12 min" in amber, red past target. It has a primary **Contacted** button.
- **Facts:** Status (inline **status menu**, all 8 statuses), Next action, Phone, Email, Project, Source ⚡/✎, Assignee, Received, Looking for, Budget, Lost reason.
- **Response history:** received → first contact, minutes, SLA badge, provenance. Contact attempts are listed when there were several.
- **Follow-up schedule:** due date, owner, note, state; Mark done.
- **Timeline:** every event with icon, actor and provenance mark (System / person name with pencil).
- **Notes:** add a note (saved in memory, appears in the timeline).
- **Full page (`/leads/[id]`):** the same content in two columns. Unknown IDs show a designed "Lead not found" 404.

**Interactions verified:**
- Changing an unhandled lead to *Contacted* sets the first response to now. The unhandled count drops (4 → 3) in KPIs, alerts, the nav badge and notifications. A toast confirms.
- Status changes made in the app are logged as system-recorded events by Aram (a tap in the app is a system timestamp). Notes are logged as manually entered.

---

## 3. Response Performance (`/response`)

**Purpose:** is the team fast enough, and who is slow?

- **"How response time is measured"** card: the definition text plus two side-by-side lists, **System-recorded ⚡** (info tint) and **Manually entered ✎** (neutral), so nobody confuses the two.
- **Controls:** range picker; **Include self-reported times** toggle (off by default). When on, the KPIs show "incl. self-reported" and the measured count rises (e.g. 38 → 56).
- **KPIs (4):**

  | KPI | Detail |
  |---|---|
  | Average first response | Sub-line: "N inquiries measured" |
  | Median first response | |
  | Contacted within 15 min (%) | |
  | Over 30 min (count) | Sub-line: "+N never contacted" |

  Each has a delta vs the previous period.
- **Trend chart:** Median minutes or % within 15 min; Daily or Weekly. Dashed accent target line ("Target 15 min" / "Goal 80%"); points that break the target are red; hover tooltip with "N measured"; empty days leave gaps.
- **By employee table:** columns Employee (projects), Assigned, Measured, Average, Median, Within 15 min (with a bar at ≥1536px), Over 30 (+never contacted), Unhandled, Self-reported ✎. Every numeric column sorts (with `aria-sort`). Average is coloured amber > 15 and red > 30.
- **States:** Empty ("No system-recorded responses in this period", pointing to the self-reported toggle), Loading, Error.
- **Mobile:** KPIs 2 × 2, the chart fits the width, and the table scrolls inside its card.

---

## 4. Follow-ups (`/follow-ups`)

**Purpose:** every promised call-back has an owner and a date, and nothing slips.

- **Tabs with counts:** **Overdue** (red), **Due today** (amber), **Upcoming**, **Completed** (latest 40).
- **Employee filter.**
- **Rows:** lead name, phone and project; owner; due (red with "overdue by 3 d 6 h" when overdue; "Done Today 11:20" when completed); note; state badge and lead status (≥1280); **Mark done**; open the lead.
- Upcoming and completed are grouped by day ("Tomorrow · Sat 5 Dec").
- **Mark done** moves the item to Completed. Counts and nav badges update (verified 20 → 19). A toast confirms.
- **Empty states per tab:** "Nothing overdue. Every promised call-back is on schedule.", "Nothing else due today", "No upcoming follow-ups", "No completed follow-ups in this view".
- **Mobile:** stacked rows with the owner under the note and full-width actions.

---

## 5. Advertising Results (`/advertising`)

**Purpose:** what the ad money produced in inquiries and site visits. It is deliberately **not** a click-attribution tool.

- **Note banner:** spend is entered manually each week; inquiries and visits are counted automatically; there is no ad-platform connection.
- **KPIs (5):** Ad spend ✎, Inquiries ⚡, Cost per inquiry, Visits scheduled ⚡, Cost per visit, each with a delta. Range picker; project scope.
- **Source breakdown table:**
  - Paid campaigns: Meta · Central Residence, Meta · Green Hills, Google Search, Instagram promotion.
  - Columns: Spend ✎, Inquiries ⚡, Per inquiry, Visits ⚡, Per visit, Inquiry → visit %. A **Paid total** row follows the paid campaigns.
  - Unpaid sources follow under their own heading (e.g. Instagram DM, Phone call, Referral, Walk-in), with "—" for spend and cost but real inquiry, visit and conversion figures.
  - Shared campaigns are split between projects by each project's share of inquiries (explained under the table).
- **Cost per inquiry / cost per visit** bar lists (lower is better).
- **Spend entries:** week, campaign, amount, "Entered by Lilit · Today 10:15". The current week is marked "(to date)".
- **Add spend** (modal): campaign, week, amount in AMD (the save button stays disabled until an amount is entered). It adds an entry, KPIs update immediately (verified AMD 1.35M → 1.55M), and a toast confirms.
- **States:** Empty ("No spend entered for this period"), Loading, Error.
- **Layout:** charts and entries sit side by side at ≥1536 and stack below that.

---

## 6. Reports (`/reports`)

**Purpose:** ready-made summaries the owner can read, print or forward.

- **Left: report list.**

  | Report | Period |
  |---|---|
  | **19:00 owner report** (default) | Today |
  | Daily summary | Today so far |
  | Weekly summary | Last 7 days vs the 7 before |
  | Response summary | Last 7 days |
  | Employee performance | Last 7 days |
  | Advertising | Last 30 days |

- **Right: document view.** A header (company · project, title, period, "Generated Today 16:42", DEMO), then sections with KPI tiles, small tables and plain-language notes.
  - **19:00 owner report:** a **message preview** as the owner would receive it in a chat. It lists:
    - inquiries today, by source;
    - contacted / not contacted yet;
    - average first response vs the 15-min target;
    - responses over 30 min, by agent;
    - site visits booked;
    - follow-ups overdue;
    - ads for the last 7 days (spend → inquiries, visits, cost per inquiry);
    - a red **"Needs you"** line naming the longest-waiting inquiry and its escalation.

    Below it: **"Telegram delivery is not connected in this prototype; this is a preview."** Beside it, a **Delivery** card: every working day 19:00; Aram (owner) and Lilit (manager); Telegram with email fallback; no buyer phone numbers in the message.
  - **Weekly:** the week in numbers with deltas, by project, and why inquiries were lost (lost reasons).
  - **Employee:** one row per agent with assigned, average response, within 15, visits booked and overdue follow-ups.
  - **Advertising:** spend, cost per inquiry and cost per visit by campaign.
- **Print** button: print styles hide navigation, so a report prints as a clean A4 page.
- **Mobile:** the list becomes a horizontal selector above the document.

---

## 7. Settings (`/settings`) — UI only

**Purpose:** show what an owner or manager will configure. **Nothing is saved.** The page sub-title says so, and every Save shows the toast "Prototype: settings are not saved".

| Section | Contents |
|---|---|
| Company | Name, legal name, main phone, time zone, currency, default language |
| Team members | Table: name, role, projects, Telegram (Linked / **Not linked** for Mariam), active toggle; "Invite member" |
| Assignment | Round-robin within project team vs manual; first-response target (15), escalate after (30), escalate to (Lilit); business minutes only |
| Notifications | New-inquiry alert, 15-min reminder, 30-min escalation, 19:00 owner report, weekly summary Monday 09:30, morning follow-up digest. A toggle and channel for each |
| Working hours | Per-day open and close or Closed (matches the business-minute rules); "Response targets pause outside these hours" |
| Projects | Central Residence and Green Hills: location, team, sources, status Selling; "Add project" |

**Navigation:** a section list on the left (desktop) or a horizontal scroller (mobile).

---

## 8. System pages
- **404** (`not-found.tsx`): "Page not found" with a button to Overview, inside the shell.
- **Unknown lead** (`/leads/L-9999`): "Lead not found", HTTP 404.
- **Runtime error** (`error.tsx`): a designed error card with "Try again" (`unstable_retry`).

---

## 9. Verification log (prototype build, 4 Dec 2026)

| Check | Result |
|---|---|
| All 7 pages, the drawer, lead page and 404s render at 1440 / 820 / 390 px | ✅ |
| Page-level horizontal overflow at any of those widths | none |
| Tables scroll inside their card at 1280 / 1440 / 1680 | none (they scroll only on tablet widths ≤1024) |
| Console errors | none besides the two intentional 404 requests |
| Mark contacted → unhandled 4 → 3 everywhere | ✅ |
| Project switch (Green Hills today = 4), range (7d = 60) | ✅ |
| URL filters, Clear filters, list search, global search | ✅ |
| Include self-reported toggle 38 → 56 measured | ✅ |
| Mark done (overdue 20 → 19), Add spend (1.35M → 1.55M) | ✅ |
| Preview states Empty / Loading / Error and Retry | ✅ |
| Mobile More sheet closes after navigation | ✅ |
