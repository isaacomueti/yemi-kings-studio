ALTER TABLE public.app_settings
  DROP COLUMN IF EXISTS worldcharming_hero,
  DROP COLUMN IF EXISTS worldcharming_intro,
  DROP COLUMN IF EXISTS worldcharming_logos,
  DROP COLUMN IF EXISTS worldcharming_portrait_url;