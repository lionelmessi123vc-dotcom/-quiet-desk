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

-- Quiet Desk owner analytics: PRIVACY-SAFE AGGREGATES ONLY.
-- No question text, names, emails, or IP addresses. visitor_hash is a
-- salted hash of a random id + date, only to count visitors per day.
-- Written/read ONLY by api/analytics.js with the service-role key
-- (server-side). RLS is on with NO public policies, so the anon key
-- in the browser can never read or write these tables.
create table if not exists public.analytics_events (
  id           bigint generated always as identity primary key,
  day          date not null default current_date,
  event        text not null,
  subject      text,
  feature      text,
  plan         text,
  mode         text,
  visitor_hash text,
  created_at   timestamptz not null default now()
);
create index if not exists analytics_events_day_idx on public.analytics_events (day);
create index if not exists analytics_events_event_idx on public.analytics_events (event);
alter table public.analytics_events enable row level security;

-- Tracker share links: owner creates a link, viewer requests access
-- with a 6-digit code, owner approves/denies, owner can revoke the
-- share or any approved viewer. Only token/code HASHES are stored.
create table if not exists public.analytics_shares (
  id          uuid primary key default gen_random_uuid(),
  label       text not null default 'Tracker share',
  token_hash  text not null,
  expires_at  timestamptz,
  revoked_at  timestamptz,
  created_at  timestamptz not null default now()
);
alter table public.analytics_shares enable row level security;

create table if not exists public.analytics_share_requests (
  id                uuid primary key default gen_random_uuid(),
  share_id          uuid not null references public.analytics_shares (id) on delete cascade,
  viewer_name       text not null default 'Viewer',
  code_hash         text not null,
  status            text not null default 'pending'
                    check (status in ('pending','approved','denied','revoked')),
  viewer_token_hash text,
  expires_at        timestamptz,
  decided_at        timestamptz,
  created_at        timestamptz not null default now()
);
create index if not exists analytics_share_requests_share_idx
  on public.analytics_share_requests (share_id, status);
alter table public.analytics_share_requests enable row level security;

-- Optional housekeeping (run manually now and then):
-- delete from public.analytics_events where day < current_date - 180;
