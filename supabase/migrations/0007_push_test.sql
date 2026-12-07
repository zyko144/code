-- Drivo : envoi de test à tous les abonnés (réservé au serveur, protégé par le secret)
create or replace function public.push_all(p_secret text)
returns table(endpoint text, sub jsonb) language sql security definer set search_path = public as $$
  select s.endpoint, s.sub from push_subscriptions s
  where exists (select 1 from push_config c where c.secret = p_secret);
$$;
grant execute on function public.push_all(text) to anon, authenticated;
