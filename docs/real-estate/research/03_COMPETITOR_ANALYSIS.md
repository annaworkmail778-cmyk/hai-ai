# 03 — Competitor Analysis

Labels: [F] fact with source, [E] estimate, [H] hypothesis (see `02` §0). Sources in §7. All accessed 2026-12-04. Prices change often: **check each vendor's own page before quoting it to a customer.**

## 1. The real competitor is the status quo

For most Armenian developers and agencies, the alternative to RISEUP is **not** another product. It is:

> **Instagram app + managers' personal phones and WhatsApp + a Google Sheet + the sales head's memory**, or **Bitrix24 set up once by an integrator and half-used** [H].

That status quo costs nothing in licences, so **we must show money lost**, not features. That is why the product leads with measurement (response time, unanswered inquiries, follow-up discipline, source-to-sale).

## 2. Competitor table

| Product | Category | Target customer | Pricing (list, USD) | Strengths | Limitations for our segment | Source |
|---|---|---|---|---|---|---|
| **Bitrix24** | General CRM + intranet, very common in CIS | SMBs of all kinds | Flat per company: Basic ~$49/mo annual ($69 monthly, 5 users); Standard ~$99/$144 (50 users); Professional ~$199/$289 (100 users). Monthly prices rose up to 16% from 20 Apr 2026. New "Vibe+" AI tiers. | Cheap per user. Open lines (Instagram, WhatsApp via apps, Telegram). Local integrators in Yerevan. Real estate templates. Profitbase add-on gives a unit board. | Complex. Usage often decays after setup [H]. Response-time accountability needs custom robots. Reports are generic. The Armenian UI is limited [H, verify]. | [F] S1, S2 |
| **HubSpot Sales Hub** | General CRM | SMB → mid-market, global | Starter ~$9–20/seat; Professional ~$90/seat/mo annual + **$1,500 onboarding** | Excellent UX, free tier, sequences | Not real-estate-specific. No unit inventory. English-first. Costs climb fast. | [F] S3, S4 |
| **Salesforce Sales Cloud** | Enterprise CRM | Mid/large | Starter $25, Pro $100, Enterprise "Core" $195, up to $550/user/mo | Unlimited customisation. Propertybase runs on it. | Expensive. Needs a consultant. Overkill for a 5-person sales office. | [F] S5 |
| **Pipedrive** | Pipeline CRM | Small sales teams | $14–79/seat annual ($24–99 monthly) | Simple pipeline, good mobile | No real estate model. Messaging and escalation need add-ons. | [F] S4 |
| **Kommo (amoCRM)** | Messenger-first CRM | SMBs using WhatsApp/Instagram | Base $25, Advanced $35, Pro $45 /user/mo (new customers from 1 Sep 2026) | Strong WhatsApp/Instagram inbox, Salesbot, popular in CIS | Generic. No unit board without add-ons. Per-user cost adds up. | [F] S6 |
| **Follow Up Boss** | Real estate CRM (agents/teams) | US agent teams | Grow $58/user (annual); Pro $499/mo up to 10 users; Platform $1,000/mo up to 30 | Best-in-class lead routing and speed-to-lead for US teams. 250+ lead-source integrations. | US-only integrations (Zillow, Realtor.com). English only. No developer inventory. | [F] S7 |
| **kvCORE / BoldTrail** | All-in-one US brokerage platform | US brokerages | Not published; third-party estimates ~$499/mo solo up to $2.5–5k/mo enterprise | IDX websites, lead gen, CRM, marketing | US MLS-centric. Irrelevant to Armenia's no-MLS market. | [E] S8 |
| **Propertybase (Lone Wolf)** | Real estate CRM on Salesforce | Brokerages and developers, international | Sales-led; third-party figures conflict (~$79/user with a minimum; Salesforce licensing questions) | Developer-capable (projects, units), multi-language | Heavy implementation. Salesforce costs. Long projects. | [E] S9 |
| **Profitbase** | Developer sales platform (RU) | Russian/CIS developers | ~RUB 2,900/user/mo for the CRM connector (amoCRM/Bitrix24); dynamic pricing "Profitbase.ai" from ~RUB 50,000/mo; site catalogue widget RUB 15,000/mo | Unit board (шахматка), reservations, portal exports, integrates with Bitrix24/amoCRM | Built for Russian portals and banks. Sanctions and payment friction for Armenian buyers [H]. No Armenian language [H]. | [F, secondary] S10 |
| **MacroCRM** | Developer ERP/CRM (RU) | Large RU developers | Not published (catalogue figures unclear) | Sales + objects + finance, broker and client portals | Enterprise-scale, Russian-market. Long implementations. | [F, secondary] S11 |
| **Local Bitrix24 integrators** (B2B Development, iNFOEXPERT, Mach Tech, others) | Services | Armenian SMBs incl. real estate | Implementation fees not published [GAP] | Local presence, Armenian language. One markets a developer platform (Hatakagits.am). | Sell Bitrix24 configuration, not outcome measurement [H]. **Potential partners**, not only competitors. | [F] S12 |
| **Messaging/AI tools** (ManyChat, respond.io, GoHighLevel, Wazzup) | Inbox/automation | SMBs | ~$15–500/mo | Fast DM automation | Generic. No real estate logic or management reporting. | Repo: `docs/archive/riseup-os/PRODUCT_VALIDATION/LEAD_RECOVERY_OS_VALIDATION.md` |

## 3. Feature comparison matrix (for our MVP promise)

✔ = native · ◐ = possible with setup/add-ons · ✖ = not really · ? = unverified

| Capability | Sheets + WhatsApp | Bitrix24 | HubSpot | Kommo | Follow Up Boss | Profitbase (+CRM) | **RISEUP (MVP)** |
|---|---|---|---|---|---|---|---|
| Every inquiry from every source in one list | ✖ | ◐ | ◐ | ◐ | ✔ (US sources) | ◐ | ✔ (form, Meta forms, quick-add, email/portal forwards) |
| Automatic assignment (round-robin/project) | ✖ | ✔ | ◐ (paid tiers) | ✔ | ✔ | ◐ | ✔ |
| **Response-time target + escalation to the sales head** | ✖ | ◐ (custom robots) | ◐ | ◐ | ✔ | ✖ | ✔ **core** |
| Follow-up cadence with required lost reason | ✖ | ◐ | ◐ | ◐ | ✔ | ◐ | ✔ |
| Telegram alerts with one-tap actions | ✖ | ◐ | ✖ | ◐ | ✖ | ✖ | ✔ |
| Owner evening report in Armenian | ✖ | ✖ | ✖ | ✖ | ✖ | ✖ | ✔ |
| Source → visit → reservation → sale with ad spend (cost per sale) | ✖ | ◐ | ◐ (Marketing Hub) | ◐ | ◐ | ◐ | ✔ (spend entered or imported) |
| Developer unit board / availability | ✖ | ◐ (Profitbase) | ✖ | ◐ | ✖ | ✔ | P1 (light) |
| AI reply drafts / lead summary in HY/RU/EN | ✖ | ◐ (CoPilot, Vibe+) | ◐ | ◐ | ◐ | ? | P1 (human-approved) |
| Done-for-you setup in ≤5 working days, local, in person | n/a | ◐ (integrator) | ✖ | ✖ | ✖ | ✖ | ✔ |
| Works **alongside** an existing CRM | n/a | — | — | — | — | ✔ | ✔ (one-way sync P1) |

## 4. Where competitors leave a gap (our opening)

1. **Accountability, not storage.** General CRMs store leads. Few *enforce and measure* a response target and escalate when it is missed, out of the box and in Armenian. Follow Up Boss does this, but only for the US [F S7].
2. **The owner's question is about money.** "Which ads bring *sales*, and where do we lose buyers?" needs ad spend joined with sales outcomes. Generic CRMs leave this to paid marketing tiers or manual reports [E].
3. **Implementation is the product.** Bitrix24 is cheap but fails at adoption [H]. A managed service with a weekly review is something a 2-person local team can sell and a global SaaS can't.
4. **Language and channels.** Armenian UI, Telegram-native alerts, and Instagram/Meta reality, delivered face to face.
5. **No fight with Bitrix24.** We sit in front of it as the response-control and reporting layer, and push qualified leads into it (P1). Local integrators become partners, not enemies.

## 5. Where we cannot compete (do not try)

- A full developer ERP (finance, construction, contracts, 1C). That is MacroCRM's territory.
- Breadth of the inbox for every channel. Kommo and respond.io already have Meta-approved apps and years of integration work.
- Dynamic pricing or AI price optimisation (Profitbase.ai).
- The US/MLS ecosystem (Follow Up Boss, kvCORE).

## 6. Positioning statement

> **For** Armenian residential developers who pay for inquiries from Instagram, Facebook, portals and phone, **RISEUP Revenue Desk** is a managed sales-control system that **makes sure every inquiry is answered, followed up, and traced to a sale, and shows the owner every evening where buyers are being lost.** **Unlike** Bitrix24 or a generic CRM, it is set up for you in 5 working days, works in Armenian with Telegram alerts, and keeps working alongside your current tools.

## 7. Sources (S-codes)

| ID | Source | URL |
|---|---|---|
| S1 | Bitrix24 official prices; Capterra (secondary) | https://www.bitrix24.com/prices/ ; https://capterra.com/p/113540/Bitrix24/pricing/ |
| S2 | Bitrix24 helpdesk: monthly price increase from 20 Apr 2026 | https://helpdesk.bitrix24.com/open/25923379/ |
| S3 | HubSpot Sales Hub pricing (HubSpot blog) | https://blog.hubspot.com/sales/hubspot-sales-hub-pricing |
| S4 | Pipedrive vs HubSpot pricing snapshot, Oct 2026 (secondary) | https://growigami.com/compare/pipedrive-vs-hubspot |
| S5 | Salesforce Sales Cloud pricing | https://www.salesforce.com/sales/pricing/ |
| S6 | Kommo pricing update, effective 1 Sep 2026 | https://www.kommo.com/blog/kommo-pricing-update/ |
| S7 | Follow Up Boss official pricing; plan breakdown | https://followupboss.com/pricing ; https://help.followupboss.com/hc/en-us/articles/4414062754071-Follow-Up-Boss-Plan-Breakdown |
| S8 | BoldTrail/kvCORE pricing estimates (secondary) | https://luxurypresence.com/blogs/boldtrail-pricing ; https://www.jamilacademy.com/blog/boldtrail-pricing |
| S9 | Propertybase pricing analyses (secondary, conflicting) | https://www.luxurypresence.com/?p=44432 ; https://toolradar.com/tools/propertybase/pricing |
| S10 | Profitbase catalogue and Bitrix24 app page (secondary) | https://crmindex.ru/products/profitbase ; https://www.bitrix24.ru/apps/app/profitbase.crm/ |
| S11 | MacroCRM catalogue; vc.ru review of developer CRMs 2026 | https://crmindex.ru/products/macrocrm ; https://vc.ru/services/2665278-obzor-crm-dlya-stroitelnykh-kompaniy |
| S12 | Yerevan Bitrix24 partners (see `02` R14) | https://www.bitrix24.ru/partners/partner/8724759/ ; https://www.infoexpert.am/en/blog/view/597/ |

**Interview follow-up:** in every discovery call, ask which tool they use and what they pay **for the tool and for the integrator**. Integrator fees in Armenia are unknown [GAP], and they are our real price anchor.
