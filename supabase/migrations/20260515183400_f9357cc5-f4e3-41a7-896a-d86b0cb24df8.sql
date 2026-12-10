
ALTER TABLE public.editorial_posts ADD COLUMN IF NOT EXISTS display_date timestamptz;
ALTER TABLE public.magazine_issues ADD COLUMN IF NOT EXISTS display_date timestamptz;
ALTER TABLE public.articles ADD COLUMN IF NOT EXISTS display_date timestamptz;
ALTER TABLE public.hall_of_fame_queens ADD COLUMN IF NOT EXISTS display_date timestamptz;

CREATE TABLE IF NOT EXISTS public.sub_entries (
  id uuid primary key default gen_random_uuid(),
  parent_type text not null check (parent_type in ('editorial','magazine','article','royalty')),
  parent_id uuid not null,
  slug text not null,
  title text not null,
  excerpt text,
  cover_url text,
  content jsonb,
  gallery_urls text[] not null default '{}',
  display_order int not null default 0,
  display_date timestamptz,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (parent_type, parent_id, slug)
);

ALTER TABLE public.sub_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage sub_entries" ON public.sub_entries
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone view published sub_entries" ON public.sub_entries
  FOR SELECT USING (published = true);

CREATE TRIGGER update_sub_entries_updated_at
  BEFORE UPDATE ON public.sub_entries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_sub_entries_parent ON public.sub_entries(parent_type, parent_id, display_order);
