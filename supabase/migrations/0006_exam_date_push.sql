-- Drivo : rappel la veille de l'examen et lendemain (« note ton résultat »)
alter table public.push_subscriptions add column if not exists exam_date date;

create or replace function public.push_set_exam(p_endpoint text, p_date date)
returns void language sql security definer set search_path = public as $$
  update push_subscriptions set exam_date = p_date, updated_at = now() where endpoint = p_endpoint;
$$;

-- p_kind = 'veille' (examen demain) ou 'lendemain' (examen hier) ; réservé au serveur (secret)
create or replace function public.push_exam_due(p_secret text, p_day date, p_kind text)
returns table(endpoint text, sub jsonb) language sql security definer set search_path = public as $$
  select s.endpoint, s.sub from push_subscriptions s
  where exists (select 1 from push_config c where c.secret = p_secret)
    and s.exam_date = case when p_kind = 'veille' then p_day + 1 else p_day - 1 end;
$$;
grant execute on function public.push_set_exam(text, date), public.push_exam_due(text, date, text) to anon, authenticated;
