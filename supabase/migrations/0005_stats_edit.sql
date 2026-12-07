-- Drivo : statistiques par question (questions pièges), corrections de questions depuis l'admin, activité quotidienne

-- 1) Taux d'échec par question, agrégé sur tous les comptes (aucune donnée personnelle renvoyée)
create or replace function public.question_stats()
returns table(id text, n int, ko int) language sql stable security definer set search_path = public as $$
  select e.key, sum(coalesce((e.value->>'n')::int, 0))::int, sum(coalesce((e.value->>'ko')::int, 0))::int
  from user_progress up cross join lateral jsonb_each(coalesce(up.data->'att', '{}'::jsonb)) e
  where jsonb_typeof(e.value) = 'object'
  group by e.key;
$$;
grant execute on function public.question_stats() to anon, authenticated;

-- 2) Corrections de questions faites depuis l'espace admin (appliquées par l'appli au chargement)
create table if not exists public.question_overrides (
  id         text primary key check (id ~ '^Q[0-9]{4,5}$'),
  q          text not null check (char_length(q) between 5 and 600),
  a          jsonb not null,
  c          jsonb not null,
  e          text not null check (char_length(e) between 5 and 2000),
  tip        text check (char_length(tip) <= 600),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);
alter table public.question_overrides enable row level security;
drop policy if exists "overrides_read" on public.question_overrides;
create policy "overrides_read" on public.question_overrides for select to anon, authenticated using (true);

create or replace function public.admin_question_save(p_id text, p_q text, p_a jsonb, p_c jsonb, p_e text, p_tip text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from admins where user_id = auth.uid()) then raise exception 'forbidden'; end if;
  if jsonb_typeof(p_a) <> 'array' or jsonb_array_length(p_a) < 2 or jsonb_array_length(p_a) > 6 then raise exception 'answers'; end if;
  if jsonb_typeof(p_c) <> 'array' or jsonb_array_length(p_c) < 1 or jsonb_array_length(p_c) >= jsonb_array_length(p_a) then raise exception 'correct'; end if;
  insert into question_overrides(id, q, a, c, e, tip, updated_at, updated_by) values (p_id, btrim(p_q), p_a, p_c, btrim(p_e), nullif(btrim(coalesce(p_tip, '')), ''), now(), auth.uid())
  on conflict (id) do update set q = excluded.q, a = excluded.a, c = excluded.c, e = excluded.e, tip = excluded.tip, updated_at = now(), updated_by = auth.uid();
end $$;

create or replace function public.admin_question_reset(p_id text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from admins where user_id = auth.uid()) then raise exception 'forbidden'; end if;
  delete from question_overrides where id = p_id;
end $$;

-- 3) Activité quotidienne (admin) : inscriptions, membres actifs, questions faites
create or replace function public.admin_activity(p_days int default 30)
returns table(day date, signups int, actives int, questions int)
language plpgsql security definer set search_path = public, auth as $$
#variable_conflict use_column
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then raise exception 'forbidden'; end if;
  return query
  with d as (select generate_series(current_date - (p_days - 1), current_date, interval '1 day')::date as day),
  act as (
    select (e.key)::date as day, count(*)::int as actives, sum((e.value)::text::int)::int as questions
    from public.user_progress up cross join lateral jsonb_each(coalesce(up.data->'days', '{}'::jsonb)) e
    where e.key ~ '^\d{4}-\d{2}-\d{2}$' and jsonb_typeof(e.value) = 'number' and (e.value)::text::int > 0
      and e.key >= to_char(current_date - (p_days - 1), 'YYYY-MM-DD')
    group by 1),
  su as (select u.created_at::date as day, count(*)::int as signups from auth.users u group by 1)
  select d.day, coalesce(su.signups, 0), coalesce(act.actives, 0), coalesce(act.questions, 0)
  from d left join act on act.day = d.day left join su on su.day = d.day order by d.day;
end $$;

grant execute on function public.admin_question_save(text, text, jsonb, jsonb, text, text), public.admin_question_reset(text), public.admin_activity(int) to authenticated;
