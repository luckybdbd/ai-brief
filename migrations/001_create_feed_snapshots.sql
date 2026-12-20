create table if not exists feed_snapshots (
  id text primary key,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
