# 24. Agency Product UX Specification — RISEUP Revenue Desk v0.2

> Scope: this document describes what is **implemented** in `apps/revenue-desk/` (version 0.2.0).
> It is a frontend-only prototype with fictional DEMO data for "Ararat Realty". There is no backend,
> no authentication, no database and no live integration.

## 1. Product framing

Revenue Desk is the daily workspace of a small/medium real estate agency in Armenia (4–15 people).
It answers four questions every morning:

1. Which clients are waiting for us right now?
2. Which properties fit each buyer or tenant, and why?
3. What viewings and follow-ups are due today, and who owns them?
4. How much commission is **expected** (open deals) versus **confirmed** (closed deals)?

## 2. Navigation (information architecture)

| Order | Section | Route | Notes |
|---|---|---|---|
| 1 | Dashboard | `/` | KPIs, attention list, today's tasks, upcoming viewings, funnel, sources, weekly chart, team, recent leads |
| 2 | Clients & Leads | `/leads`, `/leads/[id]` | Table or Kanban; profile page |
| 3 | Properties | `/properties`, `/properties/[id]` | Grid or table; detail page with gallery |
| 4 | Viewings | `/viewings` | Week calendar + lists; `?focus=<id>` opens the detail drawer |
| 5 | Follow-ups | `/follow-ups` | Overdue / Today / Upcoming / Completed |
| 6 | Analytics | `/analytics?tab=sales\|response\|marketing\|agents\|deals` | Range selector, CSV, print |
| 7 | Settings | `/settings` | Company, team, language & display, deal rates, integrations, demo data, about |

Old v0.1 routes redirect (configured in `apps/revenue-desk/next.config.ts`):
`/response → /analytics?tab=response`, `/advertising → /analytics?tab=marketing`, `/reports → /analytics`.

Layout:
- **≥1024 px:** fixed sidebar (240 px) with counters, a DEMO badge and the user card.
- **Top bar:** global search (`/` focuses it), language menu (Հայ / Рус / Eng), notifications, and a "+ New" menu.
- **<1024 px:** a bottom navigation with 4 items plus a "More" sheet.

## 3. Visual language

- Black/orange premium minimal: ink `#141518`, canvas `#f6f6f4`, accent `#f2651c`, soft accent `#fdf0e8`.
- System font stack only. No remote fonts, images or scripts.
- **Imagery (bundled, no remote requests):**
  - Every demo property has 3–5 photorealistic **AI-generated demo photos** of fictional places (`public/images/properties/<id>/`, 1280 px plus a 480 px thumbnail). The gallery labels them "Demo photo · AI-generated".
  - The six team members have AI-generated portraits of fictional people (`public/images/team/`), used in avatars everywhere.
  - Brand images: the dashboard banner (city at dusk), the office cover in Settings → Company, and the empty-state pictures (keys, open door).
  - The SVG illustrations (`components/art.tsx`) remain as floor plans, as fallbacks for new properties, and as an option in the property form. Users can also upload their own photos.
- Charts use one validated categorical palette (`#3a6fc4`, `#e8641c`, `#1f9a86`, `#9a5bd0`), checked for colour-vision-deficiency separation. Single-series bars are neutral graphite.
- **Motion:**
  - Effects: `fade-up` and `fade-in` entrances, button press, card lift, bar growth and line drawing.
  - All motion is disabled by `prefers-reduced-motion` or by the "Reduce motion" setting (`html[data-motion=reduce]`).
- **Density:** "Compact rows" setting (`html[data-density=compact]`).
- **Print:** a print stylesheet hides navigation and prints the current analytics tab.

## 4. Clients & Leads

**Pipeline stages:** New → Contacted → Qualified → Matched → Viewing → Negotiation → Reserved → Won / Lost.

- **List:**
  - Filters: search (name/phone/ID), stage (open, all or one stage), agent (including "unassigned"), client type, source, plus an archived toggle.
  - Table view or Kanban board. On the board, a card is dragged to another column to change its stage; each card also has a menu.
  - The preferred view is saved in settings. CSV export of the filtered list.
- **Create / edit (modal):**
  - Client type (buyer, tenant, seller, landlord, investor) determines the deal type.
  - Requirements: budget range with currency, locations, property types, rooms and area ranges.
  - Validation: phone format, email format, and min ≤ max.
- **Stage changes:**
  - Won, Lost and Reserved open a confirmation dialog.
    - Won asks for property, final price and close date.
    - Lost asks for a reason.
    - Reserved asks for the property and expected close.
  - Other stages change immediately with a toast.
- **Profile page (`/leads/[id]`):**
  - Clickable pipeline stepper and a "Mark lost" action.
  - Requirements card.
  - **Matching** (buyers and tenants): a shortlist with match reasons, suggested properties above the threshold, and "show weaker matches". Sellers and landlords see a **Listings** card instead.
  - Viewings card with actions.
  - Timeline with notes; system events are logged automatically.
  - Contact card: call/email links, "Mark contacted", agent reassignment.
  - **Deal card:** deal value, expected commission, confirmed commission (won only), expected close, outcome.
  - Tasks card.

## 5. Properties

- **List:**
  - Deal segmented control (all / sale / rent), type, location and status filters. The default status is "all except archived".
  - Price range: USD for sale, AMD for rent.
  - Sort: newest, price ascending, price descending (compared in AMD).
  - Grid or table view (persisted). CSV export.
- **Create / edit (modal):**
  - Fields: deal, type, address/district/city, price + currency, area, rooms, floor, owner contact, source, agent, description.
  - Images: upload JPG/PNG, downscaled to 1000 px JPEG at 0.72 quality and capped by a storage budget, or choose an illustration. A cover can be set and photos removed.
- **Detail page (`/properties/[id]`):**
  - Gallery with arrows and thumbnails; price and facts; description.
  - Interested clients; matching clients (with an "Add to shortlist" action); viewings; details card.
  - Status buttons: available, reserved, sold, rented, archived.
- **Delete:** confirmed. It is blocked while an open deal references the property, and the user is offered "Archive" instead.

## 6. Matching (rule-based, transparent)

`lib/logic.ts → matchProperty(lead, property, usdRate)`:

- **Filter:** only properties with the same deal type (sale/rent) are considered.
- **Criteria and weights:**

  | Criterion | Weight | Rule |
  |---|---|---|
  | Budget | 30 | ok ≤ max; "near" ≤ max + 10%; else miss. Price is converted between AMD and USD at the configured rate. |
  | Location | 25 | the property's district is in the requested list |
  | Type | 20 | the property type is in the requested list |
  | Rooms | 15 | inside the range; "near" = ±1 room |
  | Area | 10 | inside the range; "near" = up to 10% below or 15% above |

- **Score:** an "ok" criterion earns its full weight and a "near" one earns half.
- **Deal-breakers:** a miss on type or budget caps the score at 40%.
- **Tiers:** strong ≥ 85, good ≥ 65, partial ≥ 45, otherwise weak. Suggestions show ≥ 65 by default.
- **Explanation:** every reason is shown to the agent as a ✓ / ≈ / ✗ chip. No black-box score.

## 7. Viewings

- **Week calendar:**
  - Layout: 09:00–20:00 with a red "now" line. Overlapping viewings are laid out side by side, and conflicting viewings get a ring.
  - Navigation: previous / next / today.
  - Clicking an empty slot opens "Schedule viewing" at that time.
- **Lists:** today, upcoming, completed, all, grouped by day. "Needs result" is shown for past viewings without an outcome.
- **Agent filter** and CSV export.
- **Statuses:** scheduled, confirmed, completed, no-show, cancelled.
- **Actions:** confirm, record result, reschedule, edit, create follow-up, cancel and delete (both confirmed).
- **Recording a result:**
  - The outcome is completed or no-show. For completed viewings the agent picks one of: interested, wants another viewing, made an offer, not interested.
  - Optionally a follow-up task is created.
  - "Made an offer" moves the client to Negotiation.
- **Conflict warning:** the same agent within an overlapping time window. The warning is shown in the form; the user must click "Save anyway".

## 8. Follow-ups (tasks)

- **Tabs with counts:** Overdue, Today, Upcoming, Completed.
- **Agent filter** and CSV export.
- **Each task:** checkbox to complete, quick reschedule (+1 h, tomorrow 10:00, next Monday), a date picker modal, and delete with confirmation.
- **Where tasks come from:** the "+ New" menu, the lead profile, or viewing results.

## 9. Deals and commission

- **Expected commission** is computed for open deals that have a value:
  - Sale: price × sale rate % (default 2%).
  - Rent: monthly rent × rent rate % (default 50% of one month).
- **Confirmed commission** exists only for **Won** deals.
- **Separation:** the two numbers are never summed. Revenue KPIs use confirmed commission only. An explanatory note is shown on the Deals tab.
- **Closing Won:** the property status becomes sold or rented.

## 10. Dashboard

- **KPIs:**
  - Active clients (and new in the last 7 days).
  - Available properties (sale / rent split).
  - Viewings in the next 7 days (and today).
  - Negotiation and reserved deals (with expected commission).
  - Closed in the last 30 days (with confirmed commission).
- **Attention list:** computed by `computeAlerts`:
  - a new lead without first contact for more than 15 business minutes;
  - overdue tasks;
  - unassigned active leads;
  - viewing conflicts;
  - a property no longer available but still in an open deal.
- **Charts:** a 90-day stage funnel (reached-stage counts and step conversion), lead sources (90 days), and weekly viewings held vs. deals closed (8 weeks).
- **Lists:** today's tasks, upcoming viewings, team (last 30 days) and recent leads.

## 11. Analytics

- **Range:** last 7, 30 or 90 days, or this month.
- **Actions:** CSV export of the active tab and Print.
- **Tabs:**
  - **Sales:** new leads, viewings held, deals closed, conversion, weekly chart, funnel, won by deal type.
  - **Response:** median and share within 15 minutes, distribution buckets, median trend against a 15-minute target, per-agent table. Optionally exclude manually entered leads.
  - **Marketing:**
    - Spend by source: spend, leads, cost per lead, won deals, confirmed commission.
    - Spend entries are added manually through a modal and can be deleted.
    - Organic sources show "—" for cost.
  - **Agents:** per-agent active clients, viewings, won deals, median response, confirmed commission (bars).
  - **Deals:** confirmed vs. expected commission, average deal value, win rate, open deals table and closed deals table.

## 12. Settings

- **Company profile** (validated form).
- **Team:** add or edit members, with role and active flag. Inactive members keep their history but can't be assigned.
- **Language & display:** interface language, default views for leads and properties, compact rows, reduce motion.
- **Deals & commission:** USD→AMD rate, sale %, rent %.
- **Integrations:** Facebook / Meta Lead Ads, Instagram, WhatsApp Business, Telegram, List.am and Website form. Every one shows **"Not connected"**. There are no connect buttons, because nothing can be connected in this prototype.
- **Demo data:**
  - Storage usage in KB and a "Reset demo data" button with confirmation.
  - A "state preview" segmented control (data / loading / empty / error) to inspect empty, loading and error states without touching data.
- **About:** version 0.2.0, storage v2, a note that photos and portraits are AI-generated, and the prototype disclaimer.

## 13. Accessibility

- **Modals and drawers:** `role="dialog"`, `aria-modal`, a labelled title, focus moved inside on open, Tab trapped, Escape closes, and focus returns to the trigger.
- **Menus:** `aria-expanded` and `aria-controls`. Toasts use `aria-live`.
- **Inputs:** every form control has a visible label; validation errors are announced with `role="alert"`.
- **Colour:** status is never shown by colour alone; badges carry text and charts have legends and values.
- **Keyboard:** `/` focuses search and all actions are buttons or links.

## 14. Screenshots

The final screenshots are in `screenshots/v2/`, at device scale factor 2:

- **Armenian desktop:** dashboard, leads table and board, lead profile, properties grid, property detail, viewings calendar, viewing form with conflict, follow-ups, analytics (sales, response, deals), settings.
- **Armenian tablet and mobile:** properties (tablet), mobile dashboard, leads and property detail.
- **Other languages:** Russian dashboard and lead profile, English dashboard.

The files directly in `screenshots/` belong to the previous v0.1 prototype (docs 21–23) and are kept for history.
