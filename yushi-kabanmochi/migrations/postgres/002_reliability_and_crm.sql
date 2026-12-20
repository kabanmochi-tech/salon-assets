-- 002: notification reliability, auto-reply tracking, CRM fields, audit log, durable rate limits.
-- Additive and idempotent: safe to run on a database that already holds applications.
-- Rows that existed before this migration keep NULL delivery statuses ("no record").

alter table applications add column if not exists idempotency_key text;
alter table applications add column if not exists updated_at timestamptz;

alter table applications add column if not exists admin_note text;
alter table applications add column if not exists invoice_sent_at date;
alter table applications add column if not exists paid_at date;
alter table applications add column if not exists materials_received_at date;

alter table applications add column if not exists webhook_status text;
alter table applications add column if not exists webhook_attempts integer not null default 0;
alter table applications add column if not exists webhook_last_http_status integer;
alter table applications add column if not exists webhook_last_error text;
alter table applications add column if not exists webhook_last_attempt_at timestamptz;
alter table applications add column if not exists webhook_notified_at timestamptz;

alter table applications add column if not exists autoreply_status text;
alter table applications add column if not exists autoreply_attempts integer not null default 0;
alter table applications add column if not exists autoreply_last_error text;
alter table applications add column if not exists autoreply_last_attempt_at timestamptz;
alter table applications add column if not exists autoreply_sent_at timestamptz;

alter table applications add column if not exists delivery_claimed_at timestamptz;

-- New rows start as "pending"; the columns were added without a default on purpose,
-- so that existing rows stay NULL.
alter table applications alter column webhook_status set default 'pending';
alter table applications alter column autoreply_status set default 'pending';
alter table applications alter column delivery_claimed_at set default now();

create unique index if not exists applications_idempotency_key_idx
  on applications (idempotency_key) where idempotency_key is not null;
create index if not exists applications_email_created_idx on applications (email, created_at desc);
create index if not exists applications_status_idx on applications (status);

create table if not exists application_events (
  id bigserial primary key,
  application_id text references applications (id) on delete cascade,
  kind text not null,
  detail text,
  created_at timestamptz not null default now()
);
create index if not exists application_events_app_idx on application_events (application_id, created_at desc);
create index if not exists application_events_kind_idx on application_events (kind, created_at desc);

create table if not exists rate_limits (
  key text primary key,
  count integer not null,
  reset_at timestamptz not null
);
