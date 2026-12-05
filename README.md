# RISEUP

RISEUP builds management systems for real estate agencies, hotels and restaurants in Armenia.
This repository holds the company website, the three product demos, the sales materials and all documentation.

> **Հայերեն.** Այս պահոցում են RISEUP-ի կայքը (riseup-group.com), երեք ապրանքի դեմոները
> (անշարժ գույք, հյուրանոց, ռեստորան), վաճառքի նյութերը և ամբողջ փաստաթղթավորումը։
> Ստորև նշված է, թե որ պանակում ինչ կա։

## Map

| Folder | What it is | Run |
| --- | --- | --- |
| [`/`](src) (root) | **Website, riseup-group.com.** Next.js 16, hy / ru / en. Deployed by Vercel from this folder. | `npm install && npm run dev` → :3000 |
| [`apps/revenue-desk`](apps/revenue-desk) | **RISEUP Revenue Desk**: the real estate agency system (leads, properties, viewings, deals, team, analytics). Presentation mode at `/demo`. | `cd apps/revenue-desk && npm install && npm run dev` → :3200 |
| [`apps/hospitality-os`](apps/hospitality-os) | **RISEUP Hotel OS + Restaurant OS**: hotel (`/hotel`, `/admin`, `/present`) and restaurant (`/restaurant`, `/r`, `/present/restaurant`) demos in one app. | `cd apps/hospitality-os && npm install && npm run dev` → :3100 |
| [`apps/site-reels`](apps/site-reels) | Remotion project for the earlier website and Instagram reels. | see its `package.json` |
| [`docs/real-estate`](docs/real-estate) | Revenue Desk: product research (`research/`), sales kit, deck, one-pager, demo video and ads (`sales-launch/`), developer implementation pack (`lead-desk-pack/`). | |
| [`docs/hospitality`](docs/hospitality) | Hotel OS (`hotel/`), Restaurant OS (`restaurant/`) and their shared vision, architecture and offers (`shared/`). | |
| [`docs/business`](docs/business) | Company launch, sales system and CRM, marketing plans and scripts, partnership proposal, the [20-day plan](docs/business/plan-20-days-10k.md). | |
| [`docs/website`](docs/website) | How the website is built and edited: content, brand, assets. | |
| [`docs/archive`](docs/archive) | Earlier plans that were replaced. Kept for history only. | |

## Where to find things fast

- **Demo video and Instagram ads (real estate):** `docs/real-estate/sales-launch/video-project` (Remotion), with the source footage in `video-assets/`. Rendered videos are not stored in git.
- **Sales deck and one-pager (PDF):** `docs/real-estate/sales-launch/`
- **Hotel / restaurant demo scripts:** `docs/hospitality/hotel/HOTEL_OS_DEMO_GUIDE.md`, `docs/hospitality/restaurant/RESTAURANT_OS_DEMO_GUIDE.md`
- **Website prices, brand and contacts:** `src/config/pricing.ts`, `src/config/brand.ts` ([guide](docs/website/BRAND_REPLACEMENT_GUIDE.md))

## Honesty rules (apply to every demo, video and page)

- Demos run in one browser with fictional data. There is no shared server or login yet.
- No integration (Instagram, WhatsApp, Telegram, Meta, booking channels) is shown as connected unless it really is.
- No invented statistics, customer results or prices that the founder has not approved.

## Branches

- `main`: the current state of everything above.
- Tag `old-hai-ai-site`: the earlier HAI_AI website, kept for reference.
