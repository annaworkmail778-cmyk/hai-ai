# 02 — Market Research

**Prepared:** 2026-12-04 (Asia/Yerevan). Research only: no code.
**All sources accessed:** 2026-12-04, unless a different date is noted.

**Labels used in every document in this folder:**

| Label | Meaning |
|---|---|
| **[F]** | A fact with a source. Source IDs (R1, R2, …) are listed in §7 of this file. |
| **[E]** | Our estimate, with the reasoning shown. |
| **[A]** | An assumption we use in a model. It must be replaced with customer data. |
| **[H]** | A hypothesis. It must be tested in customer interviews before we rely on it. |
| **[GAP]** | We could not find reliable information. §6 says how to get it. |

> **Source quality warning.** Almost no public, Armenia-specific data exists on how developers and agencies handle inquiries, which CRMs they use, or what they spend on advertising. Most operational claims about Armenian companies in this folder are therefore **[H]**. They become facts only after the interviews in `14_CUSTOMER_VALIDATION_PLAN.md`. International response-time studies are mostly vendor-run or trade-press studies. We say so wherever we use them.

---

## 1. Market size and dynamics: Armenia

### 1.1 Verified facts

| # | Fact | Source |
|---|---|---|
| 1 | Construction output grew **24.5% in H1 2026**, to **AMD 282.2 bn** | [F] R5 |
| 2 | The Cadastre Committee registered **more than 74,458 real estate transactions in Yerevan in 2025**. Total transactions **fell in 2025**. The Committee attributed the fall mainly to the mortgage income-tax refund changes. | [F] R1 |
| 3 | The income-tax refund for mortgage interest applies **only to newly built housing**. It stopped for new Yerevan mortgages from **1 January 2025**, except for projects permitted before 1 January 2022. In Aragatsotn, Ararat, Armavir and Kotayk it ends from **1 January 2027**. Grant Thornton expects anticipatory buying in **H2 2026** because of this. | [F] R4 |
| 4 | Apartment prices **rose in every Yerevan district in Q2 2026**. They were up about **20% over 12 months**. Average prices per m² in August 2026: **Kentron AMD 993,000**, **Arabkir AMD 735,700**, **Shengavit AMD 505,000**. The Central Bank has warned of overheating risk. | [F] R2 |
| 5 | In Yerevan, **more than half of housing sales involve new-build apartments**, and **89% of those buyers bought directly from the developer**. The article gives no method, so treat this as a reported figure. | [F, weak] R3 |
| 6 | Armenia has a **Union of Builders** and an **Armenian Association of Developers (NGO)**. Both met the Yerevan Mayor in March 2026. Yerevan publishes developer projects on a **GIS investment platform** (gis.yerevan.am). | [F] R6 |
| 7 | Armenian real estate brokerage is **fragmented, with no MLS and no licensing in force**. A typical commission is **2% from the buyer + 2% from the seller**. A **draft law on realtor activity** would bring registration, qualification exams, written brokerage contracts and recording of deals in a central system. We could not confirm whether it has been adopted. | [F, single law-firm source] R11 |
| 8 | Average gross monthly salary: **AMD 303,140 in 2025**. H1 2026 is reported at **AMD 310,787**. | [F] R12 |
| 9 | Exchange rate late November 2026: **about AMD 360 per USD** (aggregator; verify on cba.am). **All USD figures in this folder use 360.** | [F, secondary] R13 |

### 1.2 What this means for RISEUP

- **Developers are where the money and the inquiries are.** New builds are more than half of Yerevan housing sales, and almost all of those are bought directly from the developer [F R3]. Every one of those inquiries goes through the developer's own sales office. Agencies sit mostly on the resale and rental market.
- **Demand has become more price-sensitive.** The refund that made new builds attractive is gone in Yerevan and ends in four nearby regions on 1 January 2027 [F R4]. Prices are at records [F R2]. Our reading **[E]**: in 2027 each lead will matter more, and wasted leads will hurt more. That is the moment to sell lead control.
- **Short-term urgency for regional developers [H].** Developers selling in Kotayk, Ararat, Armavir and Aragatsotn may see a rush of buyers before 1 January 2027. If true, they need lead handling *now*. Ask about this in every interview.
- **Timing risk.** Our 20-day window runs from 5 to 24 December 2026. It ends just before the New Year holiday period, when Armenian business slows sharply [E]. Decisions not made by about 23 December may slip to mid-January. The plan in `17_20_DAY_EXECUTION_PLAN.md` is built around this.

### 1.3 Market size estimate (bottom-up) [E]

| Item | Estimate | Basis |
|---|---|---|
| Residential developers actively selling in Yerevan and the four nearby regions | **80–200** | [GAP] There is no public count. The GIS platform, portals, the developers' association and Instagram ads can be used to count them. Founder 2 builds this list on Days 1–3. |
| Of which have ≥2 sales managers and run paid ads (our core segment) | **40–100** | [H] |
| Real estate agencies in Yerevan with ≥3 agents | **100–300** | [GAP] Spyur and portal agency lists. |
| Revenue potential, Year 1, Armenia only, at ~AMD 250k/month average | 15 customers ≈ **AMD 45M/yr (~$125k)** | [E] Illustrative only: it assumes 15 paying customers by month 12. |

The Armenian market alone supports a **small, profitable services-plus-software business**. It does not support a venture-scale SaaS. International scale (Georgia, the diaspora, Russian-speaking CIS developers, the Gulf) is a Phase 3 question. It must not slow down the MVP.

---

## 2. Segment A — Residential developers

> **Do not confuse segments.** A *developer* (կառուցապատող / застройщик) builds and sells its own units, has finite inventory per project, sells off-plan, and runs its own sales office. An *agency* (գործակալություն / агентство) brokers other people's property, mostly resale and rentals, and earns a commission.

| # | Topic | What we know or believe | Confidence |
|---|---|---|---|
| 1 | **Workflow** | Marketing runs ads → inquiries reach a sales office (2–10 managers) → call/chat → office or site visit → reservation (deposit) → preliminary contract → mortgage approval → main contract. Sales cycle: weeks to months. | [H] Typical CIS developer flow; confirm locally |
| 2 | **Lead channels** | Instagram and Facebook ads (DMs, comments, lead forms), phone calls from ads and billboards, WhatsApp, Telegram, website forms, portals (estate.am, myrealty.am, list.am, bnakaran.com), walk-ins, brokers bringing buyers. | [F] channels exist (R7, R8, R10); [H] the mix |
| 3 | **Inquiry handling** | Several channels are handled by different people. Instagram is often run by the SMM person or an agency, not by sales. Phone calls go to a shared number or a manager's mobile. | [H] **The most important thing to verify.** |
| 4 | **Assignment** | Probably informal: whoever answers, or the sales head forwards. "First come" on shared numbers. | [H] |
| 5 | **Tracking and follow-up** | Excel or Google Sheets, a notebook, the manager's phone, sometimes Bitrix24. Follow-ups depend on memory. | [H] Bitrix24 partners in Yerevan list real estate clients [F R14] |
| 6 | **Why buyers are lost** | Slow first reply, especially after hours and at weekends. No follow-up after the first call. An Instagram DM never passed to sales. A manager leaves with "his" clients. A lost price objection is never recorded. | [H] International evidence in §4 |
| 7 | **Marketing spend** | Meaningful Meta and Instagram budgets; some outdoor and TV. Amounts unknown. | [GAP] Ask: "What did you spend on ads last month?" |
| 8 | **Sales team problems** | No visibility of response times or follow-up discipline. The owner hears about sales, not about lost inquiries. Managers' personal WhatsApp holds the buyer history. | [H] |
| 9 | **Reporting needs** | Leads by source, by manager, by project; visits; reservations; sales; why lost; unit availability. | [H] |
| 10 | **Existing software** | Mix of: nothing (Sheets), Bitrix24 (with a local integrator), amoCRM/Kommo, a few Russian developer systems (Profitbase-like unit boards), and a custom site with a unit catalogue. | [H]; Bitrix24 presence [F R14] |
| 11 | **Most expensive inefficiency** | Paid inquiries that are never answered or followed up. Each sale is worth roughly AMD 30–60M at current prices [E from R2]. | [E] |
| 12 | **Willingness to pay** | High *ability* to pay. Willingness depends on trust and on proof in their own numbers. Decisions may involve the owner, sales head and marketing head. | [H] |

**Revenue per sale example [E]:** 65 m² × AMD 550,000/m² = **AMD 35.75M (~$99,300)**. At an assumed 20% margin [A], that is **AMD 7.15M (~$19,900) of margin per apartment**. One recovered sale per year pays for RISEUP many times over (see `07`).

## 3. Segment B — Real estate agencies

| # | Topic | What we know or believe | Confidence |
|---|---|---|---|
| 1 | **Workflow** | Get listings (owners) → publish on portals, Instagram and Telegram channels → inquiries → viewings → negotiation → deal → commission. Rentals are a large share of volume. | [H] |
| 2 | **Lead channels** | Portals (list.am is very strong), Instagram, Telegram channels and groups, WhatsApp, phone, referrals. | [F] portal strength R10; [H] the mix |
| 3 | **Inquiry handling** | Each agent handles their own listings' inquiries on a personal phone. | [H] |
| 4 | **Assignment** | Listing agent owns it. Shared inbound is rare. | [H] |
| 5 | **Tracking** | WhatsApp groups, Sheets, some Bitrix24. | [H]; Bitrix24 for agencies [F R14] |
| 6 | **Why buyers are lost** | Slow reply. Agent too busy. The property was already rented and the buyer is not offered alternatives. No match to new listings. | [H] International secret-shopper data in §4 |
| 7 | **Marketing spend** | Lower than developers. Mostly portal fees and boosted posts. | [H] |
| 8 | **Team problems** | Agents act as freelancers. Owners can't see the pipeline, and agents take clients with them when they leave. | [H] |
| 9 | **Reporting** | Listings, viewings, deals, commission per agent. | [H] |
| 10 | **Software** | Sheets, Bitrix24, portal back-offices. | [H] |
| 11 | **Most expensive inefficiency** | Unanswered inquiries; listings not matched to buyers. | [H] |
| 12 | **Willingness to pay** | **Lower.** Commission per resale deal ≈ AMD 0.75M (~$2k) at 3% of AMD 25M [E]. Agencies are small and price-sensitive (`docs/archive/riseup-os/PRODUCT_VALIDATION/LEAD_RECOVERY_OS_VALIDATION.md`). The draft realtor law, if adopted, may force more formal record-keeping [H, R11]. | [E]/[H] |

**Conclusion:** developers come first, agencies second. Agencies get a lighter, cheaper package later (see `08`).

## 4. International evidence on lead loss (directional only)

| Study | Finding | Quality |
|---|---|---|
| Oldroyd, McElheran & Elkington, *HBR* 2011 [R15] | Firms that tried to contact web leads within an hour were far more likely to qualify them than those that waited longer. Many firms never responded. | Peer-reviewed-adjacent (HBR), US B2B, 2011 |
| InsideSales.com / J. Oldroyd, 2007 [R16] | Contact odds drop ~100× between calling in 5 minutes and in 30 minutes; qualification odds drop ~21×. | **Vendor study.** It did not measure closed sales |
| DelPrete secret-shopper test, US, 2024 [R17] | **More than 1 in 3** online inquiries to agents got **no response at all**. The typical response came **8+ hours** later. | Trade-press, single researcher |
| Pied Piper, US, 2026 [R18] | Only **18%** of web-form inquiries to brokerage offices got an agent reply within 24 hours. | Commercial mystery-shopping firm |
| NAR Profile of Home Buyers and Sellers, 2026 [R19] | **77%** of repeat buyers and **67%** of first-time buyers interviewed **only one agent**. The first agent who engages usually wins. | Industry association survey; US |
| Homebuilder online sales benchmarks [R20] | Appointment-to-sale ~**20%** (2024). Overall lead-to-sale conversion is low (~0.4–5% depending on source). | Vendor / trade benchmarks |
| WordStream 2026 [R21] | Meta lead campaigns: real estate **CPL ≈ $13.74** (US-centric). No Armenian data. | Vendor benchmark |

**Use in sales conversations:** never as a promise. Say: *"International studies keep finding that a large share of property inquiries are answered late or not at all. We don't know your numbers. Let us measure them for one week."* That turns the claim into a measurement, which is our product.

## 5. Channel and tool landscape in Armenia

| Channel | Evidence | Implication |
|---|---|---|
| Instagram | ~1.64M users (May 2026, NapoleonCat; numbers inconsistent across pages) [R8]. 1.65M social media identities, ~56% of the population (DataReportal 2026) [R7] | Main paid channel for developers [H]. DMs are the hardest channel to integrate (see `13`). |
| Facebook / Messenger | 2.5–2.7M FB users reported, inconsistent [R8] | Lead Ads forms are the cleanest Meta integration. |
| Telegram | Most-used messenger in Armenia by older traffic data [R9]; leads website messenger embeds at 71.7% (wmtips) [R9] | **Internal alerts to sales managers via Telegram** fit local habits. Buyer-facing Telegram is possible. |
| WhatsApp | Widely used [H]; 33% of website embeds [R9] | Official API only. Personal WhatsApp cannot be integrated within the rules. |
| Portals | estate.am, myrealty.am, bnakaran.com, list.am [R10] | No public APIs found [GAP]. Capture by email-notification forwarding or manual quick-add. **Never scrape.** |
| Phone | Main channel for older buyers [H] | Missed-call capture needs a cloud PBX / call-tracking number (P1). |
| CRMs | Bitrix24 has several Yerevan partners with real estate clients [R14]; one partner markets a developer platform (Hatakagits.am) [R14] | We **coexist** with Bitrix24 rather than fight it (see `03`, `11`). |

## 6. Gaps and how to close them

| Gap | Why it matters | How to obtain | Owner / day |
|---|---|---|---|
| Number and list of active developers | Sizing the pipeline | gis.yerevan.am; portal "new building" sections; Instagram Ad Library search "բնակարան", "նորակառույց", "новостройка Ереван"; developers' association | Founder 2, Days 1–3 |
| Their real response times | Core pain proof | **Response Benchmark:** 1 inquiry per channel to ~30 developers, timed (method in `14` §6) | Founder 2, Days 1–4 |
| CRM in use | Positioning (replace vs sit alongside) | Interview Q; Bitrix24 widget visible on their site | Interviews |
| Ad spend, inquiries/month, sales/month | ROI per customer | Interview; ask for a Meta Ads Manager screenshot | Interviews |
| Average price, unit mix, margin | ROI | Price lists on their sites; interview | Founder 2 |
| Decision process | Sales cycle | Interview Q: "Who else needs to agree?" | Interviews |
| Status of the draft realtor law | Agency compliance angle | arlis.am; parliament.am | Founder 2, Week 2 |
| Armenian personal data law, current consolidated text | Compliance | arlis.am; local lawyer (1-hour consult) | Founder 1, before the first real data |

## 7. Source register (R-codes)

All accessed 2026-12-04. "(secondary)" marks aggregators or blogs. Check these against the primary source before using them in published sales material.

| ID | Source | URL | Date of source |
|---|---|---|---|
| R1 | Cadastre data via PanArmenian: 2025 transactions, decline attributed to the tax refund | https://panarmenian.net/m/eng/news/329885/ | 19 Jan 2026 |
| R1b | ARKA monthly transaction reports | https://arka.am/en/news/society/more-than-22-700-real-estate-transactions-completed-in-armenia-in-october/ | 2025 (year not shown on page) |
| R2 | JAM-News, "Property prices in Armenia rise again" | https://jam-news.net/property-prices-in-armenia-rise-again-new-wave-of-emigration-from-russia-and-other-factors/ | 2026 (Aug–Sep data) |
| R3 | JAM-News, "High demand for new housing in Armenia" (89% bought from developers) | https://jam-news.net/high-demand-for-new-housing-in-armenia-whats-driving-it-and-what-to-expect/ | 2025–2026; check date |
| R4 | Grant Thornton Armenia, "Armenia's Real Estate Market in 2025"; PDF 2026 | https://www.grantthornton.am/insights/articles/armenia-real-estate-market-2025/ ; https://www.grantthornton.am/globalassets/1.-member-firms/armenia/ra-real-estate-market_eng_2026.pdf | 2026 |
| R5 | ARKA, construction +24.5% H1 2026; Armenpress Builder's Day | https://arka.am/en/news/economy/armenia-s-construction-sector-reports-24-5-surge-in-the-first-half-of-2026/ ; https://armenpress.am/en/article/1257508 | Aug 2026 |
| R6 | Yerevan Municipality: Mayor with Union of Builders and Association of Developers; GIS platform | https://www.yerevan.am/en/news/k-aghak-apet-tigran-avinyane-karhowts-apatoghneri-het-k-nnarkel-e-erewani-zargats-man-k-aghak-ashina/ ; https://gis.yerevan.am/ | Mar 2026 |
| R7 | DataReportal, Digital 2026: Armenia | https://datareportal.com/reports/digital-2026-armenia | 2026 |
| R8 | NapoleonCat, social media users in Armenia (secondary; inconsistent figures) | https://stats.napoleoncat.com/social-media-users-in-armenia/2026/ | 2026 |
| R9 | ARKA (Telegram most popular, 2021); Caucasus Barometer 2021; wmtips website embeds | https://arka.am/en/news/technology/telegram_becomes_most_popular_messaging_app_in_armenia_ ; https://www.caucasusbarometer.org/en/cb2021am/MAPPTL ; https://www.wmtips.com/technologies/instant-messaging/country/am/ | 2021; 2026 |
| R10 | OnlineMarketplaces portal infographic; Ahrefs Armenia real estate sites (secondary) | https://www.onlinemarketplaces.com/articles/infographic-top-property-portals-of-the-middle-east-and-west-asia/ ; https://ahrefs.com/websites/armenia/real-estate | 2023; 2025 |
| R11 | armenian-lawyer.com: brokerage rules, commission norms, draft realtor law (single firm, secondary) | https://armenian-lawyer.com/immigration/new-rules-for-working-with-real-estate-agents-in-armenia-what-buyers-sellers-and-tenants-must-check-before-signing/ ; https://armenian-lawyer.com/immigration/required-clauses-in-armenias-new-real-estate-brokerage-agreement-a-practical-checklist-and-template/ | 2025–2026 |
| R12 | ARKA, average salary 2025; Armenpress H1 2026 | https://arka.am/en/news/economy/average-monthly-salary-in-armenia-increased-by-5-6-in-2025/ ; https://armenpress.am/en/article/1257503 | 2026 |
| R13 | Exchange rate (aggregator; verify at cba.am) | https://exchangerate.guru/amd/usd/ | 22 Nov 2026 |
| R14 | Bitrix24 partners in Yerevan: B2B Development (incl. Hatakagits.am), Mach Tech; iNFOEXPERT | https://www.bitrix24.ru/partners/partner/8724759/ ; https://us.kompass.com/en/c/b2b-development/am44957/ ; https://www.bitrix24.ru/partners/partner/13091994/ ; https://www.infoexpert.am/en/blog/view/597/ | 2025–2026 |
| R15 | Oldroyd, McElheran, Elkington, "The Short Life of Online Sales Leads", HBR 2011 | https://scholarsarchive.byu.edu/facpub/9711 | Mar 2011 |
| R16 | InsideSales.com / Oldroyd, Lead Response Management study (vendor) | https://www.mortech.com/hs-fs/hub/25649/file-13535879-pdf/docs/mit_study.pdf | 2007 |
| R17 | DelPrete secret-shopper study (Inman; HousingWire) | https://inman.com/2024/07/30/delprete-secret-shopper-sting-reveals-agents-lose-hosts-of-leads ; https://housingwire.com/articles/almost-half-of-listing-inquiries-dont-receive-a-response-from-an-agent-delprete | Jul 2024 |
| R18 | Pied Piper study via Real Estate News | https://www.realestatenews.com/2026/10/06/brokerages-drop-the-ball-on-most-consumer-phone-web-inquiries | Oct 2026 |
| R19 | NAR Profile of Home Buyers and Sellers (2026 edition via Real Estate News; NAR blog) | https://www.realestatenews.com/2026/11/11/share-of-buyers-sellers-using-agents-hits-record-high ; https://www.nar.realtor/blogs/economists-outlook/nar-profile-of-home-buyers-and-sellers-home-buyers-and-the-real-estate-agent | Nov 2026 |
| R20 | Homebuilder online sales benchmarks; ProBuilder; Follow Up Boss conversion blog (vendor) | https://doyouconvert.com/blog/the-q1-2024-online-sales-benchmarks ; https://www.probuilder.com/node/61980 ; https://www.followupboss.com/blog/real-estate-lead-conversion-rate | 2024–2026 |
| R21 | WordStream / LocaliQ Facebook Ads Benchmarks 2026 (vendor) | https://www.wordstream.com/blog/facebook-ads-benchmarks-2026 | 2026 |

Competitor and integration sources are listed in `03` §7 and `13` §6.

**Internal sources (this repository):**
- `docs/archive/riseup-os/04_MARKET_RESEARCH.md` and `22_SOURCES_AND_REFERENCES.md` (15 Nov 2026).
- `docs/archive/riseup-os/PRODUCT_VALIDATION/LEAD_RECOVERY_OS_VALIDATION.md` (22 Nov 2026). It recommended clinics over real estate for 30-day cash. We address that disagreement in `01` §4.
- `lead-desk-implementation-pack.zip` (29 Nov 2026). This is a full build specification for "RISEUP Lead Desk", the core of the recommended MVP.
