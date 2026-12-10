ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS cover_position text;
ALTER TABLE public.editorial_posts ADD COLUMN IF NOT EXISTS cover_position text;
ALTER TABLE public.magazine_issues ADD COLUMN IF NOT EXISTS cover_position text;
ALTER TABLE public.hall_of_fame_queens ADD COLUMN IF NOT EXISTS cover_position text;