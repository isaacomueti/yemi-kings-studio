
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'client';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS wants_logo boolean DEFAULT false;

CREATE TABLE public.private_galleries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  cover_url text,
  owner_email text,
  expires_at timestamptz,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_galleries TO authenticated;
GRANT ALL ON public.private_galleries TO service_role;
ALTER TABLE public.private_galleries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage private galleries" ON public.private_galleries
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.private_gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gallery_id uuid NOT NULL REFERENCES public.private_galleries(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  title text,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.private_gallery_items TO authenticated;
GRANT ALL ON public.private_gallery_items TO service_role;
ALTER TABLE public.private_gallery_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage private gallery items" ON public.private_gallery_items
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.client_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  client_email text NOT NULL,
  client_name text,
  title text NOT NULL,
  pricing_mode text NOT NULL DEFAULT 'per_photo' CHECK (pricing_mode IN ('per_photo','tier')),
  per_photo_price numeric(10,2) DEFAULT 0,
  tiers jsonb DEFAULT '[]'::jsonb,
  currency text NOT NULL DEFAULT 'USD',
  include_logo boolean DEFAULT false,
  status text NOT NULL DEFAULT 'created' CHECK (status IN ('created','previews_ready','selection_submitted','approved','delivered')),
  selected_tier_index int,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_sessions TO authenticated;
GRANT ALL ON public.client_sessions TO service_role;
ALTER TABLE public.client_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage all sessions" ON public.client_sessions
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Clients view own session" ON public.client_sessions
  FOR SELECT TO authenticated USING (client_user_id = auth.uid());

CREATE TABLE public.session_previews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.client_sessions(id) ON DELETE CASCADE,
  preview_url text NOT NULL,
  original_path text NOT NULL,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.session_previews TO authenticated;
GRANT ALL ON public.session_previews TO service_role;
ALTER TABLE public.session_previews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage previews" ON public.session_previews
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Clients view own previews" ON public.session_previews
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.client_sessions s WHERE s.id = session_id AND s.client_user_id = auth.uid()));

CREATE TABLE public.session_selections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.client_sessions(id) ON DELETE CASCADE,
  preview_id uuid NOT NULL REFERENCES public.session_previews(id) ON DELETE CASCADE,
  selected_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(session_id, preview_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.session_selections TO authenticated;
GRANT ALL ON public.session_selections TO service_role;
ALTER TABLE public.session_selections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read selections" ON public.session_selections
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Clients manage own selections" ON public.session_selections
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.client_sessions s WHERE s.id = session_id AND s.client_user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.client_sessions s WHERE s.id = session_id AND s.client_user_id = auth.uid()));

CREATE TABLE public.session_finals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.client_sessions(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  storage_path text,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.session_finals TO authenticated;
GRANT ALL ON public.session_finals TO service_role;
ALTER TABLE public.session_finals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage finals" ON public.session_finals
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Clients view own finals" ON public.session_finals
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.client_sessions s WHERE s.id = session_id AND s.client_user_id = auth.uid() AND s.status = 'delivered'));

CREATE TABLE public.screenshot_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES public.client_sessions(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email text,
  kind text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.screenshot_attempts TO authenticated;
GRANT ALL ON public.screenshot_attempts TO service_role;
ALTER TABLE public.screenshot_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authed users log own attempts" ON public.screenshot_attempts
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() OR user_id IS NULL);
CREATE POLICY "Admins read attempts" ON public.screenshot_attempts
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_private_galleries_updated BEFORE UPDATE ON public.private_galleries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_client_sessions_updated BEFORE UPDATE ON public.client_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
