-- CodeRoute : signalements d'erreurs sur les questions
-- Tout le monde (invité ou connecté) peut envoyer un signalement.
-- Personne ne peut les lire depuis l'appli : ils se consultent dans Supabase (Table Editor).

create table if not exists public.question_reports (
  id          bigint generated always as identity primary key,
  question_id text not null check (question_id ~ '^Q[0-9]{4,5}$'),
  reason      text not null check (reason in ('wrong_answer', 'unclear', 'image', 'outdated', 'typo', 'other')),
  message     text check (char_length(message) <= 1000),
  user_id     uuid references auth.users (id) on delete set null,
  bank_version text check (char_length(bank_version) <= 20),
  status      text not null default 'new' check (status in ('new', 'in_progress', 'fixed', 'rejected')),
  created_at  timestamptz not null default now()
);
create index if not exists question_reports_question_idx on public.question_reports (question_id);
create index if not exists question_reports_status_idx on public.question_reports (status);

alter table public.question_reports enable row level security;

drop policy if exists "reports_insert_anyone" on public.question_reports;
create policy "reports_insert_anyone" on public.question_reports for insert to anon, authenticated
  with check (
    status = 'new'
    and (user_id is null or user_id = (select auth.uid()))
  );
-- Aucune policy select/update/delete : lecture et traitement réservés au tableau de bord Supabase.
