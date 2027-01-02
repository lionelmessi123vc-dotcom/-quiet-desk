-- Quiet Desk student accounts: one row per student holding their whole
-- desk (profile, settings, conversations, flashcards; progress + streak
-- derive from those) as jsonb. Run this once in the Supabase dashboard:
-- SQL Editor -> New query -> paste -> Run. Safe to re-run.

create table if not exists public.user_data (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

-- Each student can read/write ONLY their own row. The anon key in the
-- browser is safe because of these policies. Never expose service_role.
drop policy if exists "own row select" on public.user_data;
create policy "own row select" on public.user_data
  for select using (auth.uid() = user_id);

drop policy if exists "own row insert" on public.user_data;
create policy "own row insert" on public.user_data
  for insert with check (auth.uid() = user_id);

drop policy if exists "own row update" on public.user_data;
create policy "own row update" on public.user_data
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own row delete" on public.user_data;
create policy "own row delete" on public.user_data
  for delete using (auth.uid() = user_id);

-- Required table privileges (RLS above still limits each user to their own row).
grant select, insert, update, delete on public.user_data to authenticated;
