# 26. Implementation and QA Report — RISEUP Revenue Desk v0.2

Date of verification: 5 December 2026. Everything below was run in a clean build of `apps/revenue-desk/`.

## 1. Summary

`apps/revenue-desk/` was turned from a lead-response prototype (v0.1) into a real estate agency workspace (v0.2):

- **Sections:** clients and leads with a 9-stage pipeline, properties with a gallery, rule-based matching, viewings with a week calendar and conflict detection, follow-ups, deals with expected and confirmed commission kept separate, agent performance, a computed dashboard, and 5-tab analytics with CSV and print.
- **Languages:** the interface is fully trilingual with **Armenian as the default**, plus Russian and English.
- **Data:** all data is fictional DEMO data for "Ararat Realty", stored in the browser's localStorage. Nothing leaves the browser.

Not built, by design:
- backend, authentication, database;
- live integrations: Meta, Instagram, WhatsApp, Telegram, List.am. They are shown only as "Not connected".

## 2. Constraints honoured

| Constraint | Status |
|---|---|
| No push / deploy / remote changes | Commit is local only |
| Don't modify `apps/hospitality-os/` or the main website | Untouched. The diff is limited to `apps/revenue-desk/` and `docs/real-estate/research/` |
| Avoid root configuration changes | None in this task. `apps/revenue-desk/next.config.ts` (redirects) is inside the prototype |
| No buttons without an action | Every button performs an action. Integrations have badges only, no fake "Connect" |
| No pretend integrations | All six integrations are labelled "Not connected" with an explanatory note |
| No remote fonts/images | System fonts. Bundled local demo photos (AI-generated, labelled), SVG illustrations, or photos the user uploads |

## 3. Architecture

```
apps/revenue-desk/
  next.config.ts            redirects for old v0.1 routes
  qa/                       Playwright scripts used for this report (smoke, flow, screenshots)
  src/app/                  routes: /, /leads, /leads/[id], /properties, /properties/[id], /viewings,
                            /follow-ups, /analytics, /settings, not-found
  src/components/
    shell.tsx               sidebar, top bar (search, language, notifications, create), bottom nav, page frame
    ui.tsx                  buttons, inputs, Field, Modal, Drawer, Dropdown, FilterSelect, Kpi, Toast, Confirm, CSV
    dialogs.tsx             all create/edit forms and stage dialogs (one DialogProvider)
    domain.tsx              domain badges, agent chips, property thumbnails, match reasons
    rows.tsx                shared viewing actions and task rows
    charts.tsx              BarList, Funnel, ColumnChart, LineChart, ShareBar, Legend (SVG, no library)
    art.tsx                 SVG property illustrations
    views/*.tsx             one client view per section
  src/lib/
    types.ts, time.ts       domain model, business-time helpers
    logic.ts                matching, commissions, alerts, funnel, response metrics, task states
    store.tsx               DeskProvider: versioned localStorage DB, all mutations, toasts
    demo/seed.ts            hand-written DEMO dataset (dates relative to "now")
    format.ts               dictionary-driven formatting
    i18n/                   en (type source), hy (default), ru, provider
```

Notes:
- **Stack:** Next.js 16.2.9 (App Router, Turbopack), React 19, Tailwind CSS 4 and TypeScript. There are no runtime dependencies beyond Next/React.
- **State:** one `DeskProvider` keeps the database in React state and writes it to `localStorage["riseup-revenue-desk:data"]` with `version: 2`. Data saved by v1 (version 1) is migrated on load: seeded properties without photos and the seeded team get their bundled photos, and every other user change is kept.
- **Validation and recovery:**
  - On load, the stored object is validated (version and array shapes).
  - Invalid or corrupt data is replaced by fresh demo data.
  - Quota errors are caught and reported in a toast.
- **Images:** uploaded images are downscaled to 1000 px JPEG to stay inside the storage budget.
- **Client-only render:** pages render on the client after storage is read, so the server HTML never disagrees with stored data or the stored language (no hydration errors).

### Demo dataset
- 6 team members (owner, sales manager, 4 agents) and 22 clients/leads across all stages and client types.
- 15 properties (sale and rent; apartments, houses, commercial, land) and 14 viewings, including one deliberate scheduling conflict.
- 15 tasks (overdue, today, upcoming, done), plus campaigns and marketing spend entries.
- All timestamps are generated relative to the current time, so the demo always looks "live".

## 4. Verified interactions

Automated with Playwright against the production build (`next build && next start`). Script: `apps/revenue-desk/qa/flow.js`.
**Result: 34 / 34 PASS.**

| # | Check | Result |
|---|---|---|
| 1–3 | Lead form: required errors, invalid phone rejected, budget min > max rejected | PASS |
| 4–5 | Lead created (toast) and persisted after reload | PASS |
| 6–7 | Escape closes the modal; focus returns to the opener | PASS |
| 8 | Add property to a client's shortlist (1 → 2) | PASS |
| 9–11 | Viewing conflict warning shown, "Save anyway" offered, viewing created | PASS |
| 12 | Scheduling a viewing advances the lead to "Viewing" | PASS |
| 13–15 | Record result "Made an offer": lead moves to Negotiation, follow-up task created | PASS |
| 16–17 | Close deal as Won: property becomes Sold, confirmed commission 694 000 ֏ | PASS |
| 18–19 | Kanban drag & drop changes stage; board preference persists | PASS |
| 20–22 | Task completed (persisted) and rescheduled | PASS |
| 23–26 | Property form validation, create with image, persisted, delete with confirmation | PASS |
| 27 | CSV download | PASS |
| 28–29 | Switch to Armenian; persists after reload | PASS |
| 30 | Corrupt localStorage replaced by demo data | PASS |
| 31–32 | Reset demo data removes user changes | PASS |
| 33 | Global search returns results | PASS |
| 34 | No console errors during the whole flow | PASS |

Also checked manually from screenshots:
- **Lead profile:** stepper, matching reasons, deal card.
- **Viewings and properties:** the week calendar with the conflict ring; the property gallery and status buttons.
- **Analytics:** response, sales and deals tabs.
- **Settings:** the integrations block.
- **Mobile:** the bottom navigation and the "More" sheet.

## 5. Layout and language smoke test

Script: `apps/revenue-desk/qa/smoke.js`.
- **Coverage:** 14 routes, 3 languages, 5 widths.
  - Routes include a deliberately missing one, `/nope`.
  - Languages: hy, ru, en.
  - Widths: 1440, 1280, 1024, 768, 390 px.
- **Checks:** horizontal page overflow, console errors or warnings, `<html lang>`, and English words left in hy/ru pages.

| Check | Result |
|---|---|
| Horizontal overflow | **0** pages (after fixes listed below) |
| Console errors | none, except the expected 404 resource error on `/nope` |
| `<html lang>` | matches the selected language on every page |
| English leftovers in hy/ru | only proper names: List.am, Google, Facebook / Meta, Instagram, WhatsApp, Telegram; `example.com` addresses; "English" in the language picker |

Fixed during QA:
- `/properties/P-101` at 1024 px: the agent name in the details card pushed the page wider. Now the label wraps and the value stays intact.
- `/leads/L-1007` at 1024 px: long Armenian labels in the deal card did the same. Fixed the same way.
- `/properties` at 390 px: the toolbar didn't wrap and a long status filter overflowed by 0.7 px. The toolbar now wraps and filters truncate.
- Dashboard:
  - KPI labels were cut off in Armenian; they now wrap to two lines.
  - The "closed" KPI and the team block were changed from "this month" to "last 30 days", so they are not empty early in a month.
  - The sidebar uses the short label «Հաճախորդներ».

## 6. Build and type check

Run inside `apps/revenue-desk/`:

| Command | Result |
|---|---|
| `npx tsc --noEmit` | passes, 0 errors |
| `npx next build` | compiled successfully; 10 routes (8 static incl. `/_not-found`, dynamic `/leads/[id]` and `/properties/[id]`); old v0.1 routes served as redirects |

The main website and `apps/hospitality-os/` were not changed, and no root configuration was touched in this task. The root
`tsconfig`/ESLint already excluded `apps/revenue-desk/` from an earlier task.

## 7. How to run

```bash
cd revenue-desk
npm install
npm run dev            # http://localhost:3200
# if port 3200 is busy:
npx next dev -p 3300   # http://localhost:3300
```

Production build:

```bash
cd revenue-desk
npm run build
npm start              # http://localhost:3200
```

QA scripts. They need Playwright with Chromium, and a running server, by default on port 3200; override with `BASE=http://localhost:3300`:

```bash
node qa/smoke.js
node qa/flow.js
OUT=../docs/real-estate/research/screenshots/v2 DSF=2 node qa/shots.js
```

`flow.js` changes data in its own browser context only. It resets the demo at the end.

## 8. Screenshots

Location: `docs/real-estate/research/screenshots/v2/` (20 files, device scale factor 2).

**Armenian, desktop:**
- `hy-desktop-dashboard.png`
- `hy-desktop-leads-table.png`, `hy-desktop-leads-board.png`, `hy-desktop-lead-profile.png`
- `hy-desktop-properties-grid.png`, `hy-desktop-property-detail.png`
- `hy-desktop-viewings-calendar.png`, `hy-desktop-viewing-form-conflict.png`
- `hy-desktop-follow-ups.png`
- `hy-desktop-analytics-sales.png`, `hy-desktop-analytics-response.png`, `hy-desktop-analytics-deals.png`
- `hy-desktop-settings.png`

**Armenian, tablet and mobile:**
- `hy-tablet-properties.png`
- `hy-mobile-dashboard.png`, `hy-mobile-leads.png`, `hy-mobile-property-detail.png`

**Russian and English:**
- `ru-desktop-dashboard.png`, `ru-desktop-lead-profile.png`
- `en-desktop-dashboard.png`

The PNG files directly in `screenshots/` are from the v0.1 prototype (docs 21–23) and are kept for comparison.

## 9. Demo photo library (added after the first v0.2 commit)

- **Source:** 80 images generated with Google Flow from the master prompt in this project, delivered as one ZIP.
  - Breakdown: 70 property photos for P-101…P-115, 6 team portraits, 4 brand images.
- **Processing:** with ImageMagick. Metadata was stripped; property photos are 1280 px wide (JPEG q74, progressive) with 480 px thumbnails (q70); portraits are 256 × 256 px; folders and files were renamed by content (`01-facade`, `02-living`, …).
- **Size:** total ≈ 11 MB in `apps/revenue-desk/public/images/`.
- **Performance:** small previews load the thumbnail, cards use `srcset`/`sizes`, and every image uses `loading="lazy"` and `decoding="async"`.
- **Honesty:** gallery photos carry the "Demo photo · AI-generated" label, and Settings → About states that the photos and portraits are AI-generated and fictional.
- **Re-verified after integration:**
  - `tsc` and `next build` pass.
  - `flow.js` passes 34 / 34.
  - `smoke.js` finds 0 overflows and no console errors except the expected 404.
  - The v1 → v2 migration was checked: photos were added and the user's edits were kept.
  - The screenshots in `screenshots/v2/` were regenerated.

## 10. Limitations

- **Single browser:** data lives in one browser's localStorage. There are no accounts, sync or multi-user editing, and clearing site data removes everything. Uploaded photos count against the roughly 5 MB browser quota; a warning appears when it is full.
- **No integrations:** leads are entered manually.
  - There is no Meta/Instagram/WhatsApp/Telegram/List.am intake and no notifications outside the app.
  - The "Response" analytics measure the time between the recorded receipt and the first recorded contact.
- **Matching:** matching is rule-based on structured fields (deal, budget, district, type, rooms, area). It doesn't read descriptions or photos, and there is no map or distance search.
- **Currency:** exchange is a single manual USD→AMD rate from Settings.
- **Native pickers:** the date-time inputs follow the operating system's locale, not the app language (see doc 25).
- **Business hours:** "business minutes" use a fixed schedule (Mon–Fri 09:30–19:00, Sat 10:00–16:00, Sunday off). It is not configurable in the UI.
- **Calendar:** the week view shows 09:00–20:00. Viewings outside those hours appear in the lists but not in the grid.
- **Responsive tables:** on phones the leads/properties tables scroll horizontally inside their card. The Kanban board also scrolls horizontally.
- **AI images:** the demo photos are AI-generated images of fictional places and people. They must be replaced with real, licensed photos before any real listing or client use.
- **Demo data:** the demo is regenerated relative to the current date on first load or reset, so numbers on screenshots differ from day to day.
