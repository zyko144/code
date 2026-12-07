-- Drivo : profils, amis + classement, transfert de progression, espace admin
-- Toutes les lectures « croisées » passent par des fonctions SECURITY DEFINER qui ne renvoient que des chiffres agrégés.

-- 0) Résumé d'une progression (JSON de user_progress.data)
create or replace function public.progress_summary(d jsonb, out seen int, out rate int, out week int, out today_n int, out best_exam int, out exams int, out exams_ok int, out series int, out streak int)
language plpgsql stable as $$
declare ok int := 0; ko int := 0; k text; v jsonb; day date := current_date;
begin
  seen := 0; week := 0; today_n := 0; streak := 0;
  for k, v in select * from jsonb_each(coalesce(d->'att', '{}'::jsonb)) loop
    seen := seen + 1; ok := ok + coalesce((v->>'ok')::int, 0); ko := ko + coalesce((v->>'ko')::int, 0);
  end loop;
  rate := case when ok + ko > 0 then round(100.0 * ok / (ok + ko)) else 0 end;
  select coalesce(sum((e.value)::text::int), 0) into week from jsonb_each(coalesce(d->'days', '{}'::jsonb)) e where e.key >= to_char(current_date - 6, 'YYYY-MM-DD');
  today_n := coalesce((d->'days'->>to_char(current_date, 'YYYY-MM-DD'))::int, 0);
  select coalesce(max((x->>'score')::int), 0), count(*), count(*) filter (where (x->>'passed')::boolean) into best_exam, exams, exams_ok from jsonb_array_elements(coalesce(d->'exams', '[]'::jsonb)) x;
  series := coalesce((d->>'series')::int, 0);
  if coalesce((d->'days'->>to_char(day, 'YYYY-MM-DD'))::int, 0) = 0 then day := day - 1; end if;
  while coalesce((d->'days'->>to_char(day, 'YYYY-MM-DD'))::int, 0) > 0 and streak < 2000 loop streak := streak + 1; day := day - 1; end loop;
end $$;

-- 1) Profils (pseudo + code ami)
create table if not exists public.profiles (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  pseudo      text not null default 'Élève' check (char_length(pseudo) between 2 and 24),
  friend_code text not null unique,
  created_at  timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.profile_me()
returns table(pseudo text, friend_code text) language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from profiles p where p.user_id = auth.uid()) then
    loop
      c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
      exit when length(c) = 6 and not exists (select 1 from profiles p where p.friend_code = c);
    end loop;
    insert into profiles(user_id, friend_code) values (auth.uid(), c);
  end if;
  return query select p.pseudo, p.friend_code from profiles p where p.user_id = auth.uid();
end $$;

create or replace function public.profile_set_pseudo(p_pseudo text)
returns void language sql security definer set search_path = public as $$
  update profiles set pseudo = left(btrim(p_pseudo), 24) where user_id = auth.uid() and char_length(btrim(p_pseudo)) >= 2;
$$;

-- 2) Amis
create table if not exists public.friendships (
  user_id   uuid not null references auth.users (id) on delete cascade,
  friend_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);
alter table public.friendships enable row level security;
revoke all on public.friendships from anon, authenticated;

create or replace function public.friend_add(p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare f uuid; n int;
begin
  if auth.uid() is null then return 'auth'; end if;
  select user_id into f from profiles where friend_code = upper(btrim(p_code));
  if f is null then return 'unknown'; end if;
  if f = auth.uid() then return 'self'; end if;
  select count(*) into n from friendships where user_id = auth.uid();
  if n >= 50 then return 'full'; end if;
  insert into friendships(user_id, friend_id) values (auth.uid(), f), (f, auth.uid()) on conflict do nothing;
  return 'ok';
end $$;

create or replace function public.friend_remove(p_user uuid)
returns void language sql security definer set search_path = public as $$
  delete from friendships where (user_id = auth.uid() and friend_id = p_user) or (user_id = p_user and friend_id = auth.uid());
$$;

create or replace function public.friends_board()
returns table(user_id uuid, pseudo text, is_me boolean, week int, today_n int, seen int, rate int, best_exam int, streak int, last_active timestamptz)
language sql security definer set search_path = public as $$
  with ids as (select auth.uid() as id union select friend_id from friendships where friendships.user_id = auth.uid())
  select i.id, coalesce(p.pseudo, 'Élève'), i.id = auth.uid(), s.week, s.today_n, s.seen, s.rate, s.best_exam, s.streak, up.updated_at
  from ids i
  left join profiles p on p.user_id = i.id
  left join user_progress up on up.user_id = i.id
  cross join lateral progress_summary(coalesce(up.data, '{}'::jsonb)) s
  where auth.uid() is not null
  order by s.week desc, s.seen desc;
$$;

-- 3) Transfert de progression sans compte (code valable 30 minutes, utilisable une fois)
create table if not exists public.transfers (
  code       text primary key,
  data       jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.transfers enable row level security;
revoke all on public.transfers from anon, authenticated;

create or replace function public.transfer_put(p_data jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if pg_column_size(p_data) > 2000000 then raise exception 'too large'; end if;
  delete from transfers where created_at < now() - interval '30 minutes';
  loop
    c := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    exit when length(c) = 8 and not exists (select 1 from transfers t where t.code = c);
  end loop;
  insert into transfers(code, data) values (c, p_data);
  return c;
end $$;

create or replace function public.transfer_take(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d jsonb;
begin
  delete from transfers where code = upper(btrim(p_code)) and created_at > now() - interval '30 minutes' returning data into d;
  return d;
end $$;

-- 4) Espace admin
create table if not exists public.admins (user_id uuid primary key references auth.users (id) on delete cascade);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.admin_is()
returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create or replace function public.admin_members()
returns table(user_id uuid, email text, pseudo text, created_at timestamptz, last_sign_in timestamptz, last_active timestamptz,
              seen int, rate int, week int, today_n int, best_exam int, exams int, exams_ok int, series int, streak int)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then raise exception 'forbidden'; end if;
  return query
  select u.id, u.email::text, p.pseudo, u.created_at, u.last_sign_in_at, up.updated_at,
         s.seen, s.rate, s.week, s.today_n, s.best_exam, s.exams, s.exams_ok, s.series, s.streak
  from auth.users u
  left join public.profiles p on p.user_id = u.id
  left join public.user_progress up on up.user_id = u.id
  cross join lateral public.progress_summary(coalesce(up.data, '{}'::jsonb)) s
  order by coalesce(up.updated_at, u.created_at) desc;
end $$;

create or replace function public.admin_reports()
returns table(id bigint, question_id text, reason text, message text, status text, created_at timestamptz, email text)
language plpgsql security definer set search_path = public, auth as $$
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then raise exception 'forbidden'; end if;
  return query select r.id, r.question_id, r.reason, r.message, r.status, r.created_at, u.email::text
  from public.question_reports r left join auth.users u on u.id = r.user_id order by r.created_at desc limit 300;
end $$;

create or replace function public.admin_report_status(p_id bigint, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from admins a where a.user_id = auth.uid()) then raise exception 'forbidden'; end if;
  update question_reports set status = p_status where id = p_id;
end $$;

revoke execute on function public.progress_summary(jsonb) from anon, authenticated, public;
grant execute on function public.profile_me(), public.profile_set_pseudo(text), public.friend_add(text), public.friend_remove(uuid), public.friends_board(),
  public.admin_is(), public.admin_members(), public.admin_reports(), public.admin_report_status(bigint, text) to authenticated;
grant execute on function public.transfer_put(jsonb), public.transfer_take(text) to anon, authenticated;

-- Exécutée le 07/12/2026. Droits admin (à lancer par le propriétaire) :
-- insert into public.admins select id from auth.users where email = '<e-mail du propriétaire>' on conflict do nothing;
