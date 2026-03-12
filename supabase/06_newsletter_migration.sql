-- =====================================================
-- GYAN 2.0 — Newsletter Subscribers Migration
-- Run this in: Supabase Dashboard → SQL Editor
-- =====================================================

CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id         BIGSERIAL PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Only admins can view subscribers
CREATE POLICY "Admins can view all subscribers"
  ON public.newsletter_subscribers FOR SELECT
  USING (public.is_admin());

-- Anyone can subscribe (insert)
CREATE POLICY "Anyone can subscribe"
  ON public.newsletter_subscribers FOR INSERT
  WITH CHECK (true);
