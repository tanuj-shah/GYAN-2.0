-- =====================================================
-- GYAN 2.0 — Row Level Security Policies
-- Run AFTER 01_schema.sql
-- Replaces: PHP isLoggedIn() / isAdmin() guards + session checks
-- =====================================================

-- ── Enable RLS on all tables ──────────────────────────────────────────────────
ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vision_proposals  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vision_notifications ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════
-- PROFILES
-- ═══════════════════════════════════════════════════

-- Anyone can read public profiles (directory page)
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  USING (is_public = TRUE);

-- Logged-in users can always read their own profile (even if private)
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Admins can read all profiles
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Admins can update any profile (for approve/suspend/delete)
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Profiles auto-inserted via trigger (service role) — no user INSERT needed
-- Admins can delete profiles
CREATE POLICY "Admins can delete profiles"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ═══════════════════════════════════════════════════
-- EVENTS
-- ═══════════════════════════════════════════════════

-- Anyone (including guests) can read events
CREATE POLICY "Events are publicly viewable"
  ON public.events FOR SELECT
  USING (TRUE);

-- Only admins can create/update/delete events
CREATE POLICY "Admins can insert events"
  ON public.events FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update events"
  ON public.events FOR UPDATE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can delete events"
  ON public.events FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ═══════════════════════════════════════════════════
-- GALLERY IMAGES
-- ═══════════════════════════════════════════════════

-- Anyone can view gallery images
CREATE POLICY "Gallery images are publicly viewable"
  ON public.gallery_images FOR SELECT
  USING (TRUE);

-- Only admins can manage gallery
CREATE POLICY "Admins can insert gallery images"
  ON public.gallery_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete gallery images"
  ON public.gallery_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ═══════════════════════════════════════════════════
-- CONTACT MESSAGES
-- ═══════════════════════════════════════════════════

-- Anyone (including guests) can submit a contact message
CREATE POLICY "Anyone can submit contact messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (TRUE);

-- Only admins can read/update contact messages
CREATE POLICY "Admins can view contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can update contact message status"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ═══════════════════════════════════════════════════
-- BLOGS
-- ═══════════════════════════════════════════════════

-- Anyone can read approved blogs (public blog listing)
CREATE POLICY "Approved blogs are publicly viewable"
  ON public.blogs FOR SELECT
  USING (status = 'approved');

-- Logged-in users can read their own blogs (any status)
CREATE POLICY "Users can view own blogs"
  ON public.blogs FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Admins can read all blogs (moderation queue)
CREATE POLICY "Admins can view all blogs"
  ON public.blogs FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Active authenticated users can create blogs
CREATE POLICY "Active users can create blogs"
  ON public.blogs FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE user_id = auth.uid() AND status = 'active'
    )
  );

-- Users can update their own pending/rejected blogs
CREATE POLICY "Users can update own blogs"
  ON public.blogs FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() AND status IN ('pending', 'rejected'))
  WITH CHECK (user_id = auth.uid());

-- Admins can update any blog (approve/reject)
CREATE POLICY "Admins can update any blog"
  ON public.blogs FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Admins can delete any blog
CREATE POLICY "Admins can delete blogs"
  ON public.blogs FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ═══════════════════════════════════════════════════
-- NEWS
-- ═══════════════════════════════════════════════════

-- Anyone can read published news
CREATE POLICY "Published news is publicly viewable"
  ON public.news FOR SELECT
  USING (status = 'published');

-- Admins can manage all news
CREATE POLICY "Admins can insert news"
  ON public.news FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update news"
  ON public.news FOR UPDATE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can delete news"
  ON public.news FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ═══════════════════════════════════════════════════
-- VISION PROPOSALS
-- ═══════════════════════════════════════════════════

-- Users can only read their own proposals
CREATE POLICY "Users can view own proposals"
  ON public.vision_proposals FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Admins can read all proposals
CREATE POLICY "Admins can view all proposals"
  ON public.vision_proposals FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Active users can submit proposals
CREATE POLICY "Active users can submit proposals"
  ON public.vision_proposals FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE user_id = auth.uid() AND status = 'active'
    )
  );

-- Admins can update proposal status
CREATE POLICY "Admins can update proposals"
  ON public.vision_proposals FOR UPDATE
  TO authenticated
  USING (public.is_admin());

-- Admins can delete proposals
CREATE POLICY "Admins can delete proposals"
  ON public.vision_proposals FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ═══════════════════════════════════════════════════
-- VISION NOTIFICATIONS
-- ═══════════════════════════════════════════════════

-- Users can only read their own notifications
CREATE POLICY "Users can view own notifications"
  ON public.vision_notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Users can mark their own notifications as read
CREATE POLICY "Users can update own notifications"
  ON public.vision_notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Admins/service role insert notifications when updating proposal status
CREATE POLICY "Admins can insert notifications"
  ON public.vision_notifications FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());
