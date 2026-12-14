# LIFE OS — Khachik & Anna · Discovery փաթեթ

> Կարգավիճակ․ **Discovery / նախագծման փուլ։** Կոդ դեռ չի գրվել։ Իրականացումը սկսվում է միայն
> Khachik-ի կողմից ճարտարապետության և Milestone 1-ի պլանի հաստատումից հետո։
> Ուսումնասիրության ամսաթիվ․ **2026-12-14**։

## Գաղտնիության նշում

Այս ռեպոզիտորիան (`hai-ai`) **public** է GitHub-ում։ Ուստի այս փաստաթղթերում միտումնավոր **չկան**
անձնական զգայուն տվյալներ (միգրացիոն փաստաթղթեր, պարտքերի չափեր, բժշկական կամ ֆինանսական մանրամասներ)։
Դրանք պետք է մուտքագրվեն միայն LIFE OS-ի ներսում՝ գործարկվելուց հետո։ Տե՛ս `11_OPEN_QUESTIONS.md`, հարց 1։

## Փաստաթղթեր

| # | Ֆայլ | Ինչի մասին է |
|---|---|---|
| 01 | [01_PRODUCT_DISCOVERY.md](01_PRODUCT_DISCOVERY.md) | Տեսլական, օգտատերեր, պահանջներ, հիմնական workflow-ներ |
| 02 | [02_ARCHITECTURE_COMPARISON.md](02_ARCHITECTURE_COMPARISON.md) | 4 ճարտարապետություն, համեմատություն, **մեկ առաջարկ** |
| 03 | [03_COST_ANALYSIS.md](03_COST_ANALYSIS.md) | Արդի գներ (աղբյուրներով), 3 սցենար, AI ծախսի հաշվարկ |
| 04 | [04_MVP_SCOPE.md](04_MVP_SCOPE.md) | Ինչ է մտնում V1-ի մեջ, ինչ է սպասում |
| 05 | [05_DATABASE_DESIGN.md](05_DATABASE_DESIGN.md) | Entity-ներ, սեփականություն, ER դիագրամ, migration պլան |
| 06 | [06_AI_AGENT_DESIGN.md](06_AI_AGENT_DESIGN.md) | Հիշողություն, orchestrator, մոդելների ընտրություն, tools, թույլտվություններ |
| 07 | [07_UX_DESIGN.md](07_UX_DESIGN.md) | Նավիգացիա, էջեր, wireframe նկարագրություններ |
| 08 | [08_SECURITY_AND_PRIVACY.md](08_SECURITY_AND_PRIVACY.md) | Threat model, auth, թույլտվություններ, backup |
| 09 | [09_INTEGRATION_PLAN.md](09_INTEGRATION_PLAN.md) | Google Calendar / Drive / Sheets, 2027-ի փոփոխություններ |
| 10 | [10_IMPLEMENTATION_ROADMAP.md](10_IMPLEMENTATION_ROADMAP.md) | Milestone-ներ, acceptance criteria, ժամկետներ |
| 11 | [11_OPEN_QUESTIONS.md](11_OPEN_QUESTIONS.md) | Միայն այն որոշումները, որոնք պահանջում են ձեր պատասխանը |

## Առաջարկը մեկ նախադասությամբ

**Մեկ էժան եվրոպական VPS (Docker Compose)՝ Next.js 16 + PostgreSQL + փոքր background worker,
Anthropic API-ով՝ provider-independent շերտի հետևում, որտեղ սովորական գործողությունները կատարում է
էժան Claude Haiku 5.5-ը, իսկ բարդ վերլուծությունը՝ Sonnet 5.5 / Opus 5.5-ը․ ընդհանուր ծախսը ≈ $10–16/ամիս,
կոշտ AI բյուջեով, որը չի կարող գերազանցվել։**
