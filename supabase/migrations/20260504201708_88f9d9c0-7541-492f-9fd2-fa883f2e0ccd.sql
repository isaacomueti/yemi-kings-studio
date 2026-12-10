
ALTER TABLE public.hall_of_fame_queens ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE public.app_settings ADD COLUMN IF NOT EXISTS hero_video_url text;
ALTER TABLE public.app_settings ADD COLUMN IF NOT EXISTS social_links jsonb NOT NULL DEFAULT '{"twitter":"https://twitter.com","youtube":"https://youtube.com","instagram":"https://www.instagram.com/infoworldcharming"}'::jsonb;
INSERT INTO public.app_settings (id, hero_video_url) VALUES (1, 'https://res.cloudinary.com/dm9k1oaik/video/upload/v1777916975/WorldCharming_b0ub3g.mp4')
  ON CONFLICT (id) DO UPDATE SET hero_video_url = COALESCE(public.app_settings.hero_video_url, EXCLUDED.hero_video_url);
