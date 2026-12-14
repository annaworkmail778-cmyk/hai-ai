# 09 · Ինտեգրացիաների պլան

Ուսումնասիրության ամսաթիվ․ 2026-12-14

---

## 1. Սկզբունքներ

1. **LIFE OS-ի DB-ն միակ ճշմարտության աղբյուրն է։** Google-ը ինտեգրացիա է, ոչ թե database։
2. **Ամեն ինտեգրացիա կամընտիր է** և անջատվում է առանց տվյալների կորստի։
3. **Նվազագույն scope-եր** ամեն ֆունկցիայի համար։
4. **AI-ն ուղղակի չի կանչում Google API-ները։** Google-ի հետ աշխատում են միայն deterministic sync service-ները
   (տե՛ս §2.2՝ 2027-ի կանոնները)։
5. **Ոչ մի վճարովի tier** առանց հաստատման։

## 2. Google — ընդհանուր

### 2.1 OAuth կարգավորում

- Մեկ Google Cloud project («LIFE OS»), OAuth client (Web application), redirect URI՝ `https://<domain>/api/integrations/google/callback`։
- Ամեն օգտատեր միացնում է **իր** Google հաշիվը առանձին (Khachik-ը՝ իրը, Anna-ն՝ իրը)։
- Refresh token-ները՝ DB-ում գաղտնագրված (`08` §6)։ Հասանելիությունը կարելի է չեղարկել LIFE OS-ից և Google-ից։
- **Կարևոր թակարդ**․ եթե OAuth consent screen-ը «Testing» կարգավիճակում է (External user type),
  Google-ը տալիս է refresh token, որը **ժամկետանց է դառնում 7 օրից** (բացառությամբ միայն name/email/profile
  scope-երի)։ Ուստի․
  - կամ app-ը տեղափոխել «In production» (չստուգված app-ի զգուշացման էկրանով, ≤ 100 օգտատեր sensitive scope-երի համար,
    ինչը 2 օգտատիրոջ համար բավարար է),
  - կամ, եթե ունեք Google Workspace դոմեն, project-ը նշել **Internal** (ստուգում պետք չէ)։
  Ընտրությունը՝ հարց 9 (`11`)։ Պետք է կրկին ստուգել M7-ի սկզբում՝ [OAuth 2.0 docs](https://developers.google.com/identity/protocols/oauth2), [Unverified apps](https://support.google.com/cloud/answer/7454865)։

### 2.2 Google Workspace API-ների 2027-ի փոփոխություններ

| Ամսաթիվ | Ինչ է փոխվում | Ազդեցությունը LIFE OS-ի վրա |
|---|---|---|
| Արդեն գործում է (2026-11) | Gmail, Calendar, Drive API-ներն ունեն **Standard** (անվճար, հրապարակված quota-ներ) և **Scaled** (վճարովի) tier-եր | LIFE OS-ը մնում է Standard tier-ում․ **$0** |
| **2027-02-01** | AI գործակալները (agents) Workspace տվյալներին պետք է դիմեն **Workspace MCP server-ների կամ Workspace CLI-ի** միջոցով։ Agent-ների OAuth client-ները պետք է նշված լինեն «Use this client for an AI-powered agent»։ Գործում է նաև Workspace AI Tools Addendum-ը (սահմանափակումներ API-ից ստացված տվյալների երկարաժամկետ պահպանման վրա) | **Ռիսկ, որը պետք է ստուգել M7-ից առաջ։** Մեր դիզայնը․ AI-ն Google-ին չի դիմում, sync-ը կատարում է deterministic service-ը առանձին (ոչ-agent) OAuth client-ով, պահվում են միայն անհրաժեշտ դաշտերը (ID, etag, ժամանակ)։ Եթե Google-ը սա համարի agent access, կանցնենք MCP server-ի կամ CLI-ի տարբերակին |
| **2027-04-01** | Scaled tier-ի վճարումը սկսվում է ամենօրյա անվճար սահմանից հետո (Calendar․ 1,000,000 2xx հարցում/օր billing account-ի համար)։ Standard tier-ից չանցած project-ները՝ throttle մինչև Standard quota-ներ | 2 օգտատիրոջ sync-ը ≈ 300–1000 հարցում/օր․ **ազդեցություն չկա** |

Calendar quota-ներ (Standard)․ 10,000 հարցում/րոպե project-ի համար, 600 հարցում/րոպե/օգտատեր
([Calendar quotas](https://developers.google.com/workspace/calendar/api/guides/quotas))։
Աղբյուրներ․ [Workspace Updates, 2026-11](https://workspaceupdates.googleblog.com/2026/11/mcp-servers-cli-standardized-usage-tiers-now-available.html),
[Drive quotas](https://developers.google.com/workspace/drive/api/guides/quotas)։

## 3. Google Calendar

### 3.1 Scope-եր (ստուգել classification-ը M7-ում)

| Փուլ | Scope | Ինչու |
|---|---|---|
| A | `calendar.app.created` (եթե հասանելի է) կամ `calendar.events` | Ստեղծել և կառավարել **միայն LIFE OS-ի կողմից ստեղծված** «LIFE OS» օրացույցը |
| B | `calendar.events.readonly` (կամ `calendar.readonly`) | Կարդալ անձնական հիմնական օրացույցը՝ զբաղվածությունը ցույց տալու համար |

### 3.2 Sync ռազմավարություն (ամենապարզ և անվտանգ)

**Փուլ A — Միակողմանի push (LIFE OS → Google)**
- LIFE OS-ը Google-ում ստեղծում է առանձին **«LIFE OS» օրացույց**։ Shared/private իրադարձությունները՝ ըստ
  օգտատիրոջ ընտրության։
- Ամեն իրադարձություն ստանում է `extendedProperties.private.lifeosId = <uuid>` → կրկնօրինակներ չեն լինում։
- `calendar_sync_records`-ում՝ `external_event_id`, `etag`, `last_synced_at`։
- Ստեղծում/փոփոխություն/ջնջում LIFE OS-ում → pg-boss job → Google API (retries՝ exponential backoff)։
- **Չի դիպչում** օգտատիրոջ հիմնական Google օրացույցին → կոնֆլիկտների ռիսկ չկա։

**Փուլ B — Կարդալ հիմնական օրացույցը (Google → LIFE OS, read-only)**
- Worker-ը ամեն 10–15 րոպեն մեկ կատարում է **incremental sync** (`syncToken`)։ Push webhooks պետք չեն
  (ավելի բարդ են, պահանջում են channel renewal)։
- Արտաքին իրադարձությունները ցուցադրվում են LIFE OS-ի օրացույցում որպես «Google» (read-only) և հաշվի են
  առնվում brief-ում և ազատ ժամանակի հաշվարկում։
- `410 Gone` (syncToken ժամկետանց) → full resync։

**Փուլ C — Երկկողմանի (միայն «LIFE OS» օրացույցի համար, ըստ պահանջի)**
- Google-ում «LIFE OS» օրացույցի իրադարձության փոփոխություն → LIFE OS-ում **առաջարկ** (approval policy-ով) կամ
  ավտոմատ ընդունում (կարգավորելի)։
- Կոնֆլիկտ (երկու կողմում էլ փոխվել է վերջին sync-ից հետո, `etag` տարբեր) → `sync_status = conflict`, օգտատերը
  ընտրում է տարբերակը։ Լռելյայն՝ LIFE OS-ը չի վերագրում առանց հարցնելու։
- Google-ում ջնջված → LIFE OS-ում **չի ջնջվում ավտոմատ**, այլ նշվում է «Ջնջված է Google-ում․ ջնջե՞լ նաև այստեղ»։

### 3.3 Chat-ից իրադարձություն
«Ավելացրու վաղը 11-ին հանդիպում» → AI-ն ստեղծում է **LIFE OS** event (R1) → եթե օգտատիրոջ կարգավորումներում
Google sync-ը միացված է, sync job-ը այն push է անում «LIFE OS» օրացույց։ Google API-ն AI-ի tool չէ։

## 4. Google Drive

| Ֆունկցիա | Մոտեցում |
|---|---|
| Scope | `drive.file` (միայն app-ի ստեղծած կամ օգտատիրոջ Picker-ով ընտրած ֆայլերը) — Google-ի առաջարկած նվազագույն scope-ը։ **Ոչ** `drive` կամ `drive.readonly` |
| Կապել եղած ֆայլ | **Google Picker** → օգտատերը ընտրում է ֆայլը → LIFE OS-ը պահում է `drive_file_id`, անուն, MIME, link |
| Upload | Օգտատերը ընտրում է ֆայլ LIFE OS-ում → հաստատում → upload «LIFE OS/<կատեգորիա>» թղթապանակ → `documents` գրառում |
| Որոնում | LIFE OS-ի `documents` ինդեքսում (մետատվյալներ), ոչ թե ամբողջ Drive-ում |
| AI-ի կողմից կարդալ | Միայն օգտատիրոջ հարցով, թույլտվության ստուգումից հետո, restricted-ի համար՝ հաստատմամբ։ Պարունակությունը՝ untrusted content (`06` §9)։ Ամփոփումը պահվում է, բնօրինակ տեքստը՝ ոչ |
| Թույլտվություններ | LIFE OS-ը **չի փոխում** Drive-ի sharing կարգավորումները |

## 5. Google Sheets

Sheets-ը **database չէ**։ Օգտագործվում է միայն արտահանման համար․
- Ամսական ֆինանսական զեկույց → նոր spreadsheet (`drive.file`-ով ստեղծված ֆայլ)։
- Հաճախորդների ցանկի export։
- Snapshot backup (կամընտիր, շաբաթական)։

V1-ում նույնը հասանելի է առանց Google-ի՝ **CSV/XLSX download**։

## 6. Իրականացման հերթականություն (M7)

1. OAuth connection + «Ինտեգրացիաներ» էջ (միացնել/անջատել, կարգավիճակ, վերջին sync, սխալներ)։
2. Calendar Փուլ A (push «LIFE OS» օրացույց)։
3. Calendar Փուլ B (read-only import հիմնական օրացույցից)։
4. Drive (Picker + upload + link)։
5. Sheets export։
6. Calendar Փուլ C (երկկողմանի)՝ միայն եթե իրական կարիք լինի։

Եթե որևէ քայլ վտանգում է կայունությունը, այն տեղափոխվում է հաջորդ release։

## 7. Ապագա ինտեգրացիաներ (ոչ V1)

| Ինտեգրացիա | Երբ | Նշումներ |
|---|---|---|
| **Telegram bot** | V1 (կամընտիր) կամ V1.1 | Ելքային ծանուցումներ (brief, հիշեցումներ)՝ անվճար։ Ավելի ուշ՝ մուտքային quick capture («ստացա 50,000» Telegram-ից)։ Bot token՝ սերվերում, chat ID-ների whitelist |
| **ԿԲ (cba.am) փոխարժեքներ** | V1.1 | Ամենօրյա ավտոմատ FX փոխարժեքներ (հիմա՝ ձեռքով) |
| **Gmail** | V2 | `gmail.readonly` — restricted scope (պահանջում է լրացուցիչ ստուգում production-ի համար)։ Communications agent-ի հիմք |
| **WhatsApp (Cloud API)** | Ավելի ուշ | Meta-ի պայմաններ և վճարներ ըստ conversation-ի, ուսումնասիրել առանձին |
| **n8n (self-hosted)** | Ըստ կարիքի | Կարող է աշխատել նույն VPS-ում, եթե պետք լինեն բազմաթիվ արտաքին ծառայություններ։ V1-ում ավելորդ բարդություն է |
| **Բանկային CSV import** | V1.1 | Տարբեր բանկերի CSV ձևաչափերի mapping, առանց API-ի |
| **Ձայնային մուտք** | V2 | Speech-to-text-ի արժեքը և հայերենի որակը ուսումնասիրել առանձին |

## 8. Adapter interface (ընդլայնելիության համար)

```ts
interface IntegrationAdapter {
  provider: "google_calendar" | "google_drive" | "google_sheets" | "telegram" | string;
  connect(ctx: Ctx): Promise<AuthUrl>;
  handleCallback(ctx: Ctx, params: URLSearchParams): Promise<Connection>;
  disconnect(ctx: Ctx, connectionId: string): Promise<void>;
  health(connection: Connection): Promise<"ok" | "expired" | "error">;
}
```

Ամեն adapter-ի գործողությունները կատարվում են pg-boss job-երով (retries, dedupe, execution log)
և գրանցվում են `audit_logs`-ում `actor_type = 'integration'`-ով։
