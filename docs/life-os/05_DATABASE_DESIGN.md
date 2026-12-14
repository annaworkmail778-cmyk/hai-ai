# 05 · Տվյալների բազայի նախագիծ

DB․ PostgreSQL 17 · ORM․ Drizzle · Extensions․ `pg_trgm`, `unaccent` (V1), `pgvector` (միայն V2, եթե պետք լինի)

---

## 1. Ընդհանուր կանոններ

### 1.1 Ամեն «բիզնես» աղյուսակի ստանդարտ սյուներ

| Սյուն | Տիպ | Նշանակություն |
|---|---|---|
| `id` | `uuid` (UUIDv7, ժամանակով դասավորվող) | Կայուն, գլոբալ եզակի ID |
| `space_id` | `uuid` FK → `family_spaces` | Որ ընտանեկան տարածքին է պատկանում |
| `owner_id` | `uuid` FK → `users` | Գրառման սեփականատերը |
| `visibility` | `enum('private','shared')` | `private`՝ միայն owner, `shared`՝ տարածքի բոլոր անդամները |
| `created_by`, `updated_by` | `uuid` FK → `users` | Ով ստեղծեց/փոխեց (նաև երբ AI-ն էր անում՝ օգտատիրոջ անունից) |
| `source` | `enum('ui','ai','import','job','integration')` | Որտեղից է եկել գրառումը |
| `created_at`, `updated_at` | `timestamptz` | UTC-ով |
| `deleted_at` | `timestamptz NULL` | Soft delete (30 օր հետո՝ վերջնական ջնջում job-ով) |
| `version` | `int` | Optimistic locking (երկու հոգի միաժամանակ խմբագրելիս) |

### 1.2 Ժամանակ, գումար, տեքստ

- **Ժամանակ**․ բոլոր պահերը `timestamptz` (UTC)։ Ամբողջ օրվա իրադարձություններն ու վերջնաժամկետները՝ `date`։
  Օգտատիրոջ ժամային գոտին (`Asia/Yerevan`) պահվում է պրոֆիլում և օգտագործվում միայն ցուցադրման և
  «վաղը ժամը 11»-ի նման արտահայտությունների մեկնաբանման համար։
- **Գումարներ**․ `amount_minor bigint` + `currency char(3)` (ISO 4217 minor units)։ Երբեք `float`։
  Փոխարկումը AMD-ի պահվում է գործարքի պահին՝ `fx_rate` + `fx_rate_source` + `fx_rate_date`-ով։
- **Տեքստային որոնում**․ PostgreSQL-ը չունի հայերենի stemmer, ուստի․ `to_tsvector('simple', unaccent(...))`
  + `pg_trgm` (typo-tolerant, աշխատում է հայերենի, անգլերենի, ռուսերենի համար)։

### 1.3 Թույլտվություններ DB մակարդակում (Row-Level Security)

Հավելվածը միանում է `lifeos_app` դերով (**առանց** `BYPASSRLS`)։ Ամեն request/job տրանզակցիայի սկզբում․

```sql
SET LOCAL app.user_id  = '<uuid>';
SET LOCAL app.space_id = '<uuid>';
```

Ընդհանուր policy (կիրառվում է բոլոր բիզնես աղյուսակների վրա)․

```sql
-- կարդալ
USING (
  space_id = current_setting('app.space_id')::uuid
  AND (visibility = 'shared' OR owner_id = current_setting('app.user_id')::uuid)
)
-- գրել / փոխել
WITH CHECK (
  space_id = current_setting('app.space_id')::uuid
  AND (visibility = 'shared' OR owner_id = current_setting('app.user_id')::uuid)
)
```

Այսպիսով, **նույնիսկ եթե հավելվածի կոդում սխալ լինի**, Anna-ն չի կարող տեսնել Khachik-ի private գրառումը
(և հակառակը)։ Migration-ները կատարվում են առանձին `lifeos_owner` դերով։ Մանրամասներ՝ `08`։

## 2. Աղյուսակներ ըստ մոդուլի

Նշում․ «+std» նշանակում է §1.1-ի ստանդարտ սյուները։

### 2.1 Ինքնություն և տարածք

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `users` | id, email (unique), name, email_verified, image, created_at | Better Auth-ի կառավարմամբ (+ `sessions`, `accounts`, `verifications`, `two_factors` աղյուսակներ) |
| `family_spaces` | id, name, default_currency (`AMD`), default_timezone (`Asia/Yerevan`), created_at | V1-ում՝ 1 գրառում |
| `family_memberships` | space_id, user_id, role (`admin`/`member`), joined_at | PK (space_id, user_id) |
| `user_profiles` | user_id (PK), display_name, locale (`hy`/`en`/`ru`), timezone, default_currency, working_hours jsonb, bio, skills text[], ai_language_pref | 1:1 users-ի հետ |
| `user_settings` | user_id (PK), notification_prefs jsonb (brief ժամ, review ժամ, quiet hours), ai_action_policy jsonb, theme | |
| `space_settings` | space_id (PK), ai_monthly_budget_usd numeric, ai_enabled bool, ai_warn_thresholds int[] (`{50,80,100}`), model_routing jsonb | Ընդհանուր AI բյուջե |

### 2.2 Նպատակներ

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `goals` | +std, parent_goal_id (self FK), horizon (`life`,`year`,`quarter`,`month`,`week`), title, description, category (`personal`,`family`,`financial`,`business`,`career`,`migration`,`education`,`health`,`lifestyle`), priority (1–4), target_date, **metric_name, metric_unit, metric_baseline, metric_target, metric_current**, status (`active`,`paused`,`achieved`,`abandoned`), last_reviewed_at | Հիերարխիան՝ parent-ով։ Ենթանպատակները ծառայում են որպես milestones։ **Առաջընթացը = (current − baseline)/(target − baseline)**, եթե metric չկա՝ առաջընթաց չի ցուցադրվում |
| `goal_checkins` | id, goal_id, value numeric, note, checked_at, created_by | Չափման պատմություն |

### 2.3 Նախագծեր և առաջադրանքներ

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `projects` | +std, name, description, domain (`personal`,`family`,`business`), category, status (`idea`,`planned`,`active`,`blocked`,`on_hold`,`done`,`cancelled`), start_date, deadline, budget_minor, budget_currency, company_id, deal_id, goal_id, ai_summary, ai_summary_at | |
| `project_members` | project_id, user_id, role (`lead`,`member`) | |
| `project_milestones` | id, project_id, title, due_date, status, completed_at, sort_order | |
| `tasks` | +std, title, description, assignee_id, status (`inbox`,`todo`,`in_progress`,`waiting`,`done`,`cancelled`), priority (1–4), start_at, due_at / due_date, all_day, estimate_minutes, actual_minutes, completed_at, project_id, milestone_id, goal_id, deal_id, contact_id, category, recurrence_rule (RRULE), recurrence_parent_id, checklist jsonb, notes, idempotency_key (unique, nullable) | Follow-up-ները = tasks՝ `deal_id`-ով |
| `task_comments` | id, task_id, author_id, body, created_at | Ժառանգում է task-ի տեսանելիությունը |
| `reminders` | id, user_id, entity_type, entity_id, remind_at, channel (`push`,`in_app`,`telegram`), status (`scheduled`,`sent`,`cancelled`,`failed`), job_id | Ընդհանուր հիշեցումներ ցանկացած entity-ի համար |

### 2.4 Օրացույց

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `calendar_events` | +std, title, description, location, starts_at, ends_at, all_day, start_date/end_date (all-day-ի համար), timezone, rrule, exdates timestamptz[], recurring_event_id + original_start_at (մեկ կրկնության override), category, color, attendee_ids uuid[], status (`confirmed`,`tentative`,`cancelled`), task_id, deal_id, project_id, idempotency_key | Կրկնվողները պահվում են մեկ գրառմամբ, ընդլայնվում են query-ի ժամանակ |
| `calendar_sync_records` (M7) | id, event_id, connection_id, provider (`google`), external_calendar_id, external_event_id, etag, sync_direction, last_synced_at, sync_status (`ok`,`pending`,`conflict`,`error`), conflict jsonb | `UNIQUE(provider, external_calendar_id, external_event_id)` → կրկնօրինակներ չեն լինի |

### 2.5 CRM (RISEUP)

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `companies` | +std (visibility լռելյայն `shared`), name, website, instagram, linkedin, industry, segment, country, city, language, source, source_url, notes | `UNIQUE(space_id, lower(name))` + trigram՝ կրկնօրինակների զգուշացման համար |
| `contacts` | +std, company_id, full_name, role, email, phone, linkedin, language, source_url (**միայն հանրային աղբյուր**), verification (`unverified`,`verified`,`invalid`), notes | |
| `deals` | +std, title, company_id, primary_contact_id, **stage** (տե՛ս ստորև), responsible_user_id (**պարտադիր**), source (**պարտադիր**), service_type, estimated_value_minor, currency, probability (փուլից), **next_action (պարտադիր, եթե բաց է)**, **next_action_at (պարտադիր, եթե բաց է)**, last_interaction_at (հաշվարկվող), lost_reason, proposal_sent_at, won_at, closed_at, score, score_reason | Lead = deal վաղ փուլում |
| `deal_stage_history` | id, deal_id, from_stage, to_stage, changed_by, changed_at, note | Funnel-ի չափումներ |
| `interactions` | +std, type (`call`,`email`,`meeting`,`message`,`linkedin`,`instagram`,`note`), direction (`in`,`out`), occurred_at, summary, outcome, deal_id, contact_id, company_id | Միավորում է «communication history» և «sales activities» |

Pipeline փուլեր (`deal_stage` enum)․ `new_lead` → `researching` → `contacted` → `responded` → `interested` →
`meeting_scheduled` → `proposal_sent` → `negotiation` → `won` | `lost` | `follow_up_later`։
Կանոն (առկա `SALES_PIPELINE.md`-ից)․ **`won` միայն վճարումը `settled` լինելուց հետո** (կապ `transactions.deal_id`-ի հետ)։

### 2.6 Ֆինանսներ

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `currencies` | code (PK), minor_unit, symbol, name_hy | Seed․ AMD, USD, EUR |
| `fx_rates` | id, rate_date, base, quote, rate numeric(18,8), source (`manual`,`cba`), created_by | V1՝ ձեռքով (կամ ԿԲ-ի կայքից օգտատերը մուտքագրում է) |
| `financial_accounts` | +std, name, type (`cash`,`bank`,`card`,`savings`,`business`,`other`), **domain (`personal`,`family`,`business`)**, currency, opening_balance_minor, opening_date, institution, archived | Անձնական և բիզնես միջոցները **երբեք** նույն հաշվում չեն |
| `transaction_categories` | id, space_id, name_hy, name_en, kind (`income`,`expense`), parent_id, domain | Seed լռելյայն կատեգորիաներով |
| `transactions` | +std, account_id, direction (`income`,`expense`,`transfer_out`,`transfer_in`), **status (`planned`,`expected`,`confirmed`,`settled`,`cancelled`)**, amount_minor (>0), currency, fx_rate_to_amd, fx_rate_source, fx_rate_date, amount_amd_minor, occurred_on (երբ իրականում), due_on (երբ սպասվում է), category_id, counterparty_text, company_id, contact_id, project_id, deal_id, debt_id, transfer_group_id, note, **idempotency_key (unique)**, external_ref | `overdue`-ն **չի պահվում**, հաշվարկվում է․ `status IN ('expected','confirmed') AND due_on < today`։ UI-ում `settled`-ը կոչվում է «Ստացված» (եկամուտ) կամ «Վճարված» (ծախս) |
| `debts` | +std, name, creditor_text, direction (`we_owe`,`owed_to_us`), principal_minor, currency, interest_rate, start_date, end_date, status (`active`,`closed`,`restructured`), domain, notes | Զգայուն․ լռելյայն `private` |
| `debt_schedule_items` | id, debt_id, due_on, amount_minor, status (`scheduled`,`paid`,`missed`,`cancelled`), transaction_id | Մարման գրաֆիկ |
| `assets` | +std, name, type (`property`,`vehicle`,`equipment`,`investment`,`other`), value_minor, currency, valued_on, domain, notes | |
| `account_balances` (view) | account_id, balance_minor, as_of | `opening + Σ settled`՝ ըստ հաշվի։ Երբեք չի ներառում expected/planned |

Պահուստային ֆոնդ և relocation խնայողություն = `goals` (category `financial`/`migration`) + `metric_current`,
որը հաշվարկվում է կապված `savings` հաշվի մնացորդից։

### 2.7 Գաղափարներ և որոշումներ

| Աղյուսակ | Հիմնական սյուներ |
|---|---|
| `ideas` | +std, title, description, category, estimated_value_text, estimated_value_minor, required_investment_minor, difficulty (1–5), time_to_first_result_days, strategic_alignment (1–5), risk (1–5), status (`inbox`,`under_review`,`approved`,`experimenting`,`active`,`paused`,`rejected`,`completed`), ai_assessment jsonb, ai_assessed_at, review_on, project_id |
| `decisions` | +std, title, decision, context, alternatives jsonb (`[{option, pros, cons}]`), reasoning, expected_outcome, risks, decided_on, responsible_user_id, review_on, actual_outcome, outcome_rating (1–5), idea_id, project_id, deal_id, goal_id |

### 2.8 Հիշողություն և օրագիր

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `memories` | +std, **kind (`stable`,`current`,`episodic`)**, category (`identity`,`family`,`skill`,`preference`,`goal`,`business`,`client`,`finance_state`,`location`,`work`,`event`,`decision`,`achievement`,`lesson`,…), subject_user_id (ում մասին է), content (մարդու համար կարդացվող), structured jsonb, **source (`user_stated`,`ai_extracted`,`import`,`system`)**, source_ref (message_id/entity), **confidence** numeric(3,2), **verification (`unverified`,`confirmed`,`corrected`,`rejected`)**, **sensitivity (`normal`,`sensitive`,`restricted`)**, valid_from, valid_to, review_on, expires_at, supersedes_id, search_tsv (generated) | `current` գրառումը փոխելիս նորը ստեղծվում է `supersedes_id`-ով, հինը ստանում է `valid_to` → պատմությունը պահպանվում է |
| `daily_logs` | +std, user_id, log_date, review_answers jsonb, completed_summary, postponed_summary, energy (1–5, կամընտիր), tomorrow_plan | `UNIQUE(user_id, log_date)` |

### 2.9 Փաստաթղթեր

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `documents` | +std, title, doc_type, category (`personal`,`family`,`immigration`,`financial`,`business_registration`,`contract`,`client`,`project`,`research`,`report`), **sensitivity**, storage (`external_link`,`google_drive`,`none`), external_url, drive_file_id, mime_type, size_bytes, description, issued_on, **expires_on** (անձնագրեր, պայմանագրեր → հիշեցում), summary, summary_at, person_user_id | `UNIQUE(drive_file_id)` |
| `document_links` | document_id, entity_type, entity_id, created_by | Կապ նախագծի, հաճախորդի, deal-ի, նպատակի հետ |

### 2.10 AI, ծանուցումներ, ինտեգրացիաներ, audit

| Աղյուսակ | Հիմնական սյուներ | Նշումներ |
|---|---|---|
| `conversations` | id, space_id, user_id, title, created_at, last_message_at, archived | Միշտ private |
| `messages` | id, conversation_id, role (`user`,`assistant`,`system_note`), content jsonb, **client_message_id (unique)**, agent_run_id, created_at | Կրկնակի ուղարկումը չի կրկնապատկի գործողությունները |
| `agent_runs` | id, user_id, conversation_id, trigger (`chat`,`job`,`review`), intent, model_plan jsonb, status (`running`,`awaiting_approval`,`completed`,`failed`,`blocked_budget`), error, started_at, finished_at, cost_usd_micros | |
| `tool_calls` | id, agent_run_id, **tool_use_id (unique)**, tool_name, input jsonb, output jsonb, risk_level, status (`proposed`,`awaiting_approval`,`executed`,`failed`,`rejected`,`undone`), entity_type, entity_id, undo_payload jsonb, executed_at | Idempotency․ նույն `tool_use_id`-ը երկրորդ անգամ չի կատարվի |
| `approval_requests` | id, tool_call_id, user_id, summary_hy, status (`pending`,`approved`,`rejected`,`expired`), expires_at, decided_at | |
| `ai_usage_records` | id, space_id, user_id, agent_run_id, purpose, provider, model, input_tokens, cache_read_tokens, cache_write_tokens, output_tokens, cost_usd_micros, provider_request_id, created_at | Բյուջեի հաշվարկ = Σ ընթացիկ ամսում |
| `notifications` | id, user_id, type, title, body, entity_type, entity_id, channel, status, scheduled_for, sent_at, read_at, **dedupe_key (unique)** | |
| `push_subscriptions` | id, user_id, endpoint (unique), p256dh, auth, user_agent, created_at, last_used_at | |
| `integration_connections` (M7) | id, user_id, provider, scopes text[], **refresh_token_encrypted bytea**, token_expires_at, account_email, status, last_error, connected_at | Token-ները գաղտնագրված են app-level key-ով |
| `job_runs` | id, job_name, **dedupe_key (unique)** (օր․ `morning_brief:<user>:<date>`), scheduled_for, started_at, finished_at, status, attempts, error, result jsonb | Տեսանելի execution log |
| `audit_logs` | id, space_id, actor_user_id, actor_type (`user`,`ai`,`job`,`integration`,`system`), action, entity_type, entity_id, before jsonb, after jsonb, agent_run_id, request_id, created_at | **Append-only** (`lifeos_app`-ը չունի UPDATE/DELETE իրավունք) |

## 3. ER դիագրամ (հիմնական կապեր)

```mermaid
erDiagram
    family_spaces ||--o{ family_memberships : has
    users ||--o{ family_memberships : joins
    users ||--|| user_profiles : has

    goals ||--o{ goals : "parent of"
    goals ||--o{ goal_checkins : measured_by
    goals ||--o{ projects : drives
    goals ||--o{ tasks : drives

    projects ||--o{ project_milestones : has
    projects ||--o{ project_members : has
    projects ||--o{ tasks : contains
    tasks ||--o{ task_comments : has
    tasks ||--o{ reminders : "may have"
    calendar_events }o--o| tasks : "may link"
    calendar_events ||--o{ calendar_sync_records : "synced as"

    companies ||--o{ contacts : employs
    companies ||--o{ deals : "is target of"
    contacts ||--o{ deals : "primary contact"
    deals ||--o{ deal_stage_history : tracks
    deals ||--o{ interactions : logs
    deals ||--o{ tasks : "follow-ups"
    deals |o--o| projects : "becomes"

    financial_accounts ||--o{ transactions : holds
    transaction_categories ||--o{ transactions : classifies
    debts ||--o{ debt_schedule_items : schedules
    debt_schedule_items |o--o| transactions : "paid by"
    deals ||--o{ transactions : "paid via"
    projects ||--o{ transactions : "budget of"

    ideas |o--o{ decisions : "decided in"
    ideas |o--o| projects : "becomes"

    documents ||--o{ document_links : "linked to"

    users ||--o{ conversations : owns
    conversations ||--o{ messages : contains
    conversations ||--o{ agent_runs : triggers
    agent_runs ||--o{ tool_calls : makes
    tool_calls ||--o| approval_requests : "may need"
    agent_runs ||--o{ ai_usage_records : costs
    memories |o--o| memories : supersedes
```

## 4. Ինդեքսներ (հիմնականները)

- Ամեն աղյուսակ․ `(space_id, owner_id)`, `(space_id) WHERE deleted_at IS NULL`։
- `tasks (assignee_id, status, due_at)`, `tasks (deal_id)`, `calendar_events (starts_at, ends_at)`։
- `deals (stage, next_action_at)`, `deals (responsible_user_id)`։
- `transactions (account_id, status, occurred_on)`, `transactions (status, due_on)`։
- `memories (kind, category, subject_user_id) WHERE valid_to IS NULL`։
- GIN․ `search_tsv` և `title gin_trgm_ops` բոլոր որոնելի աղյուսակների վրա։

## 5. Idempotency և կրկնօրինակների կանխում

| Ռիսկ | Լուծում |
|---|---|
| Օգտատերը երկու անգամ սեղմում է «ուղարկել» | `messages.client_message_id UNIQUE` |
| AI tool-ը կանչվում է երկու անգամ (retry) | `tool_calls.tool_use_id UNIQUE` + ստեղծվող գրառման `idempotency_key = tool_use_id` |
| Նույն ծախսը երկու անգամ նշված է տարբեր հաղորդագրություններում | Հեուրիստիկա․ նույն գումար + արժույթ + հաշիվ + օր ≤ 10 րոպեի ընթացքում → AI-ն **հարցնում է**, ոչ թե կրկնում |
| Job-ը կատարվում է երկու անգամ | `job_runs.dedupe_key UNIQUE` + pg-boss singleton |
| Google event-ի կրկնօրինակ (M7) | `calendar_sync_records UNIQUE(provider, calendar, external_event_id)` + Google event-ում `extendedProperties.private.lifeosId` |
| CSV import-ը կրկին է արվում | Ամեն տողի hash → `external_ref UNIQUE` |

## 6. Migration պլան

1. **Schema-ն կոդում** (`packages/db/schema/*.ts`, Drizzle), RLS policy-ները նույն ֆայլերում։
2. `drizzle-kit generate` → SQL migration ֆայլ → **ձեռքով review** → commit git-ում։ Ոչ մի `push` production-ում։
3. Deploy-ի ժամանակ առանձին `migrate` կոնտեյներ (`lifeos_owner` դերով) կատարում է migration-ները **մինչև**
   `web`/`worker`-ի գործարկումը։ Ձախողման դեպքում deploy-ը կանգնում է, հին տարբերակը շարունակում է աշխատել։
4. **Migration-ից առաջ՝ ավտոմատ backup** (`pg_dump`)։
5. Կոտրող փոփոխությունները՝ **expand → migrate data → contract** երեք քայլով, երբեք մեկ release-ում։
6. **Seed**․ արժույթներ, լռելյայն կատեգորիաներ, ընտանեկան տարածք, 2 հրավեր (ոչ գաղտնաբառեր)։
7. **Թեստեր**․ ամեն migration-ից հետո CI-ում աշխատում է RLS test suite (Anna-ն չի տեսնում Khachik-ի private
   գրառումը բոլոր աղյուսակներում)։

Migration-ների հերթականություն ըստ milestone-ների․ M1 (identity, spaces, settings, audit, job_runs) → M2 (goals,
projects, tasks, calendar, ideas, decisions, reminders, notifications) → M3 (conversations, messages, agent_runs,
tool_calls, approvals, ai_usage, memories, daily_logs) → M4 (CRM) → M5 (finance) → M6 (documents) → M7
(integration_connections, calendar_sync_records)։
