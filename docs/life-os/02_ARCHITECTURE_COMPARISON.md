# 02 · Ճարտարապետական տարբերակների համեմատություն

Ամսաթիվ․ 2026-12-14 · Գներն ու աղբյուրները՝ `03_COST_ANALYSIS.md`

---

## 1. Ինչ պետք է որոշել

Որտեղ և ինչպես աշխատի LIFE OS-ը այնպես, որ․
- ամսական ծախսը լինի ≈ $15 (առավելագույնը $25),
- ֆոնային աշխատանքները (առավոտյան brief, հիշեցումներ) աշխատեն **ճիշտ ժամին**, նույնիսկ երբ ոչ ոք կայքը բաց չունի,
- տվյալները լինեն **ձեր վերահսկողության տակ**, ամեն օր backup արվեն,
- պահպանումը (maintenance) չխլի ավելի քան **1 ժամ ամսական**։

## 2. Չորս տարբերակ

### Տարբերակ A — Մեկ VPS, Docker Compose (✅ առաջարկվող)

```
                    Internet (HTTPS)
                          │
                ┌─────────▼──────────┐
                │   Caddy (TLS auto) │   Let's Encrypt, HTTP/3
                └─────────┬──────────┘
          ┌───────────────┴────────────────┐
   ┌──────▼───────┐                 ┌──────▼───────┐
   │  web          │                 │  worker       │
   │  Next.js 16   │                 │  Node.js      │
   │  (standalone) │                 │  pg-boss jobs │
   └──────┬───────┘                 └──────┬───────┘
          └───────────────┬────────────────┘
                  ┌───────▼────────┐
                  │ PostgreSQL 17  │  (ներքին ցանց, դրսից հասանելի չէ)
                  └───────┬────────┘
                          │ nightly pg_dump → age encryption → rclone
                  ┌───────▼────────┐
                  │ Backblaze B2   │  offsite backup (10 GB անվճար)
                  └────────────────┘
   Արտաքին API-ներ․ Anthropic (AI) · Google (M7) · Web Push
```

- **Ինչ է**․ մեկ փոքր Linux սերվեր Եվրոպայում (2 vCPU / 4 GB RAM / 40 GB NVMe), որի վրա Docker Compose-ով
  աշխատում են 4 կոնտեյներ՝ `caddy`, `web`, `worker`, `postgres`։
- **Ծախս**․ ≈ $5–6.5/ամիս սերվեր + $0 backup (10 GB-ից ցածր) + $0 SSL + $0 դոմեն (subdomain)։
- **Ուժեղ կողմեր**․ ամենացածր ֆիքսված ծախս, բոլոր տվյալները մեկ տեղում, ճշգրիտ cron (րոպեի ճշտությամբ),
  ոչ մի «քնող» database, ոչ մի serverless timeout AI պատասխանների համար, ամբողջական վերահսկողություն։
- **Թույլ կողմեր**․ սերվերի պահպանումը ձեզ վրա է (OS թարմացումներ, մոնիտորինգ)։ Լուծում․ ավտոմատ
  security updates, պատրաստի scripts, ամսական 30 րոպեանոց checklist (`08`)։ Մեկ սերվերը մեկ խափանման կետ է․
  լուծում՝ ամենօրյա offsite backup և փաստաթղթավորված վերականգնում (< 1 ժամ նոր սերվերի վրա)։

### Տարբերակ B — Managed․ Vercel Pro + Supabase Pro

- **Ծախս**․ $20 (Vercel Pro) + $25 (Supabase Pro) = **$45/ամիս + AI**։ Բյուջեից 2–3 անգամ ավելի։
- **Ուժեղ**․ ոչ մի սերվեր պահպանել, Supabase-ը տալիս է Auth, RLS, daily backups (7 օր)։
- **Թույլ**․ գինը։ Serverless function-ների ժամանակի սահմանափակումներ երկար AI պատասխանների համար։
  Տվյալները բաժանված են երկու մատակարարի միջև։ Ավելի մեծ կախվածություն (vendor lock-in)։
- **Անվճար տարբերակով (Vercel Hobby + Supabase Free) չի աշխատում**․
  - Vercel Hobby-ի cron-ը **օրը մեկ անգամ** է և **±59 րոպե ճշտությամբ** → հիշեցումները անհնար են։
  - Vercel Hobby-ն նախատեսված է ոչ առևտրային օգտագործման համար, իսկ LIFE OS-ը պարունակում է RISEUP CRM։
  - Supabase Free-ը **կանգնեցնում է նախագիծը 7 օր ակտիվություն չլինելու դեպքում** և **backup չունի**։

### Տարբերակ C — Անվճար hybrid․ Vercel Hobby + Neon Free + GitHub Actions cron

- **Ծախս**․ $0 + AI։
- **Թույլ**․ Neon Free-ն «քնում է» 5 րոպե անգործությունից հետո (cold start), վերականգնման պատմությունը միայն 6 ժամ է։
  GitHub Actions-ի cron-ը ճշգրիտ չէ (կարող է ուշանալ) և public repo-ում աշխատանքային logs-ը կլինեն public։
  Երեք տարբեր մատակարար = երեք կետ, որտեղ կարող է կոտրվել։ Vercel Hobby-ի ToS խնդիրը մնում է։
- **Եզրակացություն**․ $5-ի խնայողությունը չարժե հուսալիության կորուստը։

### Տարբերակ D — Low-code․ n8n + Google Sheets / Notion + պատրաստի AI connector

- **Ծախս**․ $0–20 (կախված n8n hosting-ից)։
- **Թույլ**․ Sheets-ը database չէ (թույլտվություններ, տրանզակցիաներ, private/shared բաժանում չկա)։
  Private տվյալների պաշտպանությունը գրեթե անհնար է։ UX-ը բաժանված է 3–4 հավելվածի միջև, ինչը հակասում է
  «մեկ կենտրոնական համակարգ» սկզբունքին։ AI-ն չի կարող հուսալիորեն ստուգել, որ գործողությունը կատարվել է։
- **Եզրակացություն**․ մերժվում է որպես հիմք։ n8n-ը կարող է ապագայում օգտագործվել որպես *լրացում* (օր․ WhatsApp)։

## 3. Համեմատական աղյուսակ

| Չափանիշ | A. VPS | B. Vercel+Supabase Pro | C. Անվճար hybrid | D. Low-code |
|---|---|---|---|---|
| Ֆիքսված ծախս/ամիս | **≈ $5–6.5** | $45 | $0 | $0–20 |
| Ճշգրիտ scheduled jobs | ✅ րոպեի ճշտությամբ | ✅ (Pro) | ⚠️ ուշացումներով | ⚠️ |
| Backup | ✅ ամենօրյա, offsite, գաղտնագրված | ✅ 7 օր | ⚠️ 6 ժամ պատմություն | ❌ |
| Private/shared պաշտպանություն | ✅ Postgres RLS | ✅ Supabase RLS | ✅ | ❌ |
| Երկար AI պատասխաններ (streaming) | ✅ առանց սահմանափակման | ⚠️ function timeout | ⚠️ | ⚠️ |
| Պահպանման ծանրաբեռնվածություն | ⚠️ ~30 րոպե/ամիս | ✅ նվազագույն | ⚠️ 3 մատակարար | ⚠️ |
| Vendor lock-in | ✅ նվազագույն (ստանդարտ Docker + Postgres) | ⚠️ միջին | ⚠️ | ❌ բարձր |
| Ընդլայնելիություն | ✅ (մեծ սերվեր կամ առանձին DB) | ✅ | ⚠️ | ❌ |
| ToS ռիսկ | ✅ չկա | ✅ չկա | ❌ Vercel Hobby | ✅ |

## 4. Վերջնական առաջարկ — Տարբերակ A

**Ինչու**․ միակ տարբերակն է, որը միաժամանակ բավարարում է բյուջեին ($15 թիրախ) **և** հուսալիության պահանջներին
(ճշգրիտ հիշեցումներ, ամենօրյա backup, լիարժեք գաղտնիություն)։ Պահպանման ծանրաբեռնվածությունը նվազեցվում է
ավտոմատացմամբ։ Եթե ապագայում բյուջեն թույլ տա, անցումը managed տարբերակի (B) հեշտ է, որովհետև ամեն ինչ
ստանդարտ PostgreSQL + Node.js է։

**Ռիսկ, որ պետք է իմանալ**․ Hetzner-ը (ավանդաբար ամենաէժանը) 2026-ին երկու անգամ բարձրացրել է գները և
սահմանափակում է նոր սերվերների ստեղծումը։ Ուստի առաջարկվող մատակարարը **OVHcloud VPS-1**-ն է
(2 vCore / 4 GB / 40 GB NVMe, ≈ $4.5–5.4/ամիս)։ Այլընտրանքներ՝ `03_COST_ANALYSIS.md`։

## 5. Առաջարկվող տեխնոլոգիական stack (2026-12-14-ի տարբերակներով)

| Շերտ | Ընտրություն | Ինչու | Դիտարկված այլընտրանքներ |
|---|---|---|---|
| Framework | **Next.js 16** (App Router, Server Actions, Route Handlers), `output: "standalone"` | Արդեն օգտագործվում է repo-ում, ծանոթ է, մեկ կոդ frontend + backend | Remix, SvelteKit (նոր stack սովորելու ծախս) |
| Լեզու | **TypeScript 5** (strict) | Տիպային անվտանգություն DB-ից UI | — |
| UI | **Tailwind CSS 4 + shadcn/ui** (Radix primitives) | Accessible, պատճենվող կոմպոնենտներ (ոչ dependency), dark/light | MUI (ծանր), Mantine |
| Database | **PostgreSQL 17** | Մեկ DB ամեն ինչի համար՝ տվյալներ, որոնում (FTS + `pg_trgm`), job queue, RLS | SQLite (թույլ է concurrent jobs-ի և RLS-ի համար), MongoDB |
| ORM / migrations | **Drizzle ORM 0.45** + `drizzle-kit` | SQL-ին մոտ, թեթև, RLS policy-ներ սխեմայում, SQL migrations git-ում | Prisma (ծանր runtime, RLS-ը ավելի դժվար) |
| Validation | **Zod 4** | Նույն սխեման form-երի, Server Actions-ի և AI tool input-ների համար | Valibot |
| Auth | **Better Auth 1.7** (email + password, TOTP 2FA, DB sessions, Drizzle adapter) | Self-hosted, անվճար, 2FA-ն ներառված, աշխատում է Next.js 16 `proxy.ts`-ի հետ | Auth.js (v5-ը դեռ beta, Next.js 16 middleware խնդիրներ), Supabase Auth (պահանջում է Supabase), Clerk (վճարովի, տվյալներ դրսում) |
| Background jobs | **pg-boss 12** (Postgres-based queue + cron, timezone, retries, singleton) | Redis պետք չէ, կրկնակի կատարումից պաշտպանություն, execution log | node-cron (չունի retries/dedupe), BullMQ (Redis է պետք) |
| Ժամանակ / recurrence | `@date-fns/tz`, `rrule` (RFC 5545) | Timezone-aware, Google Calendar-ի հետ համատեղելի RRULE | Luxon, Temporal (երբ լինի stable Node-ում) |
| i18n | **next-intl 4** | hy (default) / en / ru, server components-ի աջակցություն | — |
| AI | **`@anthropic-ai/sdk`** սեփական `LLMProvider` interface-ի հետևում | Provider-independent, ամբողջական վերահսկողություն cost-ի և approval-ի վրա | Vercel AI SDK (լրացուցիչ abstraction), Managed Agents (տե՛ս `06`) |
| Ծանուցումներ | **PWA + Web Push** (VAPID) + in-app | Անվճար, առանց երրորդ կողմի | Telegram bot (կամընտիր, հարց 6), email (Resend) |
| Reverse proxy | **Caddy 2** | Ավտոմատ HTTPS, պարզ config | Nginx + certbot |
| Backup | `pg_dump` → `age` → `rclone` → **Backblaze B2** | Գաղտնագրված, offsite, անվճար 10 GB-ի սահմաններում | Provider snapshots (նույն տվյալների կենտրոնում են) |
| Monitoring | healthchecks.io (free) job ping-եր + uptime check | Ոչ մի անձնական տվյալ դուրս չի գնում, միայն «կենդանի եմ» ping | Self-hosted Uptime Kuma, Sentry |

## 6. Կոդի կառուցվածքը (modular monolith)

```
life-os/
├─ apps/
│  ├─ web/                 Next.js 16 — UI, Server Actions, Route Handlers
│  └─ worker/              pg-boss worker — scheduled + background jobs
├─ packages/
│  ├─ db/                  Drizzle schema, migrations, RLS policies, seed
│  ├─ core/                Domain services (ոչ մի UI, ոչ մի AI)
│  │   ├─ tasks/  calendar/  projects/  crm/  finance/  goals/
│  │   ├─ ideas/  documents/  memory/  notifications/  reports/
│  │   └─ auth/   permissions/  audit/  idempotency/
│  ├─ ai/                  LLMProvider, ModelRouter, ContextBuilder,
│  │                       ToolRegistry, ToolExecutor, ApprovalManager, UsageMeter
│  ├─ integrations/        google/ (M7), push/, telegram/ (կամընտիր)
│  └─ i18n/                hy.json, en.json
├─ infra/                  docker-compose.yml, Caddyfile, backup/, restore/
└─ docs/
```

Կանոններ․
1. **Domain service-ները միակ տեղն են, որտեղ գրվում են տվյալներ։** UI-ը, AI-ը և worker-ը կանչում են նույն
   service-ները → նույն validation, նույն թույլտվություններ, նույն audit log։
2. **AI-ն երբեք ուղղակի SQL չի գրում։** Միայն գրանցված tool-ների միջոցով (`06`)։
3. **Ամեն module-ը ունի `index.ts` public API։** Module-ները չեն ներմուծում միմյանց ներքին ֆայլերը։
4. **Next.js 16 auth կանոն**․ `proxy.ts`-ը միայն optimistic redirect է անում (առանց session-ի → login)։
   Իրական authorization-ը կատարվում է **Data Access Layer**-ում (Next.js 16-ի պաշտոնական առաջարկը) +
   PostgreSQL RLS-ում (`08`)։

## 7. Ապագա ընդլայնում առանց վերաշարադրման

| Ապագա կարիք | Ինչպես է աջակցվում |
|---|---|
| Ավելի շատ օգտատեր / ընտանիքի անդամ | `family_memberships` աղյուսակը արդեն կա |
| Sub-agent-ներ | `ToolRegistry`-ում tool-ների խմբեր + `agent_profiles` կոնֆիգուրացիա (`06`) |
| Telegram / WhatsApp | Նոր `integrations/*` adapter, որը կանչում է նույն AI orchestrator-ը |
| Semantic search | `pgvector` extension նույն PostgreSQL-ում, առանց նոր DB-ի |
| Mobile app | Server Actions-ի կողքին՝ Route Handlers-ով REST/JSON API (արդեն պետք է PWA-ի համար) |
| Ավելի մեծ ծանրաբեռնվածություն | Ավելի մեծ VPS կամ PostgreSQL-ը տեղափոխել managed ծառայության |
