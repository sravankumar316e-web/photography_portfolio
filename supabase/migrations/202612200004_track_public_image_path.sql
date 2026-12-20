-- Tracks app-managed public objects so photo deletion can remove their storage file too.
alter table public.photos
  add column if not exists public_image_path text;
