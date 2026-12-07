-- Management system: pipeline, clients, sites, staff, quotes, agreements, visits, invoices, issues, notes, activity, settings.
alter table leads add column if not exists updated_at timestamptz;
alter table leads add column if not exists company text;
alter table leads add column if not exists assigned_to uuid;
alter table leads add column if not exists next_action_at timestamptz;
alter table leads add column if not exists next_action text;
alter table leads add column if not exists client_id uuid;
alter table leads add column if not exists lost_reason text;
alter table leads add column if not exists value_monthly numeric;
alter table leads drop constraint if exists leads_status_check;
alter table leads add constraint leads_status_check check (status in ('new','contacted','walkthrough','quoted','won','lost'));

alter table bookings add column if not exists client_id uuid;
alter table bookings add column if not exists outcome text;
alter table bookings add column if not exists assigned_to uuid;
alter table bookings drop constraint if exists bookings_status_check;
alter table bookings add constraint bookings_status_check check (status in ('confirmed','cancelled','completed','no_show'));
alter table bookings drop constraint if exists bookings_kind_check;

create table if not exists clients (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  name text not null, contact_name text not null, email text not null, phone text, billing_address text, billing_email text, notes text,
  status text not null default 'prospect' check (status in ('prospect','active','paused','churned')),
  portal_token text not null unique, lead_id uuid, source text, payment_terms_days int, language text not null default 'fr'
);
create table if not exists sites (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  client_id uuid not null references clients(id) on delete cascade, name text not null, address text not null, service text not null,
  sqft int, access_notes text, contact_name text, contact_phone text, floors int, active boolean not null default true
);
create table if not exists staff (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  name text not null, phone text, email text, role text not null check (role in ('owner','manager','cleaner')),
  pin_hash text, active boolean not null default true, color text not null default '#0f1424', notes text
);
create table if not exists quotes (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  number text not null unique, client_id uuid not null references clients(id) on delete cascade, site_id uuid not null references sites(id) on delete cascade, lead_id uuid,
  service text not null, frequency_label text not null, days jsonb not null default '[]', start_time text not null, duration_h numeric not null, visits_per_month numeric not null,
  per_visit numeric not null, monthly numeric not null, billing text not null check (billing in ('per_visit','monthly')), tasks jsonb not null default '[]', notes text, internal_notes text,
  status text not null default 'draft' check (status in ('draft','sent','accepted','declined','expired')), valid_until date not null, sent_at timestamptz, accepted_at timestamptz, declined_reason text, contract_id uuid
);
create table if not exists contracts (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  client_id uuid not null references clients(id) on delete cascade, site_id uuid not null references sites(id) on delete cascade, quote_id uuid, service text not null,
  days jsonb not null default '[]', start_time text not null, duration_h numeric not null, staff_ids jsonb not null default '[]',
  per_visit numeric not null, monthly numeric not null, billing text not null check (billing in ('per_visit','monthly')), tasks jsonb not null default '[]',
  start_date date not null, end_date date, status text not null default 'active' check (status in ('active','paused','ended')), notes text, frequency_label text not null
);
create table if not exists visits (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  contract_id uuid references contracts(id) on delete set null, client_id uuid not null references clients(id) on delete cascade, site_id uuid not null references sites(id) on delete cascade,
  date date not null, start text not null, "end" text not null, staff_ids jsonb not null default '[]',
  status text not null default 'scheduled' check (status in ('scheduled','in_progress','done','missed','cancelled')),
  tasks jsonb not null default '[]', photos jsonb not null default '[]', notes text, started_at timestamptz, completed_at timestamptz, report_sent_at timestamptz, rating int, one_off boolean not null default false, label text
);
create unique index if not exists visits_contract_date_idx on visits(contract_id, date) where contract_id is not null;
create index if not exists visits_date_idx on visits(date);
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  number text not null unique, client_id uuid not null references clients(id) on delete cascade, period_start date not null, period_end date not null,
  lines jsonb not null default '[]', subtotal numeric not null, gst numeric not null, qst numeric not null, total numeric not null,
  status text not null default 'draft' check (status in ('draft','sent','paid','overdue','void')), due_date date not null, issued_at timestamptz, paid_at timestamptz, notes text, credit numeric
);
create table if not exists issues (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  client_id uuid not null references clients(id) on delete cascade, site_id uuid, visit_id uuid, title text not null, description text,
  status text not null default 'open' check (status in ('open','in_progress','fixed','credited','dismissed')),
  reported_at timestamptz not null default now(), due_at timestamptz not null, resolved_at timestamptz, resolution text, reported_by text not null default 'office'
);
create table if not exists notes (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  entity_type text not null, entity_id uuid not null, body text not null, author text not null
);
create index if not exists notes_entity_idx on notes(entity_type, entity_id);
create table if not exists events (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz,
  type text not null, entity_type text not null, entity_id uuid, summary text not null, actor text not null
);
create table if not exists settings (
  id text primary key, created_at timestamptz not null default now(), updated_at timestamptz,
  company_name text not null, company_address text not null, company_phone text not null, company_email text not null, neq text, gst_number text, qst_number text,
  gst_rate numeric not null default 5, qst_rate numeric not null default 9.975, payment_terms_days int not null default 30, quote_validity_days int not null default 30, reminder_hours_before int not null default 24,
  quote_prefix text not null default 'SOU', invoice_prefix text not null default 'FAC', seq_quote int not null default 0, seq_invoice int not null default 0, default_start_time text not null default '18:00', report_footer text
);
alter table clients enable row level security; alter table sites enable row level security; alter table staff enable row level security; alter table quotes enable row level security;
alter table contracts enable row level security; alter table visits enable row level security; alter table invoices enable row level security; alter table issues enable row level security;
alter table notes enable row level security; alter table events enable row level security; alter table settings enable row level security;
-- Only the service role (server) reads and writes these tables.
