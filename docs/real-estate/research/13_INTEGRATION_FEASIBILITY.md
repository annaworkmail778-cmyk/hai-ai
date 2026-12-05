# 13 — Integration Feasibility

**Rule:** access to a customer's social media account **does not** give RISEUP permission to extract or automate its data. We use **official APIs only**, through apps that have the required Meta approvals (ours or an approved third party's), with the customer's explicit authorisation. **No scraping, no unofficial WhatsApp/Instagram libraries, no shared passwords.**

Labels: [F] fact with source (§6), [E] estimate, [H] hypothesis, [GAP] unknown. Complexity: L (≤1 day), M (2–4 days), H (≥1 week or approval-dependent).

## 1. Summary matrix

| Integration | Official API | Permissions / approvals | Key restrictions | Third parties | Cost [E] | Complexity | Priority |
|---|---|---|---|---|---|---|---|
| **Website forms** | Our ingest API (HTTPS webhook) or an embeddable snippet | Customer adds the snippet or points their form at our endpoint | Spam protection (honeypot, rate limit); privacy notice on the form | None | $0 | **L** | **P0** |
| **Meta Lead Ads — via an approved connector** | Meta Lead Ads, accessed by Make/Zapier/LeadsBridge, which already hold approvals | Customer (Page admin) authorises the connector for their Page; connector posts to our webhook | Depends on the third party's uptime and plan limits; small delay possible | Make or Zapier | ~$10–30/month total [E] | **L** | **P0** |
| **Meta Lead Ads — native (own app)** | Graph API webhooks: Page object, `leadgen` field; read leads with `leads_retrieval` [F M1, M2] | App Review incl. `leads_retrieval`, `pages_manage_ads` (+ page permissions); Business Verification; app must be Live; app installed on each Page [F M1, M2] | Cannot retrieve leads in Development mode [F M2]. Review time is unpredictable [E: 1–4 weeks] | None | $0 | **H** (approval) | **P1** (start review in week 2) |
| **Instagram messaging (DMs)** | Instagram Messaging API (Messenger Platform or Instagram API with Instagram Login) [F M3] | `instagram_manage_messages` (or `instagram_business_manage_messages`). **Advanced Access + App Review** to serve accounts we don't own [F M4]. Human escalation path required. | Reply only within **24 h** of the user's last message; **Human Agent tag** allows up to **7 days** for human replies, separately approved [F M3, M5]. No cold messaging. | Or use an approved inbox vendor (Kommo, respond.io) | $0 own app; vendor $25–100+/month | **H** | **P2** |
| **WhatsApp Business Platform** | Cloud API (Meta) directly or via a BSP | Meta Business verification, a phone number not used in the WhatsApp app (or coexistence where offered), display name approval, message templates | **Per-message pricing since 1 Jul 2025**; further changes on 1 Aug and 1 Oct 2026 [F M6, M7]. **From 15 Jan 2026 general-purpose AI assistants are barred**; business-specific bots (FAQ, orders, support) remain allowed [F M8, M9]. Personal WhatsApp accounts **cannot** be integrated legitimately. | BSP optional (360dialog, Twilio, etc.) | Per message, by country and category [F M6]; verify Armenia rates | **H** | **P2** |
| **Telegram (internal alerts)** | Telegram Bot API (HTTPS webhook, inline keyboards) [F M10] | User starts the bot (deep link) to link the account | Bots can't message users who haven't started them. Rate limits apply. | None | $0 | **L** | **P0** |
| **Telegram (buyer-facing)** | Bot API; Telegram Business "connected bots" for business accounts [H, verify M10] | Buyer starts the bot / writes to the business account | Bot must be disclosed; consent | None | $0 (Premium needed for Business features [H]) | **M** | P1/P2 |
| **Email intake** (portal notifications, "contact us" mailboxes) | IMAP/forwarding → n8n parser → ingest API | Customer sets a forward rule to a RISEUP intake address | Portal email formats change; parsing needs maintenance per portal | Email provider | $0–10/month | **M** | **P0** (generic) |
| **Real estate portals** (estate.am, myrealty.am, list.am, bnakaran.com) | **No public API found** [GAP] | Ask each portal for a partner API or export | **Do not scrape.** Use email notifications or manual quick-add. | — | — | M (per portal, if an API exists) | P1 (investigate) |
| **Phone / missed calls** | Cloud PBX / call-tracking APIs (e.g. Zadarma: PBX webhooks for call start/answer/end/missed [F M11]); Armenian operators' PBX APIs unknown [GAP] | Customer moves or forwards ad numbers to a cloud PBX number | Availability of Armenian (+374) virtual numbers via Zadarma unverified [GAP]. Call recording needs notice and consent. | PBX provider | Number + minutes [GAP] | **M–H** | **P1** |
| **Google Sheets** | Google Sheets API | OAuth or a service account shared on the sheet | Quotas; data minimisation | Google | $0 | **L** | P0 export / P1 import |
| **Existing CRMs** | Bitrix24 REST (inbound webhooks, `crm.lead.add`); amoCRM/Kommo REST | Customer creates a webhook/token in their portal | One-way push at "qualified" first (LD ADR-004); two-way is complex | None | $0 | **M** | **P1** |
| **Meta advertising data (spend)** | Marketing API **Ads Insights** with `ads_read` [F M12] | Customer grants ad account access; our app needs review for others' accounts; access tiers renamed in 2026 ("Limited"/"Full") [F M13] | Rate limits; attribution windows differ from CRM outcomes | — | $0 | **M–H** | **P1**; MVP = **manual monthly spend entry / CSV export from Ads Manager** |

## 2. Recommended MVP integration path (no new Meta approvals needed)

1. **Website form** → ingest API (Day 7).
2. **Meta Lead Ads → Make (or Zapier) → ingest API** (Day 12). RISEUP's Make account, one scenario per tenant, with the customer's Page authorised by the customer.
3. **Email intake** for portal notifications and generic inboxes (Day 13).
4. **Quick-add** for phone, Instagram DM, WhatsApp, walk-ins and brokers (Day 7). **In the MVP, DMs are captured manually by the person who reads them.** This is honest, and the system still measures speed from the moment the inquiry is entered.
5. **Telegram** alerts and reports (Day 7–14).
6. **Ad spend:** manual entry or a CSV exported from Ads Manager (Day 13).

In parallel from **week 2**: create the RISEUP Meta app, complete Business Verification, and submit App Review for Lead Ads (`leads_retrieval`, `pages_manage_ads`, page permissions) and `ads_read`. This removes the connector dependency in P1.

## 3. Policy and risk notes

| Risk | Mitigation |
|---|---|
| Meta App Review rejected or delayed | Connector path keeps working; screencast and privacy policy ready; reapply |
| WhatsApp AI policy (2026) | No buyer-facing general AI. Only business-specific, human-approved flows. Re-check the policy before P2. |
| Instagram 24-hour window | No automated outreach after 24 h; Human Agent tag only for genuine human replies (if approved) |
| Customer gives us their Facebook password | Refuse. Use role-based access in Business Manager only. |
| Unofficial WhatsApp tools proposed by customers | Refuse; explain the account-ban risk. Offer the official API (P2) or quick-add. |
| Portal scraping requested | Refuse; email notifications or a partnership request |
| Call recording | Only with an announced notice; legal check |

## 4. Third-party dependency register

| Dependency | Used for | If it fails |
|---|---|---|
| Supabase | DB, Auth, Storage | Restore from our own nightly dump to another Postgres (documented runbook) |
| Telegram | Alerts | Email fallback (LD FR-17) |
| Make/Zapier | Meta Lead Ads (MVP) | Leads stay in Meta (downloadable as CSV); n8n alert on silence > N hours for active campaigns |
| Email provider | Reports, fallback alerts | Secondary provider credentials kept ready |
| Anthropic API (P1) | AI drafts | Features degrade gracefully; the core flow never depends on AI |

## 5. Open questions to resolve with the first customers

1. Which channels bring most inquiries? (decides P1 order: phone vs Instagram vs portals)
2. Are their ad numbers mobile SIMs or a PBX? (decides the missed-call approach)
3. Do they use Bitrix24/amoCRM, and on which plan? (API availability)
4. Who owns the Meta Business Manager: the developer or an SMM agency? (who authorises the connector)
5. Will they accept a privacy notice on their forms naming RISEUP as processor?

## 6. Sources (M-codes), accessed 2026-12-04

| ID | Source | URL |
|---|---|---|
| M1 | Meta, Webhooks for Lead Ads (CRM integration) | https://developers.facebook.com/documentation/ads-commerce/marketing-api/guides/lead-ads/quickstart/webhooks-integration |
| M2 | Meta, Retrieving leads; Lead Ads guide (App Review, `leads_retrieval`, `pages_manage_ads`, development mode) | https://developers.facebook.com/documentation/ads-commerce/marketing-api/guides/lead-ads/retrieving ; https://developers.facebook.com/documentation/ads-commerce/marketing-api/guides/lead-ads |
| M3 | Meta, Instagram Messaging overview (24 h window, Human Agent 7 days) | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/overview |
| M4 | Meta, Instagram Messaging App Review: apps for other businesses (Advanced Access) | https://developers.facebook.com/documentation/business-messaging/instagram-messaging/app-review/apps-for-other-businesses |
| M5 | Meta, Messenger Platform and IG Messaging API policy overview | https://developers.facebook.com/docs/messenger-platform/policy/policy-overview |
| M6 | Meta, Pricing on the WhatsApp Business Platform (per-message) | https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing |
| M7 | Meta, Upcoming pricing updates (service, utility, Business Agent) | https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing/non-template-messages/ |
| M8 | TechCrunch, WhatsApp bars general-purpose chatbots (effective 15 Jan 2026) | https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform/ |
| M9 | respond.io, WhatsApp AI chatbot policy explainer (secondary, vendor) | https://respond.io/blog/whatsapp-ai-chatbot-policy |
| M10 | Telegram Bot API (primary documentation; verify Business connected-bot features) | https://core.telegram.org/bots/api |
| M11 | Zadarma API and webhooks | https://zadarma.com/support/api/ ; https://zadarma.com/en/blog/ivr-webhook |
| M12 | Meta, Ads Insights API (`ads_read`) | https://developers.facebook.com/documentation/ads-commerce/marketing-api/insights |
| M13 | Meta, Marketing API access levels (renamed tiers, thresholds) | https://developers.facebook.com/docs/business/marketing-api/access/ |
| M14 | Supabase pricing | https://supabase.com/pricing |
| M15 | n8n licence FAQ (internal use) | https://docs.n8n.io/n8n-community-license/community-license/license-faq |
