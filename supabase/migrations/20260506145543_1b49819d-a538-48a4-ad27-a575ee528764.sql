
-- ============ MEDIA LIBRARY ============

CREATE TABLE public.media_folders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'misc',
  parent_id UUID REFERENCES public.media_folders(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.media_folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view folders" ON public.media_folders FOR SELECT USING (true);
CREATE POLICY "Admins manage folders" ON public.media_folders FOR ALL
  USING (has_role(auth.uid(),'admin'::app_role))
  WITH CHECK (has_role(auth.uid(),'admin'::app_role));

CREATE TABLE public.media_assets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  folder_id UUID REFERENCES public.media_folders(id) ON DELETE SET NULL,
  kind TEXT NOT NULL DEFAULT 'misc',
  owner_type TEXT,
  owner_id UUID,
  storage_path TEXT,
  url TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT,
  width INTEGER,
  height INTEGER,
  title TEXT,
  caption TEXT,
  alt TEXT,
  tags TEXT[] NOT NULL DEFAULT '{}',
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone view visible media" ON public.media_assets FOR SELECT USING (is_hidden = false);
CREATE POLICY "Admins view all media" ON public.media_assets FOR SELECT USING (has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "Admins insert media" ON public.media_assets FOR INSERT WITH CHECK (has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "Admins update media" ON public.media_assets FOR UPDATE USING (has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "Admins delete media" ON public.media_assets FOR DELETE USING (has_role(auth.uid(),'admin'::app_role));

CREATE INDEX idx_media_assets_kind ON public.media_assets(kind);
CREATE INDEX idx_media_assets_owner ON public.media_assets(owner_type, owner_id);
CREATE INDEX idx_media_assets_folder ON public.media_assets(folder_id);

CREATE TRIGGER trg_media_assets_updated
BEFORE UPDATE ON public.media_assets
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ MAGAZINE + ARTICLES ============

CREATE TABLE public.magazine_issues (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  cover_url TEXT,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.magazine_issues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone view published issues" ON public.magazine_issues FOR SELECT USING (published = true);
CREATE POLICY "Admins manage issues" ON public.magazine_issues FOR ALL
  USING (has_role(auth.uid(),'admin'::app_role))
  WITH CHECK (has_role(auth.uid(),'admin'::app_role));
CREATE TRIGGER trg_issues_updated BEFORE UPDATE ON public.magazine_issues FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.articles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT,
  cover_url TEXT,
  content JSONB,
  category TEXT NOT NULL DEFAULT 'editorial',
  issue_id UUID REFERENCES public.magazine_issues(id) ON DELETE SET NULL,
  royalty_id UUID REFERENCES public.hall_of_fame_queens(id) ON DELETE SET NULL,
  author TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  display_order INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone view published articles" ON public.articles FOR SELECT USING (status = 'published');
CREATE POLICY "Admins manage articles" ON public.articles FOR ALL
  USING (has_role(auth.uid(),'admin'::app_role))
  WITH CHECK (has_role(auth.uid(),'admin'::app_role));
CREATE INDEX idx_articles_category ON public.articles(category);
CREATE INDEX idx_articles_issue ON public.articles(issue_id);
CREATE INDEX idx_articles_royalty ON public.articles(royalty_id);
CREATE TRIGGER trg_articles_updated BEFORE UPDATE ON public.articles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ DISCIPLINE PAGES ============

CREATE TABLE public.discipline_pages (
  slug TEXT NOT NULL PRIMARY KEY,
  title TEXT NOT NULL,
  notes JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.discipline_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone view discipline pages" ON public.discipline_pages FOR SELECT USING (true);
CREATE POLICY "Admins manage discipline pages" ON public.discipline_pages FOR ALL
  USING (has_role(auth.uid(),'admin'::app_role))
  WITH CHECK (has_role(auth.uid(),'admin'::app_role));
CREATE TRIGGER trg_discipline_updated BEFORE UPDATE ON public.discipline_pages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.discipline_pages (slug, title) VALUES
  ('catwalk-presence','Catwalk and Presence'),
  ('creative-direction','Creative / Artistic Direction'),
  ('fashion-styling','Fashion Styling'),
  ('pageant-production','Pageant Production')
ON CONFLICT DO NOTHING;

-- ============ PAGE BACKGROUNDS ============

CREATE TABLE public.page_backgrounds (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_slug TEXT NOT NULL,
  asset_id UUID REFERENCES public.media_assets(id) ON DELETE CASCADE,
  url TEXT,
  mode TEXT NOT NULL DEFAULT 'static',
  interval_seconds INTEGER NOT NULL DEFAULT 8,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.page_backgrounds ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone view backgrounds" ON public.page_backgrounds FOR SELECT USING (true);
CREATE POLICY "Admins manage backgrounds" ON public.page_backgrounds FOR ALL
  USING (has_role(auth.uid(),'admin'::app_role))
  WITH CHECK (has_role(auth.uid(),'admin'::app_role));
CREATE INDEX idx_page_bg_slug ON public.page_backgrounds(page_slug);

-- ============ WORLDCHARMING INTRO ============

ALTER TABLE public.app_settings
  ADD COLUMN IF NOT EXISTS worldcharming_intro JSONB,
  ADD COLUMN IF NOT EXISTS worldcharming_portrait_url TEXT;
