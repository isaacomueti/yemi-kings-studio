ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS discipline_slug text;
CREATE INDEX IF NOT EXISTS idx_articles_discipline ON public.articles(discipline_slug);