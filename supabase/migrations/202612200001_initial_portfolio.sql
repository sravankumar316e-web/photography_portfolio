-- Initial photography-portfolio schema. Run in the Supabase SQL Editor.
-- This migration does not grant browser write access to anonymous visitors.

create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()) $$;

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.photos (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.albums(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null check (category in ('portrait', 'landscape', 'street', 'architecture', 'wildlife', 'other')),
  description text not null default '' check (char_length(description) <= 2000),
  alt_text text not null default '' check (char_length(alt_text) <= 500),
  image_url text not null,
  public_image_path text,
  private_original_path text,
  width integer check (width > 0),
  height integer check (height > 0),
  hue text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_photo_has_timestamp check (not is_published or published_at is not null)
);

create index if not exists photos_public_order_idx on public.photos (display_order) where is_published;
create index if not exists photos_album_order_idx on public.photos (album_id, display_order);

alter table public.admin_users enable row level security;
alter table public.albums enable row level security;
alter table public.photos enable row level security;

drop policy if exists "admins can view admin list" on public.admin_users;
drop policy if exists "admins can manage albums" on public.albums;
drop policy if exists "visitors can view published albums" on public.albums;
drop policy if exists "admins can manage photos" on public.photos;
drop policy if exists "visitors can view published photos" on public.photos;
create policy "admins can view admin list" on public.admin_users for select to authenticated using (public.is_admin());
create policy "admins can manage albums" on public.albums for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "visitors can view published albums" on public.albums for select to anon, authenticated using (public.is_admin() or exists (select 1 from public.photos where photos.album_id = albums.id and photos.is_published));
create policy "admins can manage photos" on public.photos for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "visitors can view published photos" on public.photos for select to anon, authenticated using (is_published);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portfolio-originals', 'portfolio-originals', false, 31457280, array['image/jpeg', 'image/png', 'image/webp', 'image/tiff']),
  ('portfolio-public', 'portfolio-public', true, 15728640, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "admins manage private originals" on storage.objects;
drop policy if exists "admins manage public derivatives" on storage.objects;
create policy "admins manage private originals" on storage.objects for all to authenticated
  using (bucket_id = 'portfolio-originals' and public.is_admin())
  with check (bucket_id = 'portfolio-originals' and public.is_admin());
create policy "admins manage public derivatives" on storage.objects for all to authenticated
  using (bucket_id = 'portfolio-public' and public.is_admin())
  with check (bucket_id = 'portfolio-public' and public.is_admin());
