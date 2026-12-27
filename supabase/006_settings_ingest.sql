-- Settings, encrypted API keys, ingestion run log, test-data flag. Safe to re-run.

-- Sources and import columns (same as 004, repeated so this file stands alone)
create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  url text,
  licence text,
  attribution text,
  storage_mode text not null default 'full_copy' check (storage_mode in ('full_copy','metadata_only','live')),
  approved boolean not null default false,
  created_at timestamptz default now()
);
alter table sources enable row level security;
drop policy if exists "signed-in read sources" on sources;
create policy "signed-in read sources" on sources for select to authenticated using (true);
grant select on sources to authenticated;
grant all on sources to service_role;
alter table judgments add column if not exists source_id uuid references sources;
alter table judgments add column if not exists source_url text;
alter table judgments add column if not exists content_hash text unique;
alter table judgments add column if not exists needs_review boolean not null default false;

-- Courts outside Nigeria, and a flag that marks test records so they can be purged
alter table judgments add column if not exists jurisdiction text not null default 'NG';
alter table judgments add column if not exists is_test boolean not null default false;
alter table judgments drop constraint if exists judgments_court_check;
alter table judgments add constraint judgments_court_check check (court ~ '^[A-Z]{2,6}$');

-- Encrypted API keys, app settings and the ingestion log. Only the server (service role) can touch these.
create table if not exists api_credentials (
  provider text primary key,
  ciphertext text not null,
  last4 text not null,
  updated_by text,
  updated_at timestamptz not null default now()
);
create table if not exists app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
create table if not exists ingest_runs (
  id bigint generated always as identity primary key,
  connector text not null,
  status text not null,
  fetched int not null default 0,
  added int not null default 0,
  duplicates int not null default 0,
  invalid int not null default 0,
  errors jsonb not null default '[]'::jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  run_by text
);
alter table api_credentials enable row level security;
alter table app_settings enable row level security;
alter table ingest_runs enable row level security;
revoke all on api_credentials, app_settings, ingest_runs from anon, authenticated;
grant all on api_credentials, app_settings, ingest_runs to service_role;
grant usage, select on all sequences in schema public to service_role;
