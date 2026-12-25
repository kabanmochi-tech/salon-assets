-- D1 (SQLite) schema for 融資のかばんもち.
-- Combines the former Postgres migrations 001 and 002 into one fresh database.
-- Timestamps are ISO-8601 UTC text. Dates are YYYY-MM-DD text.

create table if not exists schema_migrations (
  name text primary key,
  applied_at text not null
);

create table if not exists app_settings (
  key text primary key,
  value text not null,
  updated_at text not null
);

create table if not exists applications (
  id text primary key,
  receipt_no text not null unique,
  plan text not null,
  price_ex integer not null,
  price_in integer not null,
  applicant_name text not null,
  email text not null,
  line_name text not null,
  entity_type text not null,
  payment_method text not null,
  consultation text,
  status text not null default 'received',
  created_at text not null,
  idempotency_key text,
  updated_at text,
  admin_note text,
  invoice_sent_at text,
  paid_at text,
  materials_received_at text,
  webhook_status text default 'pending',
  webhook_attempts integer not null default 0,
  webhook_last_http_status integer,
  webhook_last_error text,
  webhook_last_attempt_at text,
  webhook_notified_at text,
  autoreply_status text default 'pending',
  autoreply_attempts integer not null default 0,
  autoreply_last_error text,
  autoreply_last_attempt_at text,
  autoreply_sent_at text,
  delivery_claimed_at text,
  constraint applications_plan_check check (plan in ('pack', 'fullset')),
  constraint applications_entity_check check (entity_type in ('individual', 'corporation')),
  constraint applications_payment_check check (payment_method in ('bank', 'card')),
  constraint applications_status_check check (
    status in ('received', 'awaiting_payment', 'paid', 'in_progress', 'done')
  )
);

create index if not exists applications_created_at_idx on applications (created_at desc);
create unique index if not exists applications_idempotency_key_idx
  on applications (idempotency_key) where idempotency_key is not null;
create index if not exists applications_email_created_idx on applications (email, created_at desc);
create index if not exists applications_status_idx on applications (status);

create table if not exists application_events (
  id integer primary key autoincrement,
  application_id text references applications (id) on delete cascade,
  kind text not null,
  detail text,
  created_at text not null
);
create index if not exists application_events_app_idx on application_events (application_id, created_at desc);
create index if not exists application_events_kind_idx on application_events (kind, created_at desc);

create table if not exists rate_limits (
  key text primary key,
  count integer not null,
  reset_at text not null
);

insert or ignore into schema_migrations (name, applied_at)
values ('0001_init.sql', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
