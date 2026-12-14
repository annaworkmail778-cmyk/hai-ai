# 08 · Անվտանգություն և գաղտնիություն

---

## 1. Ինչ ենք պաշտպանում

| Ակտիվ | Զգայունություն | Օրինակ |
|---|---|---|
| Անձնական private գրառումներ | Բարձր | Նշումներ, անձնական նպատակներ, private հիշողություն |
| Ֆինանսական տվյալներ | Բարձր | Մնացորդներ, պարտքեր, եկամուտներ |
| Իրավական / միգրացիոն / բժշկական փաստաթղթերի մետատվյալներ | Շատ բարձր | Անձնագրի ժամկետ, կացության փաստաթղթեր |
| Հաճախորդների տվյալներ (CRM) | Միջին–բարձր | Կոնտակտներ, գործարքներ (երրորդ անձանց տվյալներ) |
| Գաղտնի բանալիներ | Կրիտիկական | `ANTHROPIC_API_KEY`, DB գաղտնաբառեր, Google OAuth token-ներ, backup գաղտնագրման բանալի |
| Հասանելիություն | Բարձր | Եթե սերվերն ընկնի, հիշեցումները չեն աշխատի |

## 2. Threat model

| # | Սպառնալիք | Հավանականություն | Պաշտպանություն |
|---|---|---|---|
| T1 | Գաղտնաբառի գողություն / brute force | Միջին | Ուժեղ գաղտնաբառ (≥ 12 նիշ, breached-password ստուգում), **պարտադիր TOTP 2FA**, rate limit login-ի վրա, lockout, email ծանուցում նոր սարքից մուտքի մասին |
| T2 | Session hijacking | Ցածր | `HttpOnly; Secure; SameSite=Lax` cookies, DB sessions (հնարավոր է չեղարկել), 30 օր max, «դուրս գալ բոլոր սարքերից» |
| T3 | Մեկ օգտատերը տեսնում է մյուսի private տվյալը (սխալ կոդի պատճառով) | Միջին | **Երեք շերտ**․ (1) `proxy.ts` optimistic check, (2) Data Access Layer (ամեն query `ctx.user`-ով), (3) **PostgreSQL RLS**։ Ավտոմատ թեստեր բոլոր աղյուսակների համար |
| T4 | Prompt injection (փաստաթղթից, CSV-ից, ապագայում email-ից) | Միջին | `06` §9․ untrusted content-ը միայն tool_result-ում, untrusted mode-ում R1 → R2, AI-ն չունի tool-ներ թույլտվություններ փոխելու համար |
| T5 | AI-ն սխալ գործողություն է կատարում | Միջին | Risk levels, approval R2-ի համար, undo 24 ժամ, audit log, soft delete |
| T6 | API key-ի արտահոսք | Ցածր | Միայն սերվերի env-ում (`chmod 600`), երբեք `NEXT_PUBLIC_*`, երբեք git-ում, secret scanning CI-ում, կանխավճարային credit՝ auto-reload-ը անջատված (վնասի սահման) |
| T7 | Սերվերի կոտրում | Ցածր | SSH միայն key-ով, root login անջատված, firewall (միայն 22/80/443), fail2ban, unattended security upgrades, PostgreSQL-ը դրսից հասանելի չէ, Docker image-ները՝ pinned |
| T8 | Տվյալների կորուստ (disk, provider, ransomware, սխալ migration) | Ցածր–միջին | Ամենօրյա գաղտնագրված offsite backup, B2 key առանց delete իրավունքի, migration-ից առաջ backup, շաբաթական ավտոմատ restore test |
| T9 | Dependency supply chain | Ցածր | Lockfile, `npm audit` CI-ում, Renovate/Dependabot շաբաթական, նվազագույն dependencies |
| T10 | Զգայուն տվյալներ արտաքին AI provider-ին | Միջին | Data minimization (`06` §6), restricted տվյալները երբեք ավտոմատ չեն ուղարկվում, փաստաթղթերը չեն ուղարկվում առանց համապատասխանության և հաստատման |
| T11 | Public repo-ում անձնական տվյալներ | **Բարձր (արդեն կա ռիսկը)** | `hai-ai`-ը public է․ LIFE OS-ի կոդը՝ **առանձին private repo**, seed/fixture-ներում միայն ֆիկտիվ տվյալներ, `.env*` gitignore-ում (արդեն կա) |

## 3. Authentication

- **Better Auth**՝ email + password (scrypt hashing, Better Auth-ի լռելյայն), TOTP 2FA plugin (Google Authenticator,
  1Password և այլն), backup codes, DB sessions։
- **Registration-ը փակ է**․ միայն 2 հրավեր (invite link, 48 ժամ վավերականություն), հետո sign-up endpoint-ը անջատված է։
- Password reset՝ email-ով (Resend free tier կամ SMTP, հարց 6), 2FA-ն պարտադիր է reset-ից հետո էլ։
- Passkeys՝ V1.1 (Better Auth-ը աջակցում է)։
- Ակտիվ session-ների ցանկ Settings-ում, ամեն session-ի չեղարկում։

## 4. Authorization (երեք շերտ)

```
Request ──▶ proxy.ts           optimistic․ session cookie չկա → /login (Next.js 16-ի պաշտոնական առաջարկ․
                               proxy-ն ամբողջական authorization լուծում չէ)
        ──▶ Data Access Layer  verifySession() + ctx = { userId, spaceId, role }
                               ամեն domain service ընդունում է միայն ctx, ոչ թե userId պարամետր
        ──▶ withRls(ctx, tx)   SET LOCAL app.user_id / app.space_id
        ──▶ PostgreSQL RLS     USING/WITH CHECK policy-ներ (`05` §1.3)
```

- `lifeos_app` DB դերը **չունի** `BYPASSRLS`, չունի `UPDATE/DELETE` `audit_logs`-ի վրա։
- Worker-ի job-երը նույնպես աշխատում են **կոնկրետ օգտատիրոջ ctx-ով** (օր․ Anna-ի brief-ը կառուցվում է
  Anna-ի թույլտվություններով → Khachik-ի private task-երը չեն կարող հայտնվել այնտեղ)։
- Ընդհանուր (shared) գրառումները երկուսն էլ կարող են խմբագրել․ ամեն փոփոխություն գրանցվում է audit log-ում։

## 5. Web անվտանգություն

| Ոլորտ | Միջոց |
|---|---|
| HTTPS | Caddy + Let's Encrypt, HSTS (`max-age=31536000`), HTTP → HTTPS |
| Headers | CSP (`default-src 'self'`, nonce-based scripts), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| CSRF | Server Actions-ը Next.js-ում համեմատում են `Origin`/`Host`։ Route Handlers-ում՝ Origin ստուգում + `SameSite=Lax` |
| Input validation | Zod ամեն սահմանում (form, Server Action, Route Handler, AI tool input) |
| Rate limiting | Auth endpoints (Better Auth), AI՝ 30/ժամ/օգտատեր, writes՝ 120/րոպե/օգտատեր (Postgres-based counter, Redis պետք չէ) |
| File uploads | V1-ում **չկան** (միայն CSV/XLSX import ≤ 5 MB, parse-վում է սերվերում, MIME + extension ստուգում, ոչինչ չի պահվում բնօրինակով) |
| Errors | Օգտատիրոջը՝ ընդհանուր հաղորդագրություն + request ID, մանրամասները՝ միայն server log-ում |
| Search engines | `robots: noindex, nofollow`, login էջից բացի ոչ մի public էջ |

## 6. Գաղտնի բանալիներ

- Սերվերում՝ `/opt/lifeos/.env` (`chmod 600`, owner `root`), Docker Compose-ը կարդում է `env_file`-ով։
- Գաղտնի բանալիների ցանկը և «ով որտեղ է պահում»՝ password manager-ում (Bitwarden/1Password), **երբեք** chat-ում,
  email-ում, git-ում կամ այս փաստաթղթերում։
- Google refresh token-ները (M7) DB-ում գաղտնագրված են `APP_ENCRYPTION_KEY`-ով (AES-256-GCM)։
- Backup գաղտնագրման **private key**-ը **սերվերում չէ**․ սերվերն ունի միայն public key (`age` recipient)։
  Private key-ը՝ Khachik-ի և Anna-ի password manager-ում + թղթային պատճեն անվտանգ տեղում։
- Rotation․ API key-երը՝ տարին մեկ կամ կասկածի դեպքում անմիջապես։

## 7. Գաղտնիություն և AI

1. **Data minimization**․ AI-ին ուղարկվում է միայն այս հարցին անհրաժեշտ context-ը (`06` §6.2)։
2. **Restricted տվյալներ** (անձնագրեր, իրավական, բժշկական) երբեք ավտոմատ չեն ուղարկվում։
3. **Ամբողջական credentials** (բանկային, գաղտնաբառեր) չեն պահվում LIFE OS-ում ընդհանրապես։
4. Anthropic API-ի տվյալների օգտագործման և պահպանման պայմանները ստուգել Console-ում հաշիվ բացելիս
   (commercial terms, data retention)։ Եթե պետք լինի, կիրառել ամենախիստ հասանելի կարգավորումը։
5. **Մյուս օգտատիրոջ private տվյալները** երբեք չեն մտնում AI context՝ RLS-ի շնորհիվ (AI-ն աշխատում է
   օգտատիրոջ ctx-ով)։
6. **Ջնջման իրավունք**․ ցանկացած գրառում/հիշողություն ջնջվում է UI-ից, soft delete → 30 օր → վերջնական ջնջում։
   Backup-ներում մնում է մինչև backup-ի ժամկետը (≤ 12 ամիս), ինչը փաստաթղթավորված է։
7. **Export**․ ամեն օգտատեր կարող է արտահանել իր տվյալները (JSON + CSV)։
8. AI-ի thinking-ը և system prompt-ը UI-ում չեն ցուցադրվում։

## 8. Backup և վերականգնում

| Պարամետր | Արժեք |
|---|---|
| Հաճախականություն | Ամեն գիշեր 03:30 (Asia/Yerevan) + ամեն migration-ից առաջ |
| Մեթոդ | `pg_dump -Fc` → `age` encryption (public key) → `rclone` → Backblaze B2 |
| Պահպանում | 14 ամենօրյա, 8 շաբաթական, 12 ամսական (B2 lifecycle rules) + 7 լոկալ պատճեն սերվերում |
| Պաշտպանություն | B2 application key՝ **միայն write/list** (առանց delete), bucket versioning |
| Լրացուցիչ | OVH-ի շաբաթական VPS backup (ներառված գնի մեջ)՝ ամբողջ սերվերի համար |
| RPO (առավելագույն կորուստ) | ≤ 24 ժամ |
| RTO (վերականգնման ժամանակ) | ≤ 2 ժամ (նոր սերվեր + restore script) |
| Ավտոմատ restore test | **Ամեն կիրակի**․ վերջին backup-ը վերականգնվում է ժամանակավոր Postgres կոնտեյներում → sanity queries (աղյուսակների քանակ, վերջին գրառման ամսաթիվ, row counts) → արդյունքը `job_runs`-ում + healthchecks ping |
| Ձեռքով drill | Եռամսյակը մեկ՝ ամբողջական վերականգնում նոր VPS-ի վրա checklist-ով (`infra/restore/README.md`) |

## 9. Մոնիտորինգ և պահպանում

- **Uptime**․ արտաքին HTTP check `/api/health`-ի վրա (5 րոպե)։
- **Jobs և backup**․ healthchecks.io ping ամեն job-ից (եթե brief-ը կամ backup-ը չի աշխատել → email/push)։
  Ping-ը չի պարունակում որևէ անձնական տվյալ։
- **Logs**․ structured JSON, 14 օր, առանց անձնական բովանդակության (միայն ID-ներ)։
- **Error monitoring**․ V1-ում՝ սեփական `error_events` + System էջ։ Sentry՝ միայն եթե պետք լինի, PII scrubbing-ով։
- **Ամսական checklist (≈ 30 րոպե)**․ OS թարմացումների ստուգում, Docker image-ների թարմացում, `npm audit`,
  backup/restore կարգավիճակ, disk տարածք, AI ծախս։

## 10. Անվտանգության թեստավորում (M6-ում պարտադիր)

1. **RLS test suite**․ ամեն աղյուսակի համար՝ Anna-ն չի կարող կարդալ/փոխել Khachik-ի private գրառումը և հակառակը։
2. **Authorization tests**․ ամեն Server Action / Route Handler առանց session → 401, ուրիշի private ID-ով → 404։
3. **AI permission tests**․ prompt injection-ի նմուշներ CSV-ում և փաստաթղթի տեքստում → ոչ մի R1+ գործողություն առանց approval։
4. **Budget tests**․ բյուջեի 100% → վճարովի կանչ չի կատարվում (prompt-ի սցենար 6)։
5. **Dependency scan**, **secret scan**, **header scan** (securityheaders-ի նման ստուգում)։
6. **Restore test** նոր սերվերի վրա։
