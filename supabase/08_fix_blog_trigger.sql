-- =====================================================
-- Fix: Admin blog approve/reject via RPC
--
-- Problem: handle_blog_updates() trigger calls is_admin() which needs
-- auth.uid() from a JWT session. The admin API uses the service_role
-- client (no JWT), so auth.uid() returns NULL → is_admin() returns
-- FALSE → trigger silently reverts status changes.
--
-- Fix: Create an RPC function that sets the auth context (so
-- auth.uid() resolves correctly) before performing the update.
-- The existing trigger continues to work as-is.
-- =====================================================

-- 1. Revert trigger to original (undo any previous modification)
CREATE OR REPLACE FUNCTION public.handle_blog_updates()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.status = OLD.status;
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. RPC function for admin blog status updates
-- Called by the admin API via service_role client.
-- Sets auth context so the trigger's is_admin() check passes.
CREATE OR REPLACE FUNCTION public.admin_update_blog_status(
  p_blog_id bigint,
  p_new_status text,
  p_admin_uid uuid
)
RETURNS TABLE(out_id bigint, out_status text) AS $$
BEGIN
  -- Validate status value
  IF p_new_status NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid status: %', p_new_status;
  END IF;

  -- Verify the provided UID belongs to an active admin (defense-in-depth)
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = p_admin_uid
    AND profiles.role = 'admin'
    AND profiles.status = 'active'
  ) THEN
    RAISE EXCEPTION 'Provided user is not an active admin';
  END IF;

  -- Set auth context so auth.uid() returns the admin's ID.
  -- This allows the BEFORE UPDATE trigger's is_admin() check to pass.
  -- (true = local to current transaction only)
  PERFORM set_config('request.jwt.claim.sub', p_admin_uid::text, true);
  PERFORM set_config('request.jwt.claims',
    json_build_object('sub', p_admin_uid::text, 'role', 'authenticated')::text,
    true);

  RETURN QUERY
  UPDATE public.blogs
  SET status = p_new_status
  WHERE blogs.id = p_blog_id
  RETURNING blogs.id, blogs.status;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
