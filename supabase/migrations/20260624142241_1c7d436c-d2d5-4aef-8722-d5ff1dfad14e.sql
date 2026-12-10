
CREATE OR REPLACE FUNCTION public.claim_my_sessions()
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
  v_count int;
BEGIN
  SELECT email INTO v_email FROM auth.users WHERE id = auth.uid();
  IF v_email IS NULL THEN RETURN 0; END IF;
  UPDATE public.client_sessions
    SET client_user_id = auth.uid()
    WHERE client_user_id IS NULL
      AND lower(client_email) = lower(v_email);
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.claim_my_sessions() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_my_sessions() TO authenticated;

-- Also let clients update their session selected_tier_index + status to selection_submitted on their own session
CREATE POLICY "Clients update own session selection state" ON public.client_sessions
  FOR UPDATE TO authenticated
  USING (client_user_id = auth.uid())
  WITH CHECK (client_user_id = auth.uid() AND status IN ('previews_ready','selection_submitted'));
