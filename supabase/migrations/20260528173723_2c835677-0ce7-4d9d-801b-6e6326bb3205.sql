
-- 1) app_settings: restrict sensitive columns from public
REVOKE SELECT ON public.app_settings FROM anon, authenticated;
GRANT SELECT (
  id, site_name, social_links, hero_video_url,
  worldcharming_hero, worldcharming_portrait_url, worldcharming_intro, worldcharming_logos,
  catwalk_pdf_url, contact_email, updated_at
) ON public.app_settings TO anon, authenticated;
-- Admins read all columns via service_role / admin policy
GRANT SELECT ON public.app_settings TO service_role;

-- 2) media_assets: restrict internal metadata from public
REVOKE SELECT ON public.media_assets FROM anon, authenticated;
GRANT SELECT (
  id, url, alt, caption, title, width, height, kind, display_order, is_hidden, tags
) ON public.media_assets TO anon, authenticated;
GRANT SELECT ON public.media_assets TO service_role;

-- 3) media_folders: admins only
DROP POLICY IF EXISTS "Anyone can view folders" ON public.media_folders;

-- 4) storage.objects gallery: remove broad listing policy (public bucket URLs still work)
DROP POLICY IF EXISTS "Anyone can view gallery images" ON storage.objects;

-- 5) Restrict SECURITY DEFINER function execution
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
-- has_role is used inside RLS policies which run with the policy owner's perms; authenticated need it for their own checks.

REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
