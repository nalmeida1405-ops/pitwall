-- ================================================================
-- Pitwall — Supabase Migration 001
-- Complete database schema
-- Run via: supabase db push  OR  paste into Supabase SQL Editor
-- ================================================================

-- ── Extensions ───────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── Seasons ──────────────────────────────────────────────────
create table if not exists public.seasons (
  year          int primary key,
  is_current    boolean not null default false,
  created_at    timestamptz not null default now()
);

-- ── Meetings ─────────────────────────────────────────────────
create table if not exists public.meetings (
  meeting_key   bigint primary key,
  season_year   int not null references public.seasons(year) on delete cascade,
  grand_prix_name text not null,
  official_name   text not null,
  country_name    text not null,
  country_code    text not null,
  circuit_name    text not null,
  location        text not null,
  start_date      timestamptz not null,
  end_date        timestamptz not null,
  round_number    int not null,
  slug            text not null unique,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ── Sessions ─────────────────────────────────────────────────
create table if not exists public.sessions (
  session_key   bigint primary key,
  meeting_key   bigint not null references public.meetings(meeting_key) on delete cascade,
  session_name  text not null,
  session_type  text not null,
  date_start    timestamptz not null,
  date_end      timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ── Drivers ──────────────────────────────────────────────────
create table if not exists public.drivers (
  driver_number   int primary key,
  full_name       text not null,
  first_name      text not null,
  last_name       text not null,
  broadcast_name  text not null,
  name_acronym    text not null,
  team_name       text not null,
  country_code    text not null,
  headshot_url    text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ── Teams ────────────────────────────────────────────────────
create table if not exists public.teams (
  team_name   text primary key,
  slug        text not null unique,
  team_colour text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── Profiles (extends auth.users) ───────────────────────────
create table if not exists public.profiles (
  id                    uuid primary key references auth.users(id) on delete cascade,
  display_name          text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  onboarding_completed  boolean not null default false
);

-- Auto-create profile on new user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── User Dashboard Preferences ───────────────────────────────
create table if not exists public.user_dashboard_preferences (
  user_id                   uuid primary key references public.profiles(id) on delete cascade,
  theme                     text not null default 'system' check (theme in ('light', 'dark', 'system')),
  density                   text not null default 'comfortable' check (density in ('comfortable', 'compact')),
  layout_json               jsonb,
  visible_widgets           text[] not null default array[
    'upcoming_race','driver_standings','constructor_standings',
    'favorite_drivers','favorite_teams','latest_reports','recommended_reports','quick_links'
  ],
  default_season            int not null default 2025,
  glossary_tooltips_enabled boolean not null default true,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

-- Auto-create preferences row when profile is created
create or replace function public.handle_new_profile()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.user_dashboard_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_profile_created on public.profiles;
create trigger on_profile_created
  after insert on public.profiles
  for each row execute procedure public.handle_new_profile();

-- ── User Favorite Drivers ─────────────────────────────────────
create table if not exists public.user_favorite_drivers (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  driver_number int not null,
  created_at    timestamptz not null default now(),
  unique(user_id, driver_number)
);

-- ── User Favorite Teams ───────────────────────────────────────
create table if not exists public.user_favorite_teams (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  team_name  text not null,
  created_at timestamptz not null default now(),
  unique(user_id, team_name)
);

-- ── Race Reports ─────────────────────────────────────────────
create table if not exists public.race_reports (
  id                   uuid primary key default uuid_generate_v4(),
  meeting_key          bigint not null references public.meetings(meeting_key) on delete cascade,
  session_key          bigint not null references public.sessions(session_key) on delete cascade,
  season_year          int not null references public.seasons(year) on delete cascade,
  title                text not null,
  status               text not null default 'pending' check (status in ('pending','processing','ready','failed')),
  share_slug           text not null unique,
  public_share_enabled boolean not null default true,
  headline             text,
  subheadline          text,
  summary              text,
  report_json          jsonb,
  source_data_hash     text,
  ai_provider          text,
  ai_model             text,
  report_source        text check (report_source in ('ai', 'fallback')),
  generated_at         timestamptz,
  error_message        text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

-- ── Report Bookmarks ─────────────────────────────────────────
create table if not exists public.report_bookmarks (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  report_id  uuid not null references public.race_reports(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, report_id)
);

-- ── Job Runs ─────────────────────────────────────────────────
create table if not exists public.job_runs (
  id            uuid primary key default uuid_generate_v4(),
  job_type      text not null,
  meeting_key   bigint,
  session_key   bigint,
  status        text not null default 'started' check (status in ('started','success','failed')),
  attempt_count int not null default 1,
  log_json      jsonb,
  error_message text,
  started_at    timestamptz not null default now(),
  finished_at   timestamptz
);

-- ── Glossary Terms ───────────────────────────────────────────
create table if not exists public.glossary_terms (
  id               uuid primary key default uuid_generate_v4(),
  slug             text not null unique,
  term             text not null unique,
  short_definition text not null,
  long_definition  text not null,
  aliases          text[] not null default '{}',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ── Indexes ──────────────────────────────────────────────────
create index if not exists idx_meetings_season on public.meetings(season_year);
create index if not exists idx_meetings_slug on public.meetings(slug);
create index if not exists idx_sessions_meeting on public.sessions(meeting_key);
create index if not exists idx_sessions_type on public.sessions(session_type);
create index if not exists idx_race_reports_status on public.race_reports(status);
create index if not exists idx_race_reports_meeting on public.race_reports(meeting_key);
create index if not exists idx_race_reports_season on public.race_reports(season_year);
create index if not exists idx_race_reports_share_slug on public.race_reports(share_slug);
create index if not exists idx_report_bookmarks_user on public.report_bookmarks(user_id);
create index if not exists idx_user_fav_drivers_user on public.user_favorite_drivers(user_id);
create index if not exists idx_user_fav_teams_user on public.user_favorite_teams(user_id);
create index if not exists idx_job_runs_type_status on public.job_runs(job_type, status);
create index if not exists idx_glossary_slug on public.glossary_terms(slug);

-- ── Row Level Security ───────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.user_dashboard_preferences enable row level security;
alter table public.user_favorite_drivers enable row level security;
alter table public.user_favorite_teams enable row level security;
alter table public.report_bookmarks enable row level security;
alter table public.race_reports enable row level security;
alter table public.seasons enable row level security;
alter table public.meetings enable row level security;
alter table public.sessions enable row level security;
alter table public.drivers enable row level security;
alter table public.teams enable row level security;
alter table public.glossary_terms enable row level security;
alter table public.job_runs enable row level security;

-- Profiles: users can only see/edit their own
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- Dashboard preferences: own only
create policy "prefs_select_own" on public.user_dashboard_preferences
  for select using (auth.uid() = user_id);
create policy "prefs_insert_own" on public.user_dashboard_preferences
  for insert with check (auth.uid() = user_id);
create policy "prefs_update_own" on public.user_dashboard_preferences
  for update using (auth.uid() = user_id);

-- Favorite drivers: own only
create policy "fav_drivers_select_own" on public.user_favorite_drivers
  for select using (auth.uid() = user_id);
create policy "fav_drivers_insert_own" on public.user_favorite_drivers
  for insert with check (auth.uid() = user_id);
create policy "fav_drivers_delete_own" on public.user_favorite_drivers
  for delete using (auth.uid() = user_id);

-- Favorite teams: own only
create policy "fav_teams_select_own" on public.user_favorite_teams
  for select using (auth.uid() = user_id);
create policy "fav_teams_insert_own" on public.user_favorite_teams
  for insert with check (auth.uid() = user_id);
create policy "fav_teams_delete_own" on public.user_favorite_teams
  for delete using (auth.uid() = user_id);

-- Bookmarks: own only
create policy "bookmarks_select_own" on public.report_bookmarks
  for select using (auth.uid() = user_id);
create policy "bookmarks_insert_own" on public.report_bookmarks
  for insert with check (auth.uid() = user_id);
create policy "bookmarks_delete_own" on public.report_bookmarks
  for delete using (auth.uid() = user_id);

-- Race reports: public can read ready + public_share_enabled reports
create policy "reports_select_public" on public.race_reports
  for select using (status = 'ready' and public_share_enabled = true);
create policy "reports_select_authed" on public.race_reports
  for select using (auth.uid() is not null and status = 'ready');

-- Public reference tables: everyone can read
create policy "seasons_select_all" on public.seasons
  for select using (true);
create policy "meetings_select_all" on public.meetings
  for select using (true);
create policy "sessions_select_all" on public.sessions
  for select using (true);
create policy "drivers_select_all" on public.drivers
  for select using (true);
create policy "teams_select_all" on public.teams
  for select using (true);
create policy "glossary_select_all" on public.glossary_terms
  for select using (true);

-- Job runs: no direct client access (service role only)
create policy "job_runs_no_client_access" on public.job_runs
  for select using (false);
