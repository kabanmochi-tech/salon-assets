create table if not exists app_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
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
  created_at timestamptz not null default now(),
  constraint applications_plan_check check (plan in ('pack', 'fullset')),
  constraint applications_entity_check check (entity_type in ('individual', 'corporation')),
  constraint applications_payment_check check (payment_method in ('bank', 'card')),
  constraint applications_status_check check (
    status in ('received', 'awaiting_payment', 'paid', 'in_progress', 'done')
  )
);

create index if not exists applications_created_at_idx on applications (created_at desc);
