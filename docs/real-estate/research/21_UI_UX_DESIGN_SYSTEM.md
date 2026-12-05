# 21 — RISEUP Revenue Desk: UI/UX Design System

> Status: **implemented in the prototype** (`apps/revenue-desk/`). Every token and component below exists in code and is used on at least one page.
> Source of truth: `apps/revenue-desk/src/app/globals.css` (tokens) and `apps/revenue-desk/src/components/ui.tsx` (components).
> Scope: frontend-only design prototype with DEMO data. No backend, auth or integrations.

---

## 1. Design principles

The product answers one question for a real-estate developer's owner: **"Did my sales team answer every inquiry fast enough, and what did my ad money produce?"** The design follows from that.

| Principle | What it means in the UI |
|---|---|
| **Urgency is the only loud thing** | Neutral surfaces everywhere. Red, amber and green appear only when something is late, close to late or on time. The accent orange marks the brand and the current selection; it never signals status. |
| **Measured vs claimed, always visible** | Every number that comes from a system timestamp carries a bolt icon (**System-recorded**, info blue). Every number someone typed (ad spend, phone and walk-in contact times) carries a pencil (**Manually entered / Self-reported**, muted). The response KPIs use system-recorded data only unless the user explicitly includes self-reported data. |
| **Lifecycle ≠ urgency** | Lead **status** (New → Completed/Lost) is a neutral chip with a coloured dot. The **SLA** state (Waiting, Past target, Overdue…) is a separate badge. They are never merged, so "Contacted" stays calm while "41 min · Overdue" is alarming. |
| **Numbers first, decoration never** | Tabular numerals (`.tnum`) in every table and KPI. No gradients, glassmorphism, illustrations or "AI purple". Cards are flat with a hairline border and a 1px shadow. |
| **Every state is designed** | Data, empty, loading and error states exist for every page and can be switched from the sidebar's **Preview state** control. |
| **Owner on a phone** | Every page works at 390px wide with a bottom tab bar. Tables become card lists, and drawers become full-height sheets. |

Quality references: Linear (density, restraint), Stripe (tables, number typography), Attio (record drawer), Vercel (neutral palette), Ramp (finance KPIs). Nothing is copied: no layouts, icons or assets.

---

## 2. Tokens

All tokens are Tailwind 4 `@theme` variables. The default Tailwind palette is switched off (`--color-*: initial`), so **only these colours can be used**. That stops drift.

### 2.1 Colour

| Token | Hex | Use |
|---|---|---|
| `ink` | `#0f1a2e` | Primary text, headings, chart lines, primary button |
| `ink-2` | `#23304a` | Secondary text, bar fills |
| `muted` | `#586174` | Labels, sub-text (AA on white and canvas) |
| `faint` | `#8a92a3` | Axis ticks, placeholders, disabled |
| `canvas` | `#f5f6f8` | App background, table header band |
| `surface` | `#ffffff` | Cards, drawers, menus |
| `subtle` | `#f0f2f5` | Hover, segmented control track, skeletons |
| `line` | `#e4e7ec` | Card borders, dividers, grid lines |
| `line-2` | `#d3d8df` | Input borders, stronger dividers |
| `accent` | `#ff5b14` | RISEUP brand: logo dot, active nav bar, focus ring, target line in charts |
| `accent-ink` | `#c2410c` | Accent text on white (AA) |
| `accent-soft` | `#fff1ea` | Accent tint (selected chips) |
| `ok` / `ok-soft` | `#157347` / `#e6f4ec` | Within target, completed, positive delta |
| `warn` / `warn-soft` | `#a45a06` / `#fdf2e1` | Approaching target, late but not escalated, due today |
| `bad` / `bad-soft` | `#c22a2a` / `#fcebea` | Past target, overdue, escalated, negative delta |
| `info` / `info-soft` | `#2456c2` / `#e9f0fc` | System-recorded marks, "New" dot |

**Rules**

- Status colours are always paired with text or an icon, never colour alone. Colour-blind users read "Overdue", not "red".
- Bar charts use `ink-2` by default. They use `ok`/`warn`/`bad` only when the bar itself *is* an SLA bucket (the response distribution). The amber bar fill is `#d99a2b`, lighter than `warn` text, so it reads as a fill.
- The accent never means "good" or "bad".

### 2.2 Typography

- **Inter** (Latin and Cyrillic) plus **Noto Sans Armenian**, self-hosted as woff2 in `public/fonts/`. There are no Google Fonts calls, and Armenian glyphs fall back cleanly, so Armenian names render correctly today and the HY locale needs no font work.
- Scale (size / line-height):

| Token | px | Use |
|---|---|---|
| `2xs` | 11/14 | Table header caps, tiny meta |
| `xs` | 12/16 | Sub-lines, badges, legends |
| `sm` | 13/18 | Secondary body, table meta |
| `base` | 14/20 | Body, table cells, inputs |
| `md` | 15/22 | Card titles |
| `lg` | 18/24 | Section headings, drawer title |
| `xl` | 22/28 | KPI values |
| `2xl` | 28/32 | Page titles |

- Weights: 400 body, 500 labels and values, 600 headings. No 700+.
- `.tnum` (`font-variant-numeric: tabular-nums`) applies to all numbers in tables, KPIs, times and money.

### 2.3 Spacing, radius, elevation

- 4px base grid. Card padding is 16px (mobile) / 20px (≥sm). Grid gaps are 12–16px. Page gutters are 16 / 24 / 40px.
- Radius: `sm` 6px (badges, small controls), `md` 8px (buttons, inputs, menus), `lg` 12px (cards), `xl` 16px (drawers, modals, sheets).
- Shadows: `xs` (buttons, inputs), `card` (1px hairline shadow on cards), `pop` (menus, tooltips, drawer). Nothing heavier.

### 2.4 Motion

- `panel-in` (drawer slide, 180ms), `pop-in` (menus, 120ms), `sheet-in` (mobile sheet, 200ms). All use ease-out with no bounce.
- Skeletons pulse in flat colour. There is no shimmer gradient.
- `prefers-reduced-motion: reduce` turns every animation off.
- Print styles hide navigation and controls (`.no-print`), so reports print cleanly.

---

## 3. Semantic systems

### 3.1 Lead status (lifecycle)

`New · Assigned · Contacted · Not reached · Follow-up required · Visit scheduled · Completed · Lost`

Rendered as a **neutral chip with a coloured dot** (`StatusBadge`):

| Status | Dot | Meaning |
|---|---|---|
| New | info | Received, no owner yet |
| Assigned | faint | Has an owner, no contact yet |
| Contacted | ok | First contact made |
| Not reached | warn | Tried, no answer |
| Follow-up required | warn | A dated call-back is promised |
| Visit scheduled | ink | Site visit booked |
| Completed | ok | Visit done / deal closed in this tool's scope |
| Lost | line-2 (muted text) | Closed without a visit; a reason is required |

### 3.2 SLA (urgency)

Measured in **business minutes** (Mon–Fri 09:30–19:00, Sat 10:00–16:00, Sun closed). Target **15 min**, escalation **30 min**.

| State | When | Badge |
|---|---|---|
| Waiting | Unhandled, < 10 min | neutral, clock icon |
| Due soon | Unhandled, 10–15 min | warn-soft, clock |
| Past target | Unhandled, 15–30 min | bad-soft, clock |
| Overdue (escalated) | Unhandled, > 30 min | **bad solid**, clock |
| On time | Responded ≤ 15 | ok-soft |
| Late | Responded 15–30 | warn-soft |
| Over 30 min | Responded > 30 | bad-soft |
| No response | Closed without contact | bad, × icon |
| Self-reported | Contact time typed by hand | neutral, pencil |

`SlaBadge` has three densities:
- **full**: "24 min" plus the badge. Used in Leads and the drawer.
- **compact**: "24 min · Past target" in one badge.
- **mini**: "24 min" in the tone colour, with the state name in `title` and for screen readers. Used in the Overview recent table.

### 3.3 Capture mark (provenance)

`CaptureMark recorded="system" | "manual"`: a bolt (info) or pencil (muted), optionally labelled. It appears next to sources, KPI titles, table headers (Spend ✎, Inquiries ⚡) and timeline events. A legend "⚡ System-recorded · ✎ Manually entered" sits above every table that mixes the two.

### 3.4 Deltas

`Delta` shows an arrow plus a signed value, coloured by whether the change is **good for the business**, not by its sign. For example, "+7 min" on average response is red, and "+8 inquiries" is green. The comparison period is always spelled out ("vs yesterday at this time", "vs previous week").

---

## 4. Components (`src/components/`)

All components are typed, have no external dependencies, and read their copy from the i18n dictionary.

| Group | Components | Notes |
|---|---|---|
| **Actions** | `Button` (primary / secondary / ghost / danger; sm / md), `ButtonLink`, `IconButton` (with count badge) | Global 2px accent `:focus-visible` ring |
| **Data display** | `Badge` (8 tones), `StatusBadge`, `SlaBadge`, `CaptureMark`, `SourceLabel`, `Avatar`, `Person` (full or short "Mariam K."), `Delta`, `DemoBadge` | |
| **Layout** | `Card`, `CardHeader`, `PageHeader`, `Kpi` (with optional link, alert left bar, capture mark) | Card is `min-w-0` so grids never overflow |
| **Forms** | `Field`, `Input`, `Select`, `Textarea`, `SearchInput`, `Toggle`, `Segmented`, `Tabs` (with counts and tones) | All labelled via `Field` or `aria-label` |
| **Overlays** | `Dropdown` + `MenuItem` / `MenuLabel` / `MenuDivider`, `FilterSelect`, `Drawer`, `Modal`, `Toast` | Esc and outside click close; body scroll locked while open |
| **States** | `EmptyState`, `ErrorState`, `Skeleton`, `CardSkeleton`, `KpiSkeleton`, `PreviewGate` | `PreviewGate` swaps any page body for its loading or error design |
| **Tables** | `th` / `td` class strings | Header band on canvas, 1px dividers, row hover, whole-row click opens the lead |
| **Charts** (`charts.tsx`) | `BarList`, `LineChart`, `SplitBar` | Custom SVG/HTML with no chart library; see §5 |
| **Lead** (`lead.tsx`) | `LeadDrawer`, `LeadDetail` (drawer and page variants), `StatusMenu`, `LeadFacts`, `NextAction`, `WaitingBanner`, `ResponseHistory`, `FollowUpSchedule`, `Timeline`, `Notes`, `LeadNotFound` | One component tree serves both the drawer and `/leads/[id]` |
| **Shell** (`shell.tsx`) | `AppShell`, `Sidebar`, `Logo`, `ProjectSwitcher`, `TopBar`, `GlobalSearch` (`/` shortcut), `Notifications`, `UserMenu`, `MobileNav`, `MoreSheet`, `PreviewSwitch` | |
| **Controls** (`controls.tsx`) | `RangePicker` (Today / Yesterday / 7d / 30d / This month) | |
| **Icons** (`icons.tsx`) | 40+ stroke icons, 1.75px stroke, 16–20px | Adapted from the apps/hospitality-os icon set; hotel-specific icons removed |

---

## 5. Charts

- **BarList**: horizontal bars with the value at the tip and an optional percentage. Used for the response distribution, cost per inquiry and cost per visit.
- **LineChart**: a single series, with a dashed accent **target line** and label, crosshair hover tooltip and touch support. Points that break the target turn red. Gaps appear for days with no measured inquiries. It is width-responsive (ResizeObserver), so 11px text stays 11px on every screen. It includes a screen-reader table.
- **SplitBar**: a 100% proportion bar with 2px gaps, for status mixes.
- Every chart has an `aria-label` and a text alternative, and the legends are always text.
- No pie or donut charts. No 3D. No dual axes.

---

## 6. Layout and breakpoints

| Width | Layout |
|---|---|
| < 768 (phones) | Top bar (logo, project, DEMO, bell, avatar) plus a **bottom tab bar** (Overview, Leads, Response, Follow-ups, More). Tables become card lists. Drawer and modals are full-screen sheets. KPIs in two columns. |
| 768–1023 (tablet) | Same navigation; wider cards; three-column KPIs; some wide tables scroll horizontally *inside their card* (never the page). |
| ≥ 1024 | 248px sidebar (logo, company/project selector, navigation with counts, DEMO box with preview-state switch); top bar with global search. |
| ≥ 1280 | Every table fits without horizontal scrolling (verified at 1280 / 1440 / 1680). |
| ≥ 1280 (xl) | Overview splits into two columns (2/3 work, 1/3 alerts and ads); six KPIs in a row. |
| ≥ 1536 (2xl) | Extra columns appear (Assignee on the Overview recent table, the bar in the Response "Within 15 min" cell, side-by-side ad charts). |

The page never scrolls horizontally at any width. This was verified automatically at 390, 820 and 1440 px.

---

## 7. Accessibility

- Skip link to the main content; landmarks (`nav`, `main`, `header`); one `h1` per page.
- Contrast: all text tokens meet WCAG AA on `surface` and `canvas`. `faint` is used only for non-essential ticks and placeholders.
- Focus: a global 2px accent `:focus-visible` ring on every interactive element; Esc closes drawers, modals and menus. **Not yet done:** focus trapping and focus return for the drawer and modal (production task, see doc 23).
- Sortable headers expose `aria-sort`. Tabs use `role="tablist"`. Toggles use `role="switch"`.
- Colour is never the only signal (§2.1).
- Mobile tab-bar items and primary buttons are at least 36px tall.

---

## 8. Internationalisation

- All UI copy lives in `src/lib/i18n/en.ts` as one typed object (`Dict = typeof en`). Components import `t` and never hard-code strings. A few demo-only explanatory sentences are inline; they are listed in doc 23.
- `LOCALES` declares `en` (ready), `hy` and `ru` (planned). A future `hy.ts` / `ru.ts` must satisfy `Dict`, so a missing key is a compile error.
- Dates and numbers go through `src/lib/format.ts` (`Intl`, `Asia/Yerevan`). Switching locale means changing one constant.
- Currency is always "AMD 1,240,000", or "AMD 1.24M" in tight places. It is never "֏" alone, because owners also read reports in Russian.
- Layouts allow roughly 30% text expansion (Russian). Labels truncate with `title` tooltips instead of wrapping into broken rows.
