-- ============================================================================
-- お父さんもひとりの人間 — Supabase schema (Phase 2)
--
-- How to apply: Supabase dashboard -> SQL Editor -> paste this whole file
-- -> Run. Safe to re-run (tables/policies are created if missing; policies
-- are dropped and recreated).
--
-- !!! STARTER POLICIES — tighten before real launch !!!
-- The RLS policies below are deliberately permissive so the app works out of
-- the box for both anonymous (anon) and signed-in (authenticated) visitors.
-- Before a real public launch, replace them with restrictive ones, e.g.:
--   - profiles / conditions / beloved_* : only the owner (auth.uid()) may
--     read or write their own rows.
--   - posts : anyone may read public posts; only the author may insert,
--     update or delete their own posts.
--   - comments / reactions / supports : reads open, writes tied to the
--     acting user where possible.
-- ============================================================================

create extension if not exists pgcrypto;

-- Table privileges for the API roles. RLS policies alone are NOT enough:
-- without these grants PostgREST returns 403 "permission denied for table"
-- (this actually happened in production on 2026-11-28 — the tables existed
-- with policies but no grants, so every read/write from the app failed).
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public
  grant all on sequences to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Tables (matching the app's data model in src/types.ts)
-- ---------------------------------------------------------------------------

-- One row per registered user; id is the Supabase Auth user id.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null,
  dad_type text not null default 'casual',
  created_at timestamptz not null default now()
);

-- Plaza / own posts. For anonymous posts, author_name is stored as
-- 「匿名のお父さん」 and the real nickname is never written here.
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid,
  author_name text not null,
  dad_type text not null default 'casual',
  category text not null,
  body text not null,
  ai_reply text not null default '',
  is_public boolean not null default true,
  is_anonymous boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_name text not null,
  dad_type text not null default 'casual',
  body text not null,
  created_at timestamptz not null default now()
);

-- kind is 'wakaru' （わかる） or 'emoji'. For 'wakaru' rows emoji is ''.
-- user_key is the auth user id when signed in, otherwise a per-device key,
-- so one person cannot stack the same reaction twice.
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_key text not null,
  kind text not null,
  emoji text not null default '',
  created_at timestamptz not null default now(),
  unique (post_id, user_key, kind, emoji)
);

-- 「支える」 supports; at most one per person per post.
create table if not exists public.supports (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  user_key text not null,
  created_at timestamptz not null default now(),
  unique (post_id, user_key)
);

-- Daily condition (0-100), one row per user per day.
create table if not exists public.conditions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  date date not null,
  value int not null,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

-- 「好きだった人に会いにいく」 per-category profile (the user's own
-- prefecture of origin and the first name they want to be called by).
-- category is one of: mother / father / child / lover / friend.
create table if not exists public.beloved_people (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  category text not null,
  prefecture text not null default '',
  first_name text not null default '',
  phrases text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, category)
);

-- For databases created before the phrases column existed.
alter table public.beloved_people add column if not exists phrases text not null default '';

-- The one-line messages generated in 「会いにいく」, per user per category.
create table if not exists public.beloved_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  category text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists posts_created_idx on public.posts (created_at desc);
create index if not exists comments_post_idx on public.comments (post_id, created_at);
create index if not exists reactions_post_idx on public.reactions (post_id);
create index if not exists supports_post_idx on public.supports (post_id);
create index if not exists beloved_messages_user_idx
  on public.beloved_messages (user_id, category, created_at desc);

-- ---------------------------------------------------------------------------
-- Row Level Security — STARTER POLICIES (see the warning at the top)
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.supports enable row level security;
alter table public.conditions enable row level security;
alter table public.beloved_people enable row level security;
alter table public.beloved_messages enable row level security;

-- Permissive starter policy: anon + authenticated may select/insert/update/
-- delete. One "for all" policy per role per table.
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'posts', 'comments', 'reactions', 'supports',
    'conditions', 'beloved_people', 'beloved_messages'
  ]
  loop
    execute format('drop policy if exists starter_all_anon on public.%I', t);
    execute format('drop policy if exists starter_all_authenticated on public.%I', t);
    execute format(
      'create policy starter_all_anon on public.%I for all to anon using (true) with check (true)', t);
    execute format(
      'create policy starter_all_authenticated on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Storage: beloved-media (private)
--
-- Photos/videos for 「会いにいく」 are NOT uploaded yet in this phase (they
-- stay in IndexedDB on the user's device — see src/components/LovedPanel.tsx).
-- When media moves to the cloud, create a PRIVATE bucket named
-- 'beloved-media'. You can do it in the dashboard (Storage -> New bucket,
-- leave "Public bucket" OFF), or by running the statement below:
--
--   insert into storage.buckets (id, name, public)
--   values ('beloved-media', 'beloved-media', false)
--   on conflict (id) do nothing;
--
-- …and then add storage.objects policies so each user can only access files
-- under their own user-id folder. Do NOT make this bucket public: it holds
-- personal photos of family members.
-- ---------------------------------------------------------------------------
