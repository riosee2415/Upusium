-- Upusium schema
create extension if not exists "pgcrypto";

create table if not exists rounds (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  event_date  timestamptz,
  location    text,
  capacity    integer not null check (capacity > 0),
  deadline    timestamptz not null,
  is_active   boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists applications (
  id               uuid primary key default gen_random_uuid(),
  round_id         uuid not null references rounds(id) on delete cascade,
  email            text not null,
  nickname         text not null,
  job              text,
  food_restriction text,
  reason           text not null,
  status           text not null default 'pending'
                   check (status in ('pending','selected','notified')),
  created_at       timestamptz not null default now(),
  unique (round_id, email)
);

create index if not exists idx_applications_round on applications(round_id);
