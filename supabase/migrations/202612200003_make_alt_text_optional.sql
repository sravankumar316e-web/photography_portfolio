-- Alt text remains available but is optional for owner uploads.
alter table public.photos
  drop constraint if exists photos_alt_text_check;

alter table public.photos
  alter column alt_text set default '';
