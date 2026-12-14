# 03 · Ծախսերի վերլուծություն

Ուսումնասիրության ամսաթիվ․ **2026-12-14** · Բոլոր գները՝ USD, եթե այլ բան նշված չէ, **առանց ԱԱՀ-ի**
(վերջնական հարկը կախված է վճարման երկրից․ ստուգել checkout-ի ժամանակ)։
Կարևոր․ սրանք թիրախներ և գնահատականներ են, **ոչ թե թույլտվություն որևէ վճարովի ծառայություն ակտիվացնելու**։

---

## 1. Արդի գներ (պաշտոնական աղբյուրներից)

### 1.1 Anthropic Claude API ([pricing](https://platform.claude.com/docs/en/about-claude/pricing), 2026-12-14)

| Մոդել | Input / 1M tokens | Cache read / 1M | Output / 1M | Batch (−50%) input / output | LIFE OS-ում դերը |
|---|---|---|---|---|---|
| **Claude Haiku 5.5** (prompt ≤ 100K) | $0.10 | $0.01 | $0.50 | $0.05 / $0.25 | **Լռելյայն**՝ intent, CRUD գործողություններ, հիշողության extraction, կարճ ամփոփումներ |
| Claude Haiku 5.5 (prompt > 100K) | $0.50 | $0.05 | $2.50 | — | Չօգտագործել․ context-ը պահել < 100K |
| **Claude Sonnet 5.5** | $2.00 | $0.10 | $10.00 | $1 / $5 | Վերլուծություն, առավոտյան brief, շաբաթական review, փաստաթղթի ամփոփում |
| **Claude Opus 5.5** | $4.00 | $0.20 | $20.00 | $2 / $10 | Միայն ռազմավարական հարցեր (օգտատիրոջ պահանջով կամ հաստատմամբ) |

Այլ փաստեր․
- Cache write․ 1.25× (5 րոպե) կամ 2× (1 ժամ) input գնից։ Cache-ը շահավետ է արդեն 1-ին կրկնությունից։
- Batch API-ն տալիս է 50% զեղչ ոչ շտապ աշխատանքների համար (գիշերային memory consolidation)։
- Web search tool՝ $10 / 1000 որոնում (V1-ում **անջատված**)։
- API-ն **անվճար tier չունի**․ նվազագույն կանխավճարը **$5** է։ Claude Max/Ultra/Team բաժանորդագրությունները
  ներառում են ամսական API credit-ներ (եթե ունեք՝ AI ծախսը կարող է լինել ≈ $0, տե՛ս հարց 4)։
- Claude 4.7+ մոդելների tokenizer-ը ≈ 30% ավելի token է արտադրում։ Հայերեն տեքստի համար ենթադրում ենք
  **≈ 2× ավելի token**, քան նույն անգլերեն տեքստի համար (կստուգվի իրական տվյալներով առաջին 2 շաբաթում)։

### 1.2 VPS hosting

| Մատակարար / plan | vCPU / RAM / Disk | Գին/ամիս | Backup | Հասանելիություն | Աղբյուր |
|---|---|---|---|---|---|
| **OVHcloud VPS-1 (VPS 2027 range)** | 2 vCore / 4 GB / 40 GB NVMe, անսահմանափակ traffic | **$4.54** (12-ամսյա պայմանագիր, կանխավճար) · ≈ $5.35 առանց պայմանագրի (երրորդ կողմի տվյալ, ստուգել) | Շաբաթական backup ներառված | Հասանելի | [ovhcloud.com/en/vps](https://www.ovhcloud.com/en/vps/), [blog](https://blog.ovhcloud.com/vps-2027/) |
| Hetzner CX23 (cost-optimized) | 2 vCPU / 4 GB / 40 GB | €5.99 | +20% ամենօրյա backup | ❌ «currently unavailable» | [hetzner.com/cloud/cost-optimized](https://www.hetzner.com/cloud/cost-optimized/) |
| Hetzner CPX02 (regular) | 1 vCPU / 1 GB / 20 GB | €5.49–6.49 | ≈ €1.10 | ❌ սահմանափակ նոր հաճախորդների համար | [hetzner.com/cloud/regular-performance](https://www.hetzner.com/cloud/regular-performance/) |
| DigitalOcean Basic | 1 vCPU / 2 GB / 50 GB | $12 | +20% (շաբաթական) / +30% (ամենօրյա) | Հասանելի | [digitalocean.com/pricing/droplets](https://www.digitalocean.com/pricing/droplets) |
| DigitalOcean Basic | 2 vCPU / 4 GB / 80 GB | $24 | +20% / +30% | Հասանելի | նույնը |

Hetzner-ի մասին․ 2026-ին գները բարձրացվել են երկու անգամ (ապրիլի 1 և հունիսի 15), և 2026-ի հունիսից
Hetzner-ը սահմանափակում է նոր cloud սերվերների ստեղծումը ([Hetzner price adjustment](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/),
[Tom's Hardware](https://www.tomshardware.com/tech-industry/hetzner-to-raise-prices-by-up-to-37-percent-from-april-1),
[Northflank](https://northflank.com/blog/hetzner-cloud-server-price-increases))։ Ուստի առաջարկում եմ OVHcloud։

LIFE OS-ի ռեսուրսային պահանջը․ Next.js (~300 MB RAM) + worker (~150 MB) + PostgreSQL (~300 MB) + Caddy (~30 MB)
≈ **1 GB RAM**։ 4 GB-ը տալիս է 3–4× պաշար, 40 GB disk-ը՝ տարիների համար բավական (տվյալները՝ < 1 GB)։

### 1.3 Managed ծառայություններ

| Ծառայություն | Անվճար plan | Վճարովի plan | Կարևոր սահմանափակումներ | Աղբյուր |
|---|---|---|---|---|
| Vercel | Hobby $0 | Pro $20/ամիս | Hobby cron՝ **օրը 1 անգամ, ±59 րոպե**, ոչ առևտրային օգտագործում | [vercel.com/pricing](https://vercel.com/pricing), [cron limits](https://vercel.com/docs/cron-jobs/usage-and-pricing) |
| Supabase | Free $0 | Pro $25/ամիս | Free․ 500 MB DB, **կանգնում է 7 օր անգործությունից հետո, backup չկա**։ Pro․ 7 օր daily backup, PITR՝ +$100 | [supabase.com/pricing](https://supabase.com/pricing) |
| Neon | Free $0 | Launch (pay-as-you-go) | Free․ scale-to-zero 5 րոպեից, 6 ժամ պատմություն, restore չկա | [neon.com/pricing](https://neon.com/pricing) |

### 1.4 Այլ ծառայություններ

| Ծառայություն | Գին | LIFE OS-ի համար | Աղբյուր |
|---|---|---|---|
| Backblaze B2 (offsite backup) | Առաջին **10 GB անվճար**, հետո $6.95/TB/ամիս | Գաղտնագրված backup-ներ՝ ≈ $0 | [backblaze.com/cloud-storage/pricing](https://www.backblaze.com/cloud-storage/pricing) |
| Google Calendar / Drive API | Standard tier՝ **$0**։ 2027-04-01-ից Scaled tier-ը վճարովի է ամենօրյա անվճար սահմանից հետո (Calendar․ 1,000,000 հարցում/օր) | 2 օգտատեր = հազարավոր անգամ ցածր սահմանից․ **$0** | [Calendar quotas](https://developers.google.com/workspace/calendar/api/guides/quotas), [Workspace Updates](https://workspaceupdates.googleblog.com/2026/11/mcp-servers-cli-standardized-usage-tiers-now-available.html) |
| SSL | Let's Encrypt՝ $0 | Caddy-ն ավտոմատ | — |
| Դոմեն | `riseup-group.com`-ն արդեն կա (≈ $23/տարի՝ founder-ի տվյալներով) | Subdomain՝ $0, կամ առանձին դոմեն ≈ $10–15/տարի (հարց 2) | — |
| Web Push | $0 (բրաուզերի ստանդարտ) | Ծանուցումներ | — |
| healthchecks.io | Free plan (ստուգել սահմանները) | Job/backup մոնիտորինգ | — |

## 2. AI ծախսի մոդել

### 2.1 Մեկ գործողության արժեք (ենթադրություններով)

| Գործողություն | Մոդել | Ենթադրություն (tokens) | Հաշվարկ | ≈ Արժեք |
|---|---|---|---|---|
| Պարզ chat գործողություն («Ստացա 50,000 դրամ») | Haiku 5.5 | 2 կանչ × (5K cached + 3K նոր input + 0.8K output) | 2 × (5K×$0.01 + 3K×$0.10 + 0.8K×$0.50)/1M | **$0.0015–0.002** |
| Վերլուծական պատասխան | Sonnet 5.5 | 2 կանչ × (5K cached + 5K input + 1.2K output) | 2 × (5K×$0.10 + 5K×$2 + 1.2K×$10)/1M | **≈ $0.045** |
| Ռազմավարական վերլուծություն | Opus 5.5 | 3 կանչ × (5K cached + 12K input + 2.5K output) | 3 × (5K×$0.20 + 12K×$4 + 2.5K×$20)/1M | **≈ $0.30** |
| Առավոտյան brief (1 օգտատեր) | Sonnet 5.5 | 6K input (deterministic տվյալներ) + 0.8K output | (6K×$2 + 0.8K×$10)/1M | **≈ $0.02** |
| Երեկոյան review | Haiku 5.5 | 3 կարճ կանչ | — | **≈ $0.003** |
| Շաբաթական review (1 օգտատեր) | Sonnet 5.5 | 15K input + 2K output | — | **≈ $0.05** |
| Memory extraction (մեկ զրույցից) | Haiku 5.5 (Batch) | 3K input + 0.5K output, −50% | — | **≈ $0.0005** |
| Փաստաթղթի ամփոփում | Sonnet 5.5 | 10K input + 1K output | — | **≈ $0.03** |

### 2.2 Ամսական AI ծախս՝ երեք օգտագործման մակարդակով (2 օգտատեր միասին)

| Տող | Թեթև | Նորմալ | Ծանր |
|---|---|---|---|
| Chat գործողություններ/օր (ընդհանուր) | 8 | 25 | 60 |
| Haiku / Sonnet բաժանում | 90% / 10% | 85% / 15% | 75% / 25% |
| Haiku chat | $0.43 | $1.28 | $2.70 |
| Sonnet chat | $1.08 | $5.04 | $20.25 |
| Opus (ամսական կանչեր) | 1 → $0.30 | 4 → $1.20 | 15 → $4.50 |
| Առավոտյան brief-եր (2 × 30) | $1.20 | $1.20 | $1.20 |
| Երեկոյան review-ներ | $0.18 | $0.18 | $0.18 |
| Շաբաթական review-ներ (2 × 4.3) | $0.45 | $0.45 | $0.45 |
| Memory extraction | $0.12 | $0.38 | $0.90 |
| Փաստաթղթերի ամփոփում | 5 → $0.15 | 20 → $0.60 | 100 → $3.00 |
| **Ընդամենը AI** | **≈ $4** | **≈ $10** | **≈ $33** |

Անորոշություն․ ±50% (հատկապես հայերենի token-ների պատճառով)։ Իրական թվերը կչափվեն `ai_usage_records`
աղյուսակով առաջին 2 շաբաթում, և մոդելների բաշխումը կճշգրտվի։ «Ծանր» սցենարում **բյուջեի սահմանը կանգնեցնում է**
վճարովի կանչերը (տե՛ս §4)՝ ծախսը երբեք չի գերազանցում հաստատված սահմանը։

## 3. Երեք ծախսային սցենար

### Սցենար 1 — Նվազագույն ողջամիտ ծախս

| Տող | Մեկանգամյա | Ամսական |
|---|---|---|
| OVHcloud VPS-1, 12-ամսյա պայմանագիր | ≈ $54.50 (կանխավճար) | ≈ $4.54 համարժեք |
| Backup (B2, ≤ 10 GB) | $0 | $0 |
| Դոմեն (riseup-group.com subdomain), SSL, monitoring | $0 | $0 |
| AI․ Haiku լռելյայն, Sonnet/Opus միայն ձեռքով ընտրությամբ, կոշտ սահման | $5 (նվազագույն credit) | ≤ $5 |
| **Ընդամենը** | **≈ $60** | **≈ $5–9.5** |

Թերություն․ կանխավճար 12 ամսվա համար, AI-ի որակը սահմանափակ է լռելյայն վերլուծություններում։

### Սցենար 2 — Գնի և հուսալիության լավագույն հավասարակշռություն (✅ առաջարկվող)

| Տող | Մեկանգամյա | Ամսական |
|---|---|---|
| OVHcloud VPS-1, ամսական (առաջին ամիսը փորձելու համար, հետո՝ 12 ամիս, եթե ամեն ինչ լավ է) | $0 | ≈ $5.35 (→ $4.54) |
| Backup (B2 + OVH շաբաթական backup) | $0 | $0 |
| Դոմեն, SSL, monitoring, Web Push | $0 | $0 |
| AI․ ավտոմատ մոդելային routing, **ամսական սահման $10** | $10 (սկզբնական credit, auto-reload **անջատված**) | ≈ $4–10 |
| **Ընդամենը** | **≈ $10** | **≈ $10–15.5** |

Սա համապատասխանում է **$15 թիրախին** նորմալ օգտագործման դեպքում և մնում է **$25 սահմանից շատ ցածր**
նույնիսկ եթե AI բյուջեն բարձրացվի մինչև $15։

### Սցենար 3 — Managed (հարմար, բայց թանկ)

| Տող | Ամսական |
|---|---|
| Vercel Pro | $20 |
| Supabase Pro (DB + Auth + 7 օր backup) | $25 |
| AI (նույն routing-ով) | ≈ $10 |
| **Ընդամենը** | **≈ $55** |

Կիսա-managed այլընտրանք․ DigitalOcean 2 GB droplet ($12) + ամենօրյա backup (+30% = $3.60) + AI $10 ≈ **$26**։

### Ամփոփ համեմատություն

| | Սցենար 1 | **Սցենար 2** | Սցենար 3 |
|---|---|---|---|
| Մեկանգամյա | ≈ $60 | **≈ $10** | $0–10 |
| Ֆիքսված/ամիս | ≈ $4.5 | **≈ $5.4** | $45 |
| AI/ամիս (նորմալ) | ≤ $5 (սահմանափակված) | **≈ $10** | ≈ $10 |
| Ընդամենը/ամիս | ≈ $9.5 | **≈ $15.4** | ≈ $55 |
| Տարեկան | ≈ $115 | **≈ $185** | ≈ $660 |

## 4. Ծախսի վերահսկման մեխանիզմներ (պարտադիր V1-ում)

1. **Կանխավճարային API credit, auto-reload անջատված** → Anthropic-ի կողմից ֆիզիկական սահման․ հաշիվը
   չի կարող գերազանցել լիցքավորված գումարը։
2. **Ծրագրային ամսական բյուջե** (`settings.ai_monthly_budget_usd`, լռելյայն $10)․
   - ամեն կանչից **առաջ**՝ հաշվարկվում է առավելագույն հնարավոր արժեքը (`input tokens + max_tokens × output գին`)
     և ստուգվում, որ `ծախսված + ամրագրված + այս կանչը ≤ բյուջե`,
   - կանչից **հետո**՝ իրական `usage`-ը գրանցվում է `ai_usage_records`-ում։
3. **Զգուշացումներ 50%, 80%, 100%-ում** (in-app + push)։
4. **100%-ում**․ վճարովի կանչերը կանգնում են։ Համակարգը շարունակում է աշխատել **առանց AI**-ի
   (ձևեր, quick capture, deterministic brief)։ Շարունակելու համար՝ օգտատիրոջ բացահայտ հաստատում (նոր սահման)։
5. **Emergency kill switch**․ `AI_ENABLED=false` env + UI կոճակ Settings-ում․ անմիջապես անջատում է բոլոր AI կանչերը։
6. **Rate limits**․ յուրաքանչյուր օգտատիրոջ համար ≤ 30 AI հարցում/ժամ, Opus՝ ≤ 5/օր (կարգավորելի)։
7. **Usage dashboard** (Settings → AI usage)․ ծախսը ըստ օրվա, մոդելի, օգտատիրոջ, գործողության տեսակի։
8. **Prompt caching**՝ կայուն system prompt + tool definitions (≈ 5K tokens) cache-ից են կարդացվում 90–95% զեղչով։
9. **Context discipline**․ երբեք չենք ուղարկում ամբողջ պատմությունը, միայն ընտրված հիշողություն (`06`)։

## 5. Ինչ **չի** ներառվում և չի ակտիվացվի առանց հաստատման

- Google Cloud billing account (Standard tier-ը անվճար է և billing չի պահանջում)։
- Web search AI tool ($10/1000 որոնում)։
- Ցանկացած SaaS (Sentry paid, n8n Cloud, Clerk, Supabase Pro, Vercel Pro)։
- OVH Premium backup, լրացուցիչ IP, load balancer։
