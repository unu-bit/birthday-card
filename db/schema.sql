create table if not exists rsvps (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique,
  name text not null,
  attending boolean not null,
  adults smallint not null default 0 check (adults between 0 and 20),
  children smallint not null default 0 check (children between 0 and 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists wishes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  message text not null,
  photo_url text,
  created_at timestamptz not null default now()
);
create index if not exists wishes_created_at on wishes (created_at desc);

create table if not exists rate_limits (
  key text primary key,
  hits integer not null default 1,
  started_at timestamptz not null default now()
);
