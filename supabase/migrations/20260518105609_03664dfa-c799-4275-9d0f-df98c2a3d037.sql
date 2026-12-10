ALTER TABLE public.app_settings ADD COLUMN IF NOT EXISTS contact_email text DEFAULT 'info@worldcharming.com';

DROP POLICY IF EXISTS "Admins can view settings" ON public.app_settings;
CREATE POLICY "Anyone can view settings" ON public.app_settings FOR SELECT USING (true);