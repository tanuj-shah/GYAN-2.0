-- =====================================================
-- GYAN 2.0 — Supabase Storage Bucket Policies
-- Run AFTER 02_rls_policies.sql
-- Replaces: public/uploads/ folder in PHP project
-- =====================================================
-- IMPORTANT: First create the buckets manually in:
--   Supabase Dashboard → Storage → New bucket
--
-- Buckets to create:
--   1. "profiles"   — public  — user avatars
--   2. "events"     — public  — event cover images
--   3. "gallery"    — public  — event photo albums
--   4. "blogs"      — public  — blog featured images
--   5. "vision2035" — private — proposal attachments (signed URLs)
-- =====================================================

-- ── profiles bucket ───────────────────────────────────────────────────────────
-- Anyone can view profile photos (public bucket)
CREATE POLICY "Public can view profile photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'profiles');

-- Authenticated users can upload their own avatar
-- File path must start with their user_id: {user_id}/avatar.webp
CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'profiles'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Users can update/replace their own avatar
CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'profiles'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Users can delete their own avatar
CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'profiles'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- ── events bucket ─────────────────────────────────────────────────────────────
-- Anyone can view event images (public bucket)
CREATE POLICY "Public can view event images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'events');

-- Only admins can upload event images
CREATE POLICY "Admins can upload event images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'events'
    AND public.is_admin()
  );

-- Only admins can update event images
CREATE POLICY "Admins can update event images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'events'
    AND public.is_admin()
  );

-- Only admins can delete event images
CREATE POLICY "Admins can delete event images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'events'
    AND public.is_admin()
  );

-- ── gallery bucket ────────────────────────────────────────────────────────────
-- Anyone can view gallery photos (public bucket)
CREATE POLICY "Public can view gallery photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'gallery');

-- Only admins can upload gallery photos
CREATE POLICY "Admins can upload gallery photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'gallery'
    AND public.is_admin()
  );

-- Only admins can delete gallery photos
CREATE POLICY "Admins can delete gallery photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'gallery'
    AND public.is_admin()
  );

-- ── blogs bucket ──────────────────────────────────────────────────────────────
-- Anyone can view blog featured images (public bucket)
CREATE POLICY "Public can view blog images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'blogs');

-- Active authenticated users can upload blog images
-- File path: {user_id}/{filename}
CREATE POLICY "Active users can upload blog images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'blogs'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
    AND (
      public.is_admin() OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE user_id = auth.uid() AND status = 'active'
      )
    )
  );

-- Users can delete their own blog images; admins can delete any
CREATE POLICY "Users can delete own blog images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'blogs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_admin()
    )
  );

-- ── vision2035 bucket (PRIVATE) ───────────────────────────────────────────────
-- Private bucket — files are accessed via signed URLs only
-- Users can upload their own proposal attachments
-- File path: {user_id}/{proposal_id}/{filename}
CREATE POLICY "Users can upload own proposal attachments"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'vision2035'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE user_id = auth.uid() AND status = 'active'
    )
  );

-- Users can read their own attachments; admins can read all
CREATE POLICY "Users can view own attachments, admins view all"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'vision2035'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_admin()
    )
  );

-- Admins can delete any proposal attachment
CREATE POLICY "Admins can delete proposal attachments"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'vision2035'
    AND public.is_admin()
  );

-- Users can delete their own attachments
CREATE POLICY "Users can delete own attachments"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'vision2035'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );
