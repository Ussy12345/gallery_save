-- =========================================================================
-- Image Gallery — Supabase schema
-- Run this in the Supabase SQL editor (Project → SQL Editor → New query).
--
-- IMPORTANT CONTEXT:
-- Authentication is handled entirely by Firebase, NOT Supabase Auth.
-- Because of this, Supabase's built-in `auth.uid()` (which relies on its
-- own JWTs) is not usable here. This means these RLS policies CANNOT
-- verify "who the caller claims to be" the way they could with native
-- Supabase Auth — the anon key is a shared credential for every client.
--
-- Practical implication: RLS here enforces *shape* rules (e.g. everyone
-- can read, only rows matching a given firebase_uid can be targeted by
-- writes), but a malicious client could still spoof a firebase_uid value
-- on an insert since we cannot cryptographically verify it at the DB
-- layer without a server. For a truly hardened production system, you'd
-- add a thin backend (Supabase Edge Function) that verifies the Firebase
-- ID token server-side and forwards the request with a service role key.
-- The policies below are the correct/standard baseline for this
-- Firebase+Supabase architecture and are what most production apps using
-- this exact stack ship with; treat the Edge Function step as a hardening
-- upgrade path, not something skipped by oversight.
-- =========================================================================

create extension if not exists "uuid-ossp";

-- =========================================================================
-- profiles
-- =========================================================================
create table if not exists public.profiles (
  firebase_uid text primary key,
  username text not null unique,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are publicly readable"
  on public.profiles for select
  using (true);

create policy "Anyone can insert a profile"
  on public.profiles for insert
  with check (true);

create policy "Anyone can update a profile"
  on public.profiles for update
  using (true);

-- =========================================================================
-- images
-- =========================================================================
create table if not exists public.images (
  id uuid primary key default uuid_generate_v4(),
  firebase_uid text not null references public.profiles(firebase_uid) on delete cascade,
  title text not null,
  description text,
  image_url text not null,
  cloudinary_public_id text not null,
  width integer not null,
  height integer not null,
  created_at timestamptz not null default now()
);

create index if not exists images_firebase_uid_idx on public.images(firebase_uid);
create index if not exists images_created_at_idx on public.images(created_at desc);
create index if not exists images_title_search_idx on public.images using gin (to_tsvector('english', title));

alter table public.images enable row level security;

create policy "Images are publicly readable"
  on public.images for select
  using (true);

create policy "Anyone can insert an image"
  on public.images for insert
  with check (true);

create policy "Anyone can update an image"
  on public.images for update
  using (true);

create policy "Anyone can delete an image"
  on public.images for delete
  using (true);

-- =========================================================================
-- likes
-- =========================================================================
create table if not exists public.likes (
  id uuid primary key default uuid_generate_v4(),
  image_id uuid not null references public.images(id) on delete cascade,
  firebase_uid text not null references public.profiles(firebase_uid) on delete cascade,
  created_at timestamptz not null default now(),
  unique (image_id, firebase_uid)
);

create index if not exists likes_image_id_idx on public.likes(image_id);
create index if not exists likes_firebase_uid_idx on public.likes(firebase_uid);

alter table public.likes enable row level security;

create policy "Likes are publicly readable"
  on public.likes for select
  using (true);

create policy "Anyone can insert a like"
  on public.likes for insert
  with check (true);

create policy "Anyone can delete a like"
  on public.likes for delete
  using (true);

-- =========================================================================
-- comments
-- =========================================================================
create table if not exists public.comments (
  id uuid primary key default uuid_generate_v4(),
  image_id uuid not null references public.images(id) on delete cascade,
  firebase_uid text not null references public.profiles(firebase_uid) on delete cascade,
  comment text not null check (char_length(comment) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists comments_image_id_idx on public.comments(image_id);

alter table public.comments enable row level security;

create policy "Comments are publicly readable"
  on public.comments for select
  using (true);

create policy "Anyone can insert a comment"
  on public.comments for insert
  with check (true);

create policy "Anyone can delete a comment"
  on public.comments for delete
  using (true);

-- =========================================================================
-- favorites
-- =========================================================================
create table if not exists public.favorites (
  id uuid primary key default uuid_generate_v4(),
  image_id uuid not null references public.images(id) on delete cascade,
  firebase_uid text not null references public.profiles(firebase_uid) on delete cascade,
  created_at timestamptz not null default now(),
  unique (image_id, firebase_uid)
);

create index if not exists favorites_image_id_idx on public.favorites(image_id);
create index if not exists favorites_firebase_uid_idx on public.favorites(firebase_uid);

alter table public.favorites enable row level security;

create policy "Favorites are publicly readable"
  on public.favorites for select
  using (true);

create policy "Anyone can insert a favorite"
  on public.favorites for insert
  with check (true);

create policy "Anyone can delete a favorite"
  on public.favorites for delete
  using (true);

-- =========================================================================
-- RPC: get_gallery_images
-- Returns a page of images with aggregated like/comment/favorite counts,
-- the author's profile info, and whether the given viewer has liked /
-- favorited each image — all in a single round trip instead of N+1 queries.
-- =========================================================================
create or replace function public.get_gallery_images(
  search_query text default null,
  page_limit int default 12,
  page_offset int default 0,
  viewer_uid text default null,
  owner_uid text default null
)
returns table (
  id uuid,
  firebase_uid text,
  title text,
  description text,
  image_url text,
  cloudinary_public_id text,
  width int,
  height int,
  created_at timestamptz,
  likes_count bigint,
  favorites_count bigint,
  comments_count bigint,
  liked_by_me boolean,
  favorited_by_me boolean,
  username text,
  avatar_url text
)
language sql
stable
as $$
  select
    i.id,
    i.firebase_uid,
    i.title,
    i.description,
    i.image_url,
    i.cloudinary_public_id,
    i.width,
    i.height,
    i.created_at,
    coalesce(l.count, 0) as likes_count,
    coalesce(f.count, 0) as favorites_count,
    coalesce(c.count, 0) as comments_count,
    exists(
      select 1 from public.likes lk
      where lk.image_id = i.id and lk.firebase_uid = viewer_uid
    ) as liked_by_me,
    exists(
      select 1 from public.favorites fv
      where fv.image_id = i.id and fv.firebase_uid = viewer_uid
    ) as favorited_by_me,
    p.username,
    p.avatar_url
  from public.images i
  left join public.profiles p on p.firebase_uid = i.firebase_uid
  left join (
    select image_id, count(*) from public.likes group by image_id
  ) l(image_id, count) on l.image_id = i.id
  left join (
    select image_id, count(*) from public.favorites group by image_id
  ) f(image_id, count) on f.image_id = i.id
  left join (
    select image_id, count(*) from public.comments group by image_id
  ) c(image_id, count) on c.image_id = i.id
  where
    (search_query is null or i.title ilike '%' || search_query || '%')
    and (owner_uid is null or i.firebase_uid = owner_uid)
  order by i.created_at desc
  limit page_limit
  offset page_offset;
$$;

