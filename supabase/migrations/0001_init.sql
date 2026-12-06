-- CodeRoute : schéma initial
-- À exécuter une fois dans Supabase > SQL Editor (ou via `supabase db push`).

-- 1) Progression des utilisateurs (une ligne par compte, données au format JSON)
create table if not exists public.user_progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.user_progress enable row level security;

drop policy if exists "progress_select_own" on public.user_progress;
drop policy if exists "progress_insert_own" on public.user_progress;
drop policy if exists "progress_update_own" on public.user_progress;
drop policy if exists "progress_delete_own" on public.user_progress;
create policy "progress_select_own" on public.user_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress_insert_own" on public.user_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress_update_own" on public.user_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "progress_delete_own" on public.user_progress for delete to authenticated using ((select auth.uid()) = user_id);

-- 2) Banque de questions (lecture publique des questions publiées, écriture réservée à l'admin)
create table if not exists public.categories (
  id       smallint primary key,
  slug     text unique not null,
  name     text not null,
  position smallint not null
);
create table if not exists public.questions (
  id                text primary key,              -- ex. Q0001
  category_id       smallint not null references public.categories (id),
  subcategory       text not null,
  difficulty        smallint not null check (difficulty between 1 and 3),
  question_text     text not null,
  answers           jsonb not null,                -- ["réponse A", "réponse B", ...]
  correct_answers   smallint[] not null check (cardinality(correct_answers) >= 1),
  explanation       text not null,
  tip               text,
  image_key         text,                          -- visuel SVG intégré (panneau, scène)
  image_url         text,                          -- photo éventuelle
  validation_status text not null default 'to_review'
                    check (validation_status in ('draft','to_review','verified','published','to_fix','archived')),
  bank_version      text not null,
  updated_at        timestamptz not null default now()
);
create index if not exists questions_category_idx on public.questions (category_id);
create index if not exists questions_status_idx on public.questions (validation_status);
alter table public.categories enable row level security;
alter table public.questions  enable row level security;
drop policy if exists "categories_read" on public.categories;
drop policy if exists "questions_read_published" on public.questions;
create policy "categories_read" on public.categories for select to anon, authenticated using (true);
create policy "questions_read_published" on public.questions for select to anon, authenticated
  using (validation_status in ('verified', 'published', 'to_review'));
