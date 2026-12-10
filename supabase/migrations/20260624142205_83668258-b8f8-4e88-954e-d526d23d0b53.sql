
CREATE POLICY "Admins read session-media" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'session-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins write session-media" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'session-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update session-media" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'session-media' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete session-media" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'session-media' AND public.has_role(auth.uid(), 'admin'));
