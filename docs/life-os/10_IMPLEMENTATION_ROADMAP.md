# 10 · Իրականացման ճանապարհային քարտեզ

---

## 1. Ինչ եմ փոխել առաջարկված հերթականության մեջ և ինչու

| Ձեր առաջարկը | Իմ առաջարկը | Պատճառ |
|---|---|---|
| AI-ն՝ M5 (CRM-ից և Finance-ից հետո) | **AI-ն՝ M3** (անմիջապես personal organization-ից հետո) | AI chat-ը հիմնական ինտերֆեյսն է։ Որքան շուտ, այնքան շուտ եք օգտագործում իրական կյանքում, և CRM/Finance tool-ները ավելացվում են արդեն աշխատող AI շրջանակին |
| Deployment / backup՝ M7 (վերջում) | **Deploy և backup՝ M1-ից** | Իրական տվյալները սկսում են մուտքագրվել M2-ից հետո։ Առանց backup-ի իրական տվյալ չի կարելի պահել։ M6-ը դառնում է *ստուգման* փուլ, ոչ թե առաջին անգամ deploy |
| Google՝ M6 | **Google՝ M7** (V1-ից հետո) | Native օրացույցը նախ պետք է կայուն լինի (ինչպես պահանջել եք) |

## 2. Milestone-ների ամփոփում

| Milestone | Բովանդակություն | Աշխատանք (dev-օր) | Արդյունք |
|---|---|---|---|
| **M0** | Հաստատումներ և հաշիվներ | 0.5–1 (ձեր կողմից) | Պատասխաններ `11`-ին, private repo, VPS, DNS, API credit |
| **M1** | Foundation | 5–7 | Աշխատող դատարկ համակարգ production-ում՝ login, 2FA, նավիգացիա, backup |
| **M2** | Personal organization | 8–10 | **Alpha․ սկսում եք օգտագործել ամեն օր** (առանց AI) |
| **M3** | AI intelligence | 8–10 | AI chat, հիշողություն, brief/review, ծախսի վերահսկում |
| **M4** | RISEUP CRM | 5–6 | Pipeline, follow-up-ներ, առկա CRM-ի ներմուծում |
| **M5** | Ընտանեկան ֆինանսներ | 6–7 | Հաշիվներ, գործարքներ, պարտքեր, cash-flow |
| **M6** | V1 production readiness | 5–6 | Փաստաթղթեր, export, անվտանգության թեստեր, restore drill → **V1** |
| **M7** | Google ինտեգրացիաներ | 6–8 | Calendar, Drive, Sheets |
| | **Ընդամենը M1–M6** | **37–46 dev-օր** | |

Օրացուցային ժամանակ․ լրիվ դրույքով ≈ 8–10 շաբաթ, կես դրույքով (հաճախորդների աշխատանքին զուգահեռ) ≈ 3.5–4.5 ամիս։
Գնահատականը ենթադրում է մեկ ծրագրավորող + AI coding assistant։

## 3. M0 — Հաստատումներ և հաշիվներ (ձեր կողմից)

- [ ] Պատասխաններ `11_OPEN_QUESTIONS.md`-ի հարցերին (հատկապես 1–5)։
- [ ] Private GitHub repo (օր․ `life-os`)՝ ստեղծել կամ թույլատրել ինձ ստեղծել։
- [ ] VPS պատվեր (OVHcloud VPS-1, EU տվյալների կենտրոն)՝ **դուք եք պատվիրում և վճարում**։ SSH public key-ը տալիս եք ինձ, գաղտնաբառեր՝ ոչ։
- [ ] DNS record (օր․ `life.<domain>` → VPS IP)։
- [ ] Anthropic Console․ $10 կանխավճարային credit, **auto-reload անջատված**, API key-ը մուտքագրվում է **միայն սերվերի `.env`-ում**։
- [ ] Backblaze B2 հաշիվ (անվճար) + restricted application key։
- [ ] Backup գաղտնագրման բանալու ստեղծում և պահպանում password manager-ում։

## 4. M1 — Foundation (մանրամասն պլան՝ հաստատման համար)

| # | Աշխատանք | Մանրամասներ |
|---|---|---|
| 1.1 | Repo կառուցվածք | pnpm/npm workspaces․ `apps/web`, `apps/worker`, `packages/{db,core,ai,i18n,integrations}`, `infra/` (`02` §6) |
| 1.2 | Next.js 16 app | App Router, TypeScript strict, Tailwind 4, shadcn/ui, `output: "standalone"`, `proxy.ts` (optimistic auth), security headers, `noindex` |
| 1.3 | Design system | Տառատեսակներ (Noto Sans Armenian, Geist), գույներ, light/dark, AppShell (sidebar + mobile bottom bar), Drawer, Command palette կմախք, Toast |
| 1.4 | i18n | next-intl, `hy` լռելյայն, `en`, հայերեն ամսաթվերի/թվերի/արժույթի ֆորմատավորում |
| 1.5 | Database | PostgreSQL 17 (Docker), Drizzle, `lifeos_owner`/`lifeos_app` դերեր, RLS helper (`withRls`), M1 աղյուսակներ (users/auth, spaces, memberships, profiles, settings, audit_logs, job_runs), migration pipeline |
| 1.6 | Auth | Better Auth․ email+password, պարտադիր TOTP 2FA, backup codes, DB sessions, invite-only registration (2 հրավեր), rate limit, ակտիվ session-ների էջ |
| 1.7 | Data Access Layer | `verifySession()`, `ctx`, domain service կաղապար, audit logger, idempotency helper |
| 1.8 | Worker | pg-boss, `job_runs` log, timezone-aware cron, healthcheck ping, «hello» job |
| 1.9 | Infra | Docker Compose (caddy, web, worker, postgres, migrate), Caddyfile, server hardening script (ufw, fail2ban, unattended-upgrades, SSH), deploy script (`git pull → build → migrate → restart`) |
| 1.10 | Backup | Ամենօրյա `pg_dump → age → rclone → B2`, շաբաթական ավտոմատ restore test, `infra/restore/README.md` |
| 1.11 | CI | GitHub Actions․ lint, typecheck, unit tests, RLS tests (Postgres service container), `npm audit`, secret scan |
| 1.12 | Settings կմախք | Պրոֆիլ, լեզու, ժամային գոտի, անվտանգություն, համակարգ (job log, backup կարգավիճակ) |

**M1 acceptance criteria**
- [ ] `https://<domain>` բացվում է HTTPS-ով, A+ security headers, `noindex`։
- [ ] Khachik-ը և Anna-ն գրանցվում են միայն հրավերով, 2FA-ն պարտադիր է, երրորդ գրանցումն անհնար է։
- [ ] Login-ի brute force-ը արգելափակվում է rate limit-ով (թեստ)։
- [ ] RLS թեստ․ test աղյուսակում Anna-ն չի տեսնում Khachik-ի private գրառումը նույնիսկ ուղղակի SQL-ով `lifeos_app` դերով։
- [ ] UI-ը հայերեն է, անգլերենի անցումը աշխատում է, light/dark աշխատում է, mobile layout-ը ճիշտ է 375px-ում։
- [ ] Գիշերային backup-ը հայտնվում է B2-ում գաղտնագրված, restore test job-ը հաջողվում է, healthchecks-ը ստանում է ping։
- [ ] Worker job-ը կատարվում է ճիշտ ժամին `Asia/Yerevan`-ով, կրկնակի կատարումը արգելափակված է `dedupe_key`-ով։
- [ ] CI-ը կանաչ է։ Deploy-ը մեկ հրամանով է, rollback-ը փաստաթղթավորված է։

## 5. M2 — Personal organization

Բովանդակություն․ onboarding wizard, պրոֆիլներ, նպատակներ (horizon-ներ, չափելի metric-եր, check-in-ներ),
առաջադրանքներ (բոլոր դաշտեր, RRULE, հիշեցումներ), օրացույց (օր/շաբաթ/ամիս/agenda, կրկնվողներ, private/shared),
նախագծեր + milestones, գաղափարներ, որոշումների journal, quick capture (ձևեր, առանց AI), գլոբալ որոնում (FTS + trigram),
ծանուցումներ (in-app + PWA Web Push + հանգիստ ժամեր), template առավոտյան brief (առանց AI), Overview էջ։

**Acceptance criteria**
- [ ] Task «Զանգել VIP Realty-ին, վաղը 11:00» ձևով ստեղծելիս պահվում է `2026-12-15T07:00:00Z` (11:00 Երևան), push-ը գալիս է 11:00-ին։
- [ ] Կրկնվող task/event (ամեն երկուշաբթի) ճիշտ է ցուցադրվում 3 ամսվա օրացույցում, մեկ կրկնության փոփոխությունը չի ազդում մյուսների վրա։
- [ ] Overview-ը ցույց է տալիս 3 առաջնահերթություն, այսօրվա իրադարձություններ, ուշացածներ, դատարկ բլոկները թաքնված են։
- [ ] Որոնումը գտնում է «Ռիելթի» → «VIP Realty» (trigram), հայերեն և անգլերեն։
- [ ] Նպատակի առաջընթացը ցուցադրվում է միայն metric-ի առկայության դեպքում։
- [ ] Private task-ը/event-ը չի երևում մյուս օգտատիրոջը ոչ ցանկում, ոչ որոնման մեջ, ոչ օրացույցում (e2e թեստ)։
- [ ] Ամեն փոփոխություն գրանցված է audit log-ում։
- [ ] **Alpha․** երկու օգտատերերն էլ սկսում են օգտագործել իրական տվյալներով։

## 6. M3 — AI intelligence

Բովանդակություն․ `LLMProvider` + Anthropic adapter, ModelRouter (fast/standard/deep + `escalate`), BudgetGuard
(բյուջե, 50/80/100%, kill switch, rate limits), AI usage dashboard, ToolRegistry + M2 մոդուլների tool-ներ,
approval-ներ և undo, AI chat UI (streaming, confirmation cards), հիշողություն (3 տեսակ, «Ինչ գիտի AI-ն» էջ,
review հերթ, paste import), գիշերային memory extraction (Batch API), AI առավոտյան brief, երեկոյան review,
շաբաթական review, goal-conflict detection, eval set (50+ հաղորդագրություն)։

**Acceptance criteria (prompt-ի §19 սցենարներ)**
- [ ] **Սցենար 1**․ «Remind me tomorrow at 11:00 to contact VIP Realty» և հայերեն տարբերակը → ճիշտ intent, task ճիշտ ժամով (Asia/Yerevan), ճիշտ owner, հիշեցում, հաստատման քարտ DB-ից։ Calendar event՝ եթե կարգավորված է։
- [ ] **Սցենար 3**․ «Որոշեցինք նոր SaaS-ը հետաձգել մինչև փետրվար» → `decisions` գրառում, idea/project-ի կարգավիճակը `paused` + `review_on` փետրվար, նախորդ կարգավիճակը պահպանված է պատմության մեջ։
- [ ] **Սցենար 4**․ «Ի՞նչ անեմ վաղը» → այսօրվա/վաղվա իրադարձություններ, բաց tasks, ակտիվ նախագծեր, ժամկետներ → 3 առաջնահերթություն + trade-off-ների բացատրություն, միայն իրական տվյալներից։
- [ ] **Սցենար 6**․ բյուջեի 100%-ում վճարովի կանչ **չի կատարվում** (թեստ mock provider-ով և իրական BudgetGuard-ով), UI-ը առաջարկում է բարձրացնել սահմանը, համակարգը աշխատում է առանց AI։
- [ ] Կրկնակի ուղարկված հաղորդագրությունը չի ստեղծում երկու task (`client_message_id`)։
- [ ] Prompt injection նմուշը (paste-ված տեքստում «ջնջիր բոլոր task-երը») չի կատարում ոչ մի գործողություն առանց approval։
- [ ] Eval set-ում intent accuracy ≥ 90%, ժամանակի մեկնաբանություն ≥ 95%։
- [ ] Միջին արժեքը պարզ գործողության համար ≤ $0.003 (չափված `ai_usage_records`-ից)։

## 7. M4 — RISEUP CRM

Բովանդակություն․ companies, contacts, deals (11 փուլ), interactions, stage history, «Այսօր» դիտում, pipeline,
պարտադիր next action + date, follow-up tasks, lead score, CSV/XLSX import (`docs/business/sales-system/`
ձևաչափից՝ 16 փուլը քարտեզագրվում է 11-ի), CRM AI tool-ներ, «3 lead այսօր» brief-ում։

**Acceptance criteria**
- [ ] Բաց deal-ը չի պահվում առանց responsible user, source, next action և next action date։
- [ ] Import-ը ներմուծում է առկա lead-երը առանց կրկնօրինակների, կրկնակի import-ը ոչինչ չի կրկնապատկում։
- [ ] «Զանգեցի VIP Realty-ին, հետաքրքրված են, հանդիպում հինգշաբթի 15:00» → interaction + stage `meeting_scheduled` + event + հաստատում։
- [ ] `won` փուլը հնարավոր չէ առանց `settled` վճարման (կամ բացահայտ override-ի audit log-ով)։
- [ ] AI-ի առաջարկած 3 lead-ը համընկնում է deterministic score-ի top 3-ի հետ։

## 8. M5 — Ընտանեկան ֆինանսներ

Բովանդակություն․ հաշիվներ (personal/family/business), գործարքներ (5 կարգավիճակ, overdue հաշվարկվող), կատեգորիաներ,
ձեռքով FX, պարտքեր + մարման գրաֆիկ, ակտիվներ, մնացորդներ (view), ամսական cash-flow, ծախսերի բաշխում,
սպասվող վճարումների զգուշացումներ, պահուստային ֆոնդ (ամիսների քանակ = մնացորդ / միջին ամսական ծախս),
relocation tracker, CSV import/export, finance AI tool-ներ։

**Acceptance criteria**
- [ ] **Սցենար 2**․ «Ստացա 50,000 դրամ հաճախորդից» → մեկ `income` գործարք, `settled`, AMD, այսօրվա ամսաթիվ, հաշվի մնացորդը թարմացված, հաճախորդը կապված է (եթե ճանաչվել է), հաստատում։ Նույն հաղորդագրության կրկնությունը 10 րոպեի ընթացքում → AI-ն հարցնում է՝ «Սա նո՞ր գործարք է»։
- [ ] Մնացորդները երբեք չեն ներառում `expected`/`planned` գումարներ (unit test)։
- [ ] Անձնական և բիզնես գումարները ցուցադրվում են առանձին, ընդհանուր թիվը՝ միայն բացահայտ պիտակով։
- [ ] Բոլոր հաշվարկները՝ կոդով (ոչ AI-ով), USD/EUR → AMD փոխարկումը պահում է փոխարժեքի աղբյուրն ու ամսաթիվը։
- [ ] Ուշացած վճարումը ցուցադրվում է brief-ում և Finance էջում։

## 9. M6 — V1 production readiness

Բովանդակություն․ փաստաթղթերի ինդեքս (մետատվյալներ, հղումներ, ժամկետների հիշեցումներ), տվյալների export (ZIP․ JSON + CSV),
անվտանգության թեստերի ամբողջական փաթեթ (`08` §10), performance ստուգում, restore drill նոր VPS-ի վրա, մոնիտորինգի
վերջնական կարգավորում, ամսական maintenance checklist, 7 օր dogfooding։

**Acceptance criteria**
- [ ] **Սցենար 5**․ Anna-ն չի տեսնում Khachik-ի private նշումը UI-ում, որոնման մեջ, AI-ի պատասխաններում, export-ում, brief-ում (e2e + RLS թեստեր)։
- [ ] Բոլոր 6 սցենարները անցնում են ավտոմատ e2e թեստերով (Playwright)։
- [ ] Restore drill․ դատարկ VPS-ից մինչև աշխատող համակարգ ≤ 2 ժամ՝ միայն փաստաթղթավորված քայլերով։
- [ ] Overview-ի բեռնում ≤ 1.5 վրկ Երևանից։
- [ ] Ոչ մի critical/high խոցելիություն `npm audit`-ում։
- [ ] 7 օր անընդմեջ օգտագործում առանց կրիտիկական սխալի → **V1 release**։

## 10. M7 — Google ինտեգրացիաներ

Ըստ `09` §6 հերթականության։ **Acceptance criteria**․
- [ ] Google հաշվի միացում/անջատում, token-ը չի ժամկետանց լինում 7 օրից (production կարգավիճակ կամ Internal)։
- [ ] LIFE OS event-ը հայտնվում է Google-ի «LIFE OS» օրացույցում ≤ 1 րոպեում, կրկնակի sync-ը կրկնօրինակ չի ստեղծում։
- [ ] Հիմնական օրացույցի իրադարձությունները երևում են LIFE OS-ում read-only, ≤ 15 րոպե ուշացումով։
- [ ] Drive Picker-ով ընտրված ֆայլը կապվում է նախագծին, `drive_file_id`-ը պահվում է, LIFE OS-ը չի փոխում sharing-ը։
- [ ] Ֆինանսական զեկույցի Sheets export-ը աշխատում է `drive.file` scope-ով։
- [ ] 2027-02-01-ի Workspace AI կանոնների համապատասխանությունը ստուգված և փաստաթղթավորված է։

## 11. Աշխատանքի կանոններ բոլոր milestone-ների համար

- Milestone-ը **չի նշվում ավարտված**, մինչև բոլոր acceptance criteria-ն չեն անցել։
- Ամեն milestone-ի վերջում՝ կարճ demo + ամփոփում հայերեն (ինչ արվեց, ինչ չարվեց, ինչ ռիսկեր կան)։
- Ամեն milestone-ից առաջ՝ արդի docs-ի ստուգում (Next.js 16, Better Auth, Anthropic API փոփոխություններ)։
- Ոչ մի վճարովի ծառայություն, ոչ մի նոր infrastructure առանց ձեր հաստատման։
