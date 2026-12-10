
ALTER TABLE public.app_settings
  ADD COLUMN IF NOT EXISTS worldcharming_hero jsonb,
  ADD COLUMN IF NOT EXISTS worldcharming_logos jsonb;

ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS cover_zoom numeric NOT NULL DEFAULT 1;
ALTER TABLE public.editorial_posts ADD COLUMN IF NOT EXISTS cover_zoom numeric NOT NULL DEFAULT 1;
ALTER TABLE public.magazine_issues ADD COLUMN IF NOT EXISTS cover_zoom numeric NOT NULL DEFAULT 1;
ALTER TABLE public.hall_of_fame_queens ADD COLUMN IF NOT EXISTS cover_zoom numeric NOT NULL DEFAULT 1;
ALTER TABLE public.sub_entries ADD COLUMN IF NOT EXISTS cover_zoom numeric NOT NULL DEFAULT 1;
