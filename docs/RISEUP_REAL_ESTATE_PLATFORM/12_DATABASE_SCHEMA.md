# 12 — Database Schema (proposed)

Postgres (Supabase). **This is a proposal, not a migration.** It is based on the Lead Desk schema (`lead-desk-implementation-pack.zip` → `04-database-schema.md`) with the revenue layer added. Where the two differ, this document wins for the new product. Reconcile both before prompt 02 of the build.

Conventions: `uuid` primary keys (`gen_random_uuid()`), `timestamptz` in UTC, `tenant_id` on every business table, `created_at`/`updated_at`, soft delete only where noted, enums as `text` + `check` constraints (easier migrations).

## 1. Entity-relationship diagram

```mermaid
erDiagram
  TENANTS ||--o{ MEMBERSHIPS : has
  USERS ||--o{ MEMBERSHIPS : has
  TENANTS ||--o{ PROJECTS : owns
  PROJECTS ||--o{ PROJECT_MEMBERS : staffed_by
  MEMBERSHIPS ||--o{ PROJECT_MEMBERS : assigned
  TENANTS ||--o{ SOURCES : configures
  SOURCES ||--o{ SOURCE_EVENTS : receives
  TENANTS ||--o{ CONTACTS : stores
  CONTACTS ||--o{ LEADS : makes
  PROJECTS ||--o{ LEADS : about
  SOURCES ||--o{ LEADS : brought
  CAMPAIGNS ||--o{ LEADS : attributed
  LEADS ||--o{ LEAD_EVENTS : history
  LEADS ||--o{ ASSIGNMENTS : owned_by
  LEADS ||--o{ FOLLOWUPS : scheduled
  LEADS ||--o{ NOTIFICATIONS : triggers
  SOURCES ||--o{ CAMPAIGNS : groups
  CAMPAIGNS ||--o{ AD_SPEND : costs
  TENANTS ||--o{ LOST_REASONS : defines
  TENANTS ||--o{ REPORT_RUNS : produces
  TENANTS ||--o{ AUDIT_LOG : records
  USERS ||--o| TELEGRAM_LINKS : linked
  PROJECTS ||--o{ BUILDINGS : "P1"
  BUILDINGS ||--o{ UNITS : "P1"
  UNITS ||--o{ RESERVATIONS : "P1"
  LEADS ||--o{ RESERVATIONS : "P1"
  LEADS ||--o{ AI_ACTIONS : "P1"
```

## 2. Core tables (P0)

```sql
-- Tenancy and people ------------------------------------------------------
tenants (
  id uuid pk, name text not null, slug text unique not null,
  plan text check (plan in ('pilot','agency_start','professional','enterprise')),
  status text check (status in ('active','paused','closed')) default 'active',
  default_language text default 'hy', timezone text default 'Asia/Yerevan',
  settings jsonb not null default '{}',   -- timers, business hours, holidays, followup days, report times, dedupe window
  created_at, updated_at
)

users (                                    -- mirrors auth.users; profile only
  id uuid pk references auth.users, full_name text, phone text, email text,
  language text default 'hy', is_super_admin boolean default false, created_at, updated_at
)

memberships (
  id uuid pk, tenant_id uuid fk, user_id uuid fk,
  role text check (role in ('owner','manager','agent')) not null,
  assignment_eligible boolean default true, active boolean default true,
  unique (tenant_id, user_id)
)

telegram_links (
  user_id uuid pk fk, telegram_user_id bigint unique not null,
  linked_at timestamptz, revoked_at timestamptz
)

-- Projects -----------------------------------------------------------------
projects (
  id uuid pk, tenant_id uuid fk, name text not null, city text, district text,
  status text check (status in ('presale','selling','completed','archived')),
  assignment_mode text check (assignment_mode in ('round_robin','manual','fixed_user')) default 'round_robin',
  fixed_user_id uuid null, avg_unit_price_amd bigint null,  -- for pipeline estimate
  created_at, updated_at
)

project_members ( tenant_id, project_id fk, membership_id fk, primary key (project_id, membership_id) )

-- Sources, campaigns, spend -----------------------------------------------
sources (
  id uuid pk, tenant_id uuid fk,
  type text check (type in ('website_form','meta_lead_ads','email_intake','manual','phone','instagram','whatsapp','telegram','portal','walk_in','broker','other')),
  name text, secret_hash text, connector_status text check (connector_status in
    ('production_tested','configured_untested','demo_only','requires_approval','not_supported')),
  last_event_at timestamptz, last_error text, active boolean default true
)

campaigns (
  id uuid pk, tenant_id uuid fk, source_id uuid fk, name text not null,
  external_ref text,            -- Meta campaign id / utm_campaign
  project_id uuid null, active boolean default true
)

ad_spend (
  id uuid pk, tenant_id uuid fk, source_id uuid fk, campaign_id uuid null,
  period_month date not null,   -- first day of month
  amount_amd bigint not null check (amount_amd >= 0),
  entered_by uuid fk users, method text check (method in ('manual','csv','api')),
  unique (tenant_id, source_id, campaign_id, period_month)
)

source_events (                 -- raw inbound payloads, kept 90 days
  id uuid pk, tenant_id uuid fk, source_id uuid fk,
  idempotency_key text not null, payload jsonb not null,
  received_at timestamptz default now(), processed_at timestamptz, error text,
  lead_id uuid null, unique (source_id, idempotency_key)
)

-- Contacts and leads --------------------------------------------------------
contacts (
  id uuid pk, tenant_id uuid fk, full_name text, phone_e164 text, phone_raw text,
  email text, preferred_language text, opted_out boolean default false,
  created_at, updated_at
)  -- index (tenant_id, phone_e164), (tenant_id, lower(email))

leads (
  id uuid pk, tenant_id uuid fk, ref_code text not null,  -- human-readable e.g. AH-0142
  contact_id uuid fk, project_id uuid null, source_id uuid fk, campaign_id uuid null,
  utm jsonb, stage text not null check (stage in ('new','assigned','contacted','qualified',
     'visit_scheduled','visit_done','reserved','won','lost','on_hold')),
  owner_membership_id uuid null,
  rooms smallint, budget_min_amd bigint, budget_max_amd bigint,
  mortgage text check (mortgage in ('yes','no','unknown')) default 'unknown',
  unit_ref text,                     -- MVP free text; P1 unit_id
  received_at timestamptz not null, assigned_at, notified_at, acknowledged_at,
  contacted_reported_at, contacted_verified_at, escalated_at,
  visit_at timestamptz, reserved_at timestamptz,
  won_at timestamptz, sale_value_amd bigint,
  lost_at timestamptz, lost_reason_id uuid null, lost_note text,
  next_action_at timestamptz, needs_review boolean default false, is_test boolean default false,
  created_at, updated_at
)  -- indexes: (tenant_id, stage), (tenant_id, owner_membership_id, stage), (tenant_id, received_at), (tenant_id, next_action_at)

lead_events (                     -- append-only business history
  id bigserial pk, tenant_id uuid, lead_id uuid fk, type text not null,
  -- e.g. lead.created, lead.duplicate_detected, lead.assigned, notification.sent,
  -- lead.accepted, lead.contacted, lead.status_changed, note.added, followup.created
  actor_membership_id uuid null, data jsonb, occurred_at timestamptz default now()
)

assignments ( id uuid pk, tenant_id, lead_id fk, membership_id fk, reason text, assigned_at, ended_at )

followups (
  id uuid pk, tenant_id, lead_id fk, due_at timestamptz not null,
  kind text check (kind in ('auto_d1','auto_d3','auto_d7','manual')),
  status text check (status in ('pending','done','skipped','cancelled')) default 'pending',
  done_at timestamptz, skip_reason text
)

lost_reasons ( id uuid pk, tenant_id, code text, label jsonb /* {hy,ru,en} */, active boolean, sort smallint )

-- Notifications, reports, audit --------------------------------------------
notifications (
  id uuid pk, tenant_id, lead_id null, recipient_membership_id fk,
  channel text check (channel in ('telegram','email')), kind text,
  status text check (status in ('queued','sent','failed','skipped_no_channel')),
  attempts smallint default 0, last_error text, sent_at timestamptz, created_at
)

report_runs ( id uuid pk, tenant_id, kind text check (kind in ('daily','weekly')), period_start, period_end, metrics jsonb, delivered_at )

audit_log (                       -- append-only; no UPDATE/DELETE grants
  id bigserial pk, tenant_id uuid null, actor_user_id uuid null, action text not null,
  target_type text, target_id text, ip inet, user_agent text, data jsonb, occurred_at timestamptz default now()
)
```

## 3. P1 tables

```sql
teams ( id, tenant_id, name ) ; team_members ( team_id, membership_id )
buildings ( id, tenant_id, project_id, name, floors smallint )
units ( id, tenant_id, building_id, code text, floor smallint, rooms smallint, area_m2 numeric,
        price_amd bigint, status text check (status in ('available','reserved','sold','not_for_sale')), plan_file_path text )
reservations ( id, tenant_id, unit_id, lead_id, starts_at, expires_at, status text, deposit_amd bigint )
integrations ( id, tenant_id, kind text /* bitrix24, amocrm, meta_insights, pbx */, config_encrypted bytea, status, last_sync_at )
ai_actions ( id, tenant_id, lead_id, kind, model text, input_hash text, output jsonb, tokens_in int, tokens_out int,
             approved_by uuid null, created_at )
calls ( id, tenant_id, lead_id null, direction, from_e164, to_e164, started_at, answered boolean, duration_s int, recording_path null )
```

## 4. Key metric definitions (views)

| Metric | Definition |
|---|---|
| Contacted within N business minutes (%) | (leads with `contacted_*_at` ≤ N business min after `received_at`) ÷ (those + leads still uncontacted after N). Leads still inside the window are excluded (LD FR-28). |
| Median first response | Over leads with a contact time; show the count excluded |
| Cost per lead / visit / reservation / sale | `sum(ad_spend.amount_amd)` for the source/campaign and month ÷ count of leads reaching that stage **from leads received in that month** (cohort view). A "period view" is shown separately and labelled. |
| Pipeline estimate | Σ open leads × project `avg_unit_price_amd` × stage probability (tenant-configurable defaults: qualified 5%, visit_scheduled 10%, visit_done 20%, reserved 60%) |

## 5. RLS pattern (example)

```sql
alter table leads enable row level security;

create policy leads_tenant_read on leads for select using (
  tenant_id = (auth.jwt() ->> 'tenant_id')::uuid
  and exists (select 1 from memberships m where m.tenant_id = leads.tenant_id
              and m.user_id = auth.uid() and m.active
              and (m.role in ('owner','manager') or leads.owner_membership_id = m.id))
);
```

Every tenant table gets an equivalent policy. The tests in the Lead Desk pack (`09-testing-and-acceptance.md`) extend to the new tables (`campaigns`, `ad_spend`).

## 6. Retention jobs

- `source_events` older than 90 days: delete.
- Leads `won`/`lost` with `updated_at` older than 24 months: anonymise the contact (name → null, phone → hash) unless linked to another open lead.
- Export bundles in Storage: delete after 7 days.
