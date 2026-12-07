-- Notifications push de rappel (Drivo)
-- Les abonnements ne sont jamais lisibles par l'appli : seules des fonctions SECURITY DEFINER y touchent.
create table if not exists public.push_subscriptions (
  endpoint   text primary key,
  sub        jsonb not null,
  hour       smallint not null default 18 check (hour between 0 and 23),
  last_day   date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

create table if not exists public.push_config (id int primary key default 1 check (id = 1), secret text not null);
alter table public.push_config enable row level security;
revoke all on public.push_config from anon, authenticated;

-- Abonner / mettre à jour l'heure
create or replace function public.push_upsert(p_endpoint text, p_sub jsonb, p_hour int)
returns void language sql security definer set search_path = public as $$
  insert into push_subscriptions(endpoint, sub, hour) values (p_endpoint, p_sub, greatest(0, least(23, p_hour)))
  on conflict (endpoint) do update set sub = excluded.sub, hour = excluded.hour, updated_at = now();
$$;
-- Signaler qu'on a déjà révisé aujourd'hui (pas de rappel ce jour-là)
create or replace function public.push_touch(p_endpoint text, p_day date)
returns void language sql security definer set search_path = public as $$
  update push_subscriptions set last_day = p_day, updated_at = now() where endpoint = p_endpoint;
$$;
-- Se désabonner
create or replace function public.push_delete(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from push_subscriptions where endpoint = p_endpoint;
$$;
-- Liste des abonnés à prévenir : réservé au serveur (secret)
create or replace function public.push_due(p_secret text, p_hour int, p_day date)
returns table(endpoint text, sub jsonb) language sql security definer set search_path = public as $$
  select s.endpoint, s.sub from push_subscriptions s
  where exists (select 1 from push_config c where c.secret = p_secret)
    and s.hour = p_hour and (s.last_day is null or s.last_day < p_day);
$$;
grant execute on function public.push_upsert(text, jsonb, int), public.push_touch(text, date), public.push_delete(text), public.push_due(text, int, date) to anon, authenticated;
-- Le secret est inséré séparément (non versionné) :
-- insert into push_config(id, secret) values (1, '<PUSH_SECRET>') on conflict (id) do update set secret = excluded.secret;
