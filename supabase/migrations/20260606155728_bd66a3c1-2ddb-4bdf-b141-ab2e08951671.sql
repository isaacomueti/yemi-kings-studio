CREATE TABLE public.page_hero (
  slug text PRIMARY KEY,
  eyebrow text,
  title text,
  subtitle text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.page_hero TO anon, authenticated;
GRANT ALL ON public.page_hero TO service_role;
ALTER TABLE public.page_hero ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone view hero" ON public.page_hero FOR SELECT USING (true);
CREATE POLICY "Admins manage hero" ON public.page_hero FOR ALL
  USING (has_role(auth.uid(), 'admin')) WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_page_hero_updated_at BEFORE UPDATE ON public.page_hero
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();