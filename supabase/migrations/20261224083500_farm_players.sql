create table public.farm_players (
 id uuid primary key default gen_random_uuid(),
 display_name text not null check (char_length(display_name) between 2 and 24),
 name_key text not null unique,
 token_hash text not null unique check (char_length(token_hash)=64),
 state jsonb not null,
 revision bigint not null default 0,
 score integer not null default 0 check (score>=0),
 cities integer not null default 1 check (cities between 1 and 20),
 xp bigint not null default 0 check (xp>=0),
 total_orders bigint not null default 0 check (total_orders>=0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 last_action_at timestamptz
);
alter table public.farm_players enable row level security;
revoke all on public.farm_players from public, anon, authenticated;
grant select,insert,update,delete on public.farm_players to service_role;
create index farm_players_rank_idx on public.farm_players (score desc,cities desc,xp desc,created_at asc);
create table public.farm_registration_limits (
 bucket text primary key, registrations integer not null default 1, expires_at timestamptz not null
);
alter table public.farm_registration_limits enable row level security;
revoke all on public.farm_registration_limits from public, anon, authenticated;
grant select,insert,update,delete on public.farm_registration_limits to service_role;
create or replace function public.consume_farm_registration(p_bucket text,p_expires timestamptz)
returns boolean language sql security invoker set search_path = public, pg_temp
as $$
  insert into public.farm_registration_limits(bucket,registrations,expires_at)
  values(p_bucket,1,p_expires)
  on conflict(bucket) do update set registrations=farm_registration_limits.registrations+1
  returning registrations<=5;
$$;
revoke all on function public.consume_farm_registration(text,timestamptz) from public,anon,authenticated;
grant execute on function public.consume_farm_registration(text,timestamptz) to service_role;
