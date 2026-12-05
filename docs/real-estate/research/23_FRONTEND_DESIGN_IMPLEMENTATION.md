# 23 — RISEUP Revenue Desk: Frontend Design Implementation

> **What this is:** a working, frontend-only UI/UX prototype of the Revenue Desk defined in docs 09, 10 and 20. It runs with fictional DEMO data.
> **What this is not:** a product. There is no backend, database, authentication, Meta/Telegram integration, lead ingestion or automation. Nothing leaves the browser, and nothing persists after a reload.
> Location: `apps/revenue-desk/` (a separate Next.js app, isolated from the RISEUP website and from `apps/hospitality-os/`).

---

## 1. Assessment before building (Phase 1: Inspect)

| Question | Finding | Decision |
|---|---|---|
| Is there an existing Revenue Desk UI? | No. The repo holds the RISEUP marketing site (`/src`), the Hotel OS demo (`apps/hospitality-os/`), a Remotion project (`apps/site-reels/`) and `lead-desk-implementation-pack.zip` (specs and n8n workflow templates; no UI code). | Build a new isolated app. Do not touch the website or Hotel OS. |
| What can be reused? | `apps/hospitality-os/` uses the same stack (Next 16.2.9, React 19.2, Tailwind 4) and has a proven set of UI primitives, SVG charts, stroke icons and self-hosted Inter + Noto Sans Armenian fonts. | Reuse the **patterns and assets**: fonts copied; tsconfig, PostCSS and gitignore copied; icons, ui and charts adapted. Do not import across apps, so each stays deployable on its own. |
| What is missing? | Lead-centric components (status, SLA, provenance), a business-minutes clock, response metrics, the lead drawer, filters in the URL, report documents, designed states. | Built new (§3). |
| What needs a redesign versus business-os? | Hotel OS is dark-accented and hospitality-specific. Revenue Desk needs a light, neutral, numbers-first look with one accent and strict status colours. | New token set (doc 21); hotel icons and components dropped. |
| Product questions | The response target (15/30), business hours, the "system vs manual" rule, the 19:00 owner report and ad spend entered by hand all come from docs 09, 10, 19 and 20. | No blocking ambiguity, so the user was not asked anything. |

Next.js 16 differences were checked against `node_modules/next/dist/docs/` before writing code:
- `params` is a Promise (`await params` in `/leads/[id]`).
- `PageProps<'/leads/[id]'>` is a generated global type.
- `useSearchParams` needs a `<Suspense>` boundary for static prerender.
- `error.tsx` receives `unstable_retry`.
- `window.history.replaceState` syncs with `useSearchParams`, which keeps the leads filters in the URL without a server round-trip.

---

## 2. Architecture

```
apps/revenue-desk/
├─ package.json            next 16.2.9, react 19.2.4; dev: tailwindcss 4, typescript 5 (no other deps)
├─ next.config.ts          security headers, X-Robots-Tag: noindex, turbopack root pinned to this folder
├─ public/fonts/           Inter + Noto Sans Armenian (woff2, self-hosted)
└─ src/
   ├─ app/                 routes (App Router): thin pages that render a view
   │   layout.tsx          <DeskProvider><AppShell>…  (lang="en", noindex metadata)
   │   page.tsx            /            → OverviewView
   │   leads/page.tsx      /leads       → LeadsView (inside Suspense)
   │   leads/[id]/page.tsx /leads/:id   → LeadPageView, notFound() for unknown ids
   │   response/ follow-ups/ advertising/ reports/ settings/
   │   not-found.tsx  error.tsx  globals.css (tokens)  fonts.css
   ├─ components/
   │   ui.tsx              design-system primitives (doc 21 §4)
   │   charts.tsx          BarList, LineChart, SplitBar (SVG, no library)
   │   icons.tsx           stroke icon set
   │   controls.tsx        RangePicker, PreviewGate
   │   shell.tsx           sidebar, top bar, notifications, user menu, mobile nav, More sheet
   │   lead.tsx            lead drawer + detail (shared by drawer and full page)
   │   views/*.tsx         one file per page
   └─ lib/
       time.ts             fixed demo clock, Yerevan time, business hours, business-minute maths, ranges
       types.ts            Lead, Employee, Campaign, SpendEntry, FollowUp, … (UI-side model)
       demo/data.ts        deterministic DEMO data generator (seeded PRNG)
       metrics.ts          every number on screen: SLA, response stats, distribution, trend, per-employee, follow-ups, ads
       store.tsx           React context: project, preview state, open lead, in-memory edits, toast
       format.ts           Intl formatting (AMD, minutes, dates, relative)
       i18n/en.ts, index.ts  typed dictionary; locale registry (en ready, hy/ru planned)
```

**Data flow:** `demo/data.ts` builds `LEADS` and `SPEND` once. `store.tsx` overlays in-memory edits (status, notes, follow-ups done, new spend) and returns them through `useDesk()`. The views compute everything through `metrics.ts`. The **same functions** feed the KPIs, tables, alerts, badges and reports, so the numbers agree everywhere. For example, the unhandled count is the same in the KPI, the nav badge, the bell, the alerts card and the owner report.

**Determinism:**
- The clock is fixed at **Fri 4 Dec 2026 16:42 Asia/Yerevan**.
- The PRNG is seeded (mulberry32, seed 20261204), and outcomes are spread with a low-discrepancy sequence so no week looks anomalous.
- Times are computed in UTC+4 with `getUTC*`, so server render and browser render match, with no hydration mismatches.

**Preview states:** `PreviewGate` wraps each page body. The sidebar switch (Data / Empty / Loading / Error) changes the store, so every page shows its designed state without code changes.

**Swap-out points for the real product:** `demo/data.ts` and `store.tsx` are the only modules that know data is fake. A backend version replaces them with API queries and mutations; `metrics.ts` moves server-side or stays as view helpers. The views and components do not change.

---

## 3. What was built

### 3.1 Pages (all interactive, all with empty, loading and error states)

| Page | Route | Highlights |
|---|---|---|
| Overview | `/` | 6 KPIs with deltas, response distribution (employee filter), recent inquiries, live response alerts (past target / approaching / overdue follow-ups), 30-day ads overview |
| Leads | `/leads` | Search, 4 filters plus "Needs action", sort, URL state, 25 per page, table and mobile cards, row → drawer |
| Lead detail | drawer, `/leads/[id]` | Waiting banner with one-tap Contacted, status menu, facts, response history, follow-ups, timeline (system vs manual), notes |
| Response Performance | `/response` | Measurement explainer, self-reported toggle, 4 KPIs, daily/weekly trend with target, sortable per-employee table |
| Follow-ups | `/follow-ups` | Overdue / Due today / Upcoming / Completed with counts, employee filter, day grouping, Mark done |
| Advertising Results | `/advertising` | 5 KPIs, paid and unpaid source breakdown, cost per inquiry and per visit, spend entries, Add spend modal |
| Reports | `/reports` | 19:00 owner report preview with delivery card, Daily, Weekly, Response, Employee, Advertising; print-ready |
| Settings | `/settings` | Company, Team, Assignment, Notifications, Working hours, Projects (UI only; Save shows "not saved") |
| System | 404, lead 404, error | Designed, inside the shell |

### 3.2 Components

- **Created:** ~45 primitives and composites. They are listed in doc 21 §4.
- **Reused most:**
  - `Card` / `CardHeader`, `Kpi`, `StatusBadge`, `SlaBadge`, `Person`, `CaptureMark`: every page.
  - `FilterSelect`, `RangePicker`: Overview, Leads, Response, Follow-ups, Advertising.
  - `EmptyState` / `PreviewGate`: every page.
  - `LeadDetail`: drawer and full page.
  - `BarList`: Overview, Advertising, Reports.
- **Adapted from `apps/hospitality-os/`:**
  - the `cn` helper, Button/Badge/Card/Drawer/Modal/Dropdown patterns;
  - the icon set (hotel icons removed; pencil, bolt, megaphone, gauge, trend, printer, inbox, sort, copy and others added);
  - the SVG chart approach (rewritten for a single-series line with a target, and made width-responsive);
  - the font files.

### 3.3 Files changed outside `apps/revenue-desk/`

| File | Change | Why |
|---|---|---|
| `tsconfig.json` (root) | `"revenue-desk"` added to `exclude` | Otherwise the website's type check picks up the prototype (213 errors measured). This mirrors the existing `apps/hospitality-os` exclusion. |
| `eslint.config.mjs` (root) | `"apps/revenue-desk/**"` added to `globalIgnores` | Same reason, same pattern as `apps/hospitality-os/**`. |
| `docs/real-estate/research/21–23_*.md`, `screenshots/` | New | Design docs and evidence. |

No other existing file was modified or deleted. Hotel OS, the website, reels and the docs 01–20 are untouched.

---

## 4. How to run

```bash
cd revenue-desk
```

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3200. For a production build:

```bash
npm run build
```

```bash
npm start
```

`npm run typecheck` runs TypeScript. The app needs no environment variables, API keys or network access at runtime.

Things to try:
1. Click **Unhandled** → open *Edgar Yeghiazaryan* → **Contacted**. The count drops everywhere.
2. Switch the project to **Green Hills**.
3. On Response, turn on **Include self-reported times**.
4. On Advertising, **Add spend**.
5. In the sidebar, switch **Preview state** to Empty, Loading or Error.
6. Resize to a phone width.

---

## 5. Review and polish performed (Phases 4–5)

The app was run as a production build and checked with scripted Playwright passes at **1440 / 820 / 390 px**, plus table checks at **1024 / 1280 / 1440 / 1680 px**.

| Issue found while reviewing | Fix |
|---|---|
| Pages overflowed horizontally on phones (Overview 558px, Advertising 778px, Reports 1199px, Settings 682px at 390px) | `min-w-0` on cards and grid children; report and settings navigation became horizontal scrollers |
| Tables scrolled horizontally inside their cards at 1280–1440px (Overview recent, Leads, Response, Advertising entries) | Merged columns (name + phone, source + project, received + response), short names, a "mini" SLA badge, extra columns only at ≥1536, side-by-side ad charts only at ≥1536. Now no table scrolls at ≥1280. |
| Line chart text scaled with the SVG | The chart measures its container (ResizeObserver) and draws at real pixels |
| Leads filters dropped a change when two were made quickly | Filters build from the live URL (`window.location.search`) |
| Demo data: one week had almost no visits ("Visits 13, +12 vs previous week") and too many lost leads | Outcomes spread with a low-discrepancy sequence; old follow-ups decay to lost less often. The weekly report now reads 9 visits, +1. |
| Nav badges and notifications showed counts during the Loading/Error preview | Hidden while counts are unknown |
| Too many overdue follow-ups for a believable demo (30) | Generator tuned; 20 overdue in total (Central Residence 14, Green Hills 6) |
| Root site type check picked up the prototype | Excluded (see §3.3) |

**Final verification** (production build):
- No page-level overflow at any width. No horizontal table scrolling at ≥1280.
- No console errors except the two intentional 404 requests.
- All the interactions in doc 22 §9 pass. `tsc --noEmit` and `next build` are clean.

---

## 6. Known limitations

1. **No backend.** All data is generated in the browser. Edits (status, notes, Mark done, Add spend) live in memory and are lost on reload.
2. **No authentication or roles.** The user is always Aram (owner). The agent and manager views from doc 10 are not built; the owner view shows everything.
3. **No integrations.** Meta Lead Ads, the website form, Telegram alerts and the 19:00 Telegram report are **represented, not connected**. The UI says so where it matters.
4. **Settings are UI only.** Changing hours or targets does not change the calculations; those rules are constants in `lib/time.ts` and `lib/metrics.ts`.
5. **Fixed clock.** "Now" is always 4 Dec 2026 16:42, so live timers do not tick.
6. **Languages.** Only English is written. HY and RU are declared and type-checked, but the dictionaries are not yet written. A few explanatory sentences (chart footnotes, the owner-report delivery card, some report body text) are still inline in the views and need moving into the dictionary before translation.
7. **Accessibility gaps.** The drawer and modal close with Esc but do not yet trap focus or return it to the trigger. A full screen-reader pass has not been done.
8. **Tablet tables.** At ≤1024px the Leads, Response and Advertising tables scroll inside their cards (the page itself never does). Phones use card lists instead.
9. **No ESLint run inside `apps/revenue-desk/`.** The website's ESLint config depends on root packages; the prototype relies on strict TypeScript and the build. Add `eslint-config-next` locally before production.
10. **No automated tests are committed.** The Playwright checks were run during review but kept out of the repo to keep the change small.

---

## 7. Screenshots

All are in `docs/real-estate/research/screenshots/`. Desktop shots are 1440px wide (full page, ×2); mobile shots are 390px (×2).

| File | Shows |
|---|---|
| `desktop-overview.png` | Overview: KPIs, distribution, recent inquiries, alerts, ads |
| `desktop-leads.png` | Leads table with unhandled rows tinted, filters, provenance legend |
| `desktop-lead-drawer.png` | Lead drawer on a waiting inquiry (banner with Contacted) |
| `desktop-response.png` | Response Performance: explainer, KPIs, trend, employee table |
| `desktop-follow-ups.png` | Follow-ups: overdue tab |
| `desktop-advertising.png` | Advertising: KPIs, source breakdown, cost bars, spend entries |
| `desktop-reports-owner-report.png` | Reports: 19:00 owner report preview and delivery card |
| `desktop-settings.png` | Settings: company section |
| `mobile-overview.png`, `mobile-leads.png`, `mobile-follow-ups.png` | Phone layouts with the bottom tab bar |

---

## 8. Recommended next steps (not started; outside this task)

1. Put the prototype in front of 3–5 developers' sales managers (doc 14) **before** any backend work. Validate the "system-recorded vs self-reported" split and the 19:00 report first.
2. Write the HY and RU dictionaries; move the remaining inline sentences into them.
3. Add focus trapping to the drawer and modal, and run a screen-reader pass.
4. Only then start the backend from doc 11/12, replacing `lib/demo/data.ts` and `lib/store.tsx` with real queries.
