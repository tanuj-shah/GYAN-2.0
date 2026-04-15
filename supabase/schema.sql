-- =====================================================================
-- GYAN 2.0 — Unified Supabase Schema
-- Single source of truth. Run top-to-bottom in Supabase SQL Editor.
-- Last updated: 2026-04-15
-- =====================================================================
-- Sections:
--   1. Extensions
--   2. Helper Functions
--   3. Tables
--   4. Indexes
--   5. Triggers
--   6. Row Level Security (RLS)
--   7. Storage Policies
-- =====================================================================


-- ─────────────────────────────────────────────────────────────────────
-- 1. EXTENSIONS
-- ─────────────────────────────────────────────────────────────────────

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ─────────────────────────────────────────────────────────────────────
-- 2. HELPER FUNCTIONS
-- ─────────────────────────────────────────────────────────────────────

-- All functions below set `search_path = ''` and reference schemas explicitly
-- (public.*, auth.*) to prevent search_path hijacking via mutable temp schemas.
-- pg_catalog is always implicitly searched, so built-ins (NOW(), etc.) still resolve.

-- Returns TRUE if the currently authenticated user is an active admin.
-- SECURITY DEFINER avoids RLS recursion when called from within policies.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid()
      AND role   = 'admin'
      AND status = 'active'
  );
END;
$$;

-- Generic updated_at trigger — sets NEW.updated_at to NOW().
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Profile update trigger — prevents non-admins from escalating role/status.
CREATE OR REPLACE FUNCTION public.handle_profile_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.role = OLD.role;
    -- Allow pending → active only for the user's own profile (email verification)
    IF NOT (OLD.status = 'pending' AND NEW.status = 'active' AND NEW.user_id = auth.uid()) THEN
      NEW.status = OLD.status;
    END IF;
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Blog update trigger — prevents non-admins from changing blog status.
CREATE OR REPLACE FUNCTION public.handle_blog_updates()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.status = OLD.status;
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Auto-creates a profile row when a new auth user signs up.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email, status)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.email,
    'pending'
  );
  RETURN NEW;
END;
$$;

-- Keeps skills_text in sync with the skills array (used for ilike search).
CREATE OR REPLACE FUNCTION public.sync_skills_text()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.skills_text := array_to_string(NEW.skills, ', ');
  RETURN NEW;
END;
$$;

-- RPC: Admin blog status update — sets auth context so the BEFORE UPDATE
-- trigger's is_admin() resolves correctly when called via service_role client.
CREATE OR REPLACE FUNCTION public.admin_update_blog_status(
  p_blog_id    BIGINT,
  p_new_status TEXT,
  p_admin_uid  UUID
)
RETURNS TABLE(out_id BIGINT, out_status TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_new_status NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid status: %', p_new_status;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.user_id = p_admin_uid
      AND profiles.role    = 'admin'
      AND profiles.status  = 'active'
  ) THEN
    RAISE EXCEPTION 'Provided user is not an active admin';
  END IF;

  PERFORM set_config('request.jwt.claim.sub', p_admin_uid::text, true);
  PERFORM set_config('request.jwt.claims',
    json_build_object('sub', p_admin_uid::text, 'role', 'authenticated')::text, true);

  RETURN QUERY
  UPDATE public.blogs
  SET status = p_new_status
  WHERE blogs.id = p_blog_id
  RETURNING blogs.id, blogs.status;
END;
$$;


-- ─────────────────────────────────────────────────────────────────────
-- 3. TABLES
-- ─────────────────────────────────────────────────────────────────────

-- ── profiles ─────────────────────────────────────────────────────────
-- Extends auth.users 1-to-1. Auto-created via handle_new_user trigger.
CREATE TABLE IF NOT EXISTS public.profiles (
  user_id      UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name    TEXT        NOT NULL,
  email        TEXT        NOT NULL,
  role         TEXT        NOT NULL DEFAULT 'user'
                           CHECK (role IN ('user', 'admin')),
  status       TEXT        NOT NULL DEFAULT 'pending'
                           CHECK (status IN ('pending', 'active', 'suspended')),
  bio          TEXT,
  profession   TEXT,
  country      TEXT,
  skills       TEXT[],                          -- Array of individual skill strings
  skills_text  TEXT,                            -- Trigger-maintained: array_to_string(skills, ', ')
  photo_url    TEXT,
  social_links JSONB       DEFAULT '{}',        -- { linkedin, twitter, facebook, ... }
  is_public    BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── events ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.events (
  id                    BIGSERIAL   PRIMARY KEY,
  title                 TEXT        NOT NULL,
  slug                  TEXT        NOT NULL UNIQUE,
  description           TEXT        NOT NULL,
  event_date            TIMESTAMPTZ NOT NULL,
  location              TEXT,
  image_url             TEXT,
  registration_enabled  BOOLEAN     NOT NULL DEFAULT FALSE,
  registration_url      TEXT,
  registration_deadline TIMESTAMPTZ,
  event_status          TEXT        NOT NULL DEFAULT 'upcoming'
                                    CHECK (event_status IN ('upcoming', 'past')),
  posted_date           TIMESTAMPTZ DEFAULT NOW(),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── gallery_images ───────────────────────────────────────────────────
-- Images may exist independently of an event (event_id nullable).
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id          BIGSERIAL   PRIMARY KEY,
  event_id    BIGINT      REFERENCES public.events(id) ON DELETE SET NULL,
  title       TEXT,
  image_url   TEXT        NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── contact_messages ─────────────────────────────────────────────────
-- user_id is nullable to allow anonymous submissions.
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id         BIGSERIAL   PRIMARY KEY,
  name       TEXT        NOT NULL,
  email      TEXT        NOT NULL,
  subject    TEXT        NOT NULL,
  message    TEXT        NOT NULL,
  status     TEXT        NOT NULL DEFAULT 'new'
                         CHECK (status IN ('new', 'read', 'replied')),
  user_id    UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── blogs ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.blogs (
  id             BIGSERIAL   PRIMARY KEY,
  user_id        UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title          TEXT        NOT NULL,
  slug           TEXT        NOT NULL UNIQUE,
  excerpt        TEXT,
  content        TEXT        NOT NULL,
  featured_image TEXT,
  status         TEXT        NOT NULL DEFAULT 'pending'
                             CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── news ─────────────────────────────────────────────────────────────
-- published_at must be set when status = 'published'.
CREATE TABLE IF NOT EXISTS public.news (
  id             BIGSERIAL   PRIMARY KEY,
  user_id        UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  title          TEXT        NOT NULL,
  slug           TEXT        NOT NULL UNIQUE,
  excerpt        TEXT,
  content        TEXT        NOT NULL,
  featured_image TEXT,
  status         TEXT        NOT NULL DEFAULT 'draft'
                             CHECK (status IN ('draft', 'published')),
  published_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT news_published_at_required
    CHECK (status != 'published' OR published_at IS NOT NULL)
);

-- ── vision_proposals ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vision_proposals (
  id               BIGSERIAL   PRIMARY KEY,
  user_id          UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title            TEXT        NOT NULL,
  category         TEXT        NOT NULL CHECK (category IN (
                                 'Policy Recommendations',
                                 'Local issue/grievance',
                                 'Technical solution',
                                 'Visionary Concept',
                                 'Other'
                               )),
  other_category   TEXT,
  delegation       TEXT        NOT NULL CHECK (delegation IN (
                                 'Ministry of Finance',
                                 'National Planning Commission',
                                 'Municipality',
                                 'Local Level',
                                 'Other'
                               )),
  other_delegation TEXT,
  priority         TEXT        NOT NULL DEFAULT 'Medium'
                               CHECK (priority IN ('Low', 'Medium', 'High')),
  proposal_text    TEXT        NOT NULL,
  attachments      JSONB       DEFAULT '[]',    -- [{ name, stored_name, mime_type, size, url }]
  status           TEXT        NOT NULL DEFAULT 'Submitted'
                               CHECK (status IN ('Submitted', 'Under review', 'Rejected', 'responded')),
  admin_notes      TEXT,
  submitted_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_by      UUID        REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at      TIMESTAMPTZ
);

-- ── vision_notifications ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vision_notifications (
  id          BIGSERIAL   PRIMARY KEY,
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  proposal_id BIGINT      NOT NULL REFERENCES public.vision_proposals(id) ON DELETE CASCADE,
  message     TEXT        NOT NULL,
  is_read     BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── audit_logs ───────────────────────────────────────────────────────
-- Written server-side via getSupabaseAdmin() — no INSERT policy needed.
-- user_id is nullable to support system-triggered actions.
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id         BIGINT      GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  action     TEXT        NOT NULL,
  user_id    UUID,                              -- nullable: service actions have no user
  target     JSONB,                             -- legacy context blob (kept for backward compat)
  table_name TEXT,                              -- table that was affected
  record_id  TEXT,                              -- affected row ID (as text)
  old_values JSONB,                             -- row state before change
  new_values JSONB,                             -- row state after change
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ─────────────────────────────────────────────────────────────────────
-- 4. INDEXES
-- ─────────────────────────────────────────────────────────────────────

-- profiles
CREATE INDEX IF NOT EXISTS idx_profiles_status    ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role      ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_public ON public.profiles(is_public);

-- events
CREATE INDEX IF NOT EXISTS idx_events_event_date  ON public.events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_slug        ON public.events(slug);

-- gallery_images
CREATE INDEX IF NOT EXISTS idx_gallery_event_id   ON public.gallery_images(event_id);

-- contact_messages
CREATE INDEX IF NOT EXISTS idx_contact_messages_user_id ON public.contact_messages(user_id);

-- blogs
CREATE INDEX IF NOT EXISTS idx_blogs_user_id      ON public.blogs(user_id);
CREATE INDEX IF NOT EXISTS idx_blogs_status       ON public.blogs(status);
CREATE INDEX IF NOT EXISTS idx_blogs_slug         ON public.blogs(slug);

-- news
CREATE INDEX IF NOT EXISTS idx_news_user_id       ON public.news(user_id);

-- vision_proposals
CREATE INDEX IF NOT EXISTS idx_proposals_user_id     ON public.vision_proposals(user_id);
CREATE INDEX IF NOT EXISTS idx_proposals_status      ON public.vision_proposals(status);
CREATE INDEX IF NOT EXISTS idx_vision_proposals_reviewed_by ON public.vision_proposals(reviewed_by);

-- vision_notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user           ON public.vision_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read           ON public.vision_notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_vision_notifications_proposal_id ON public.vision_notifications(proposal_id);

-- audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id  ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action   ON public.audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created  ON public.audit_logs(created_at);


-- ─────────────────────────────────────────────────────────────────────
-- 5. TRIGGERS
-- ─────────────────────────────────────────────────────────────────────

-- Auto-create profile on new auth signup
CREATE OR REPLACE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- updated_at auto-maintenance
CREATE OR REPLACE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_profile_updates();

CREATE OR REPLACE TRIGGER trg_blogs_updated_at
  BEFORE UPDATE ON public.blogs
  FOR EACH ROW EXECUTE FUNCTION public.handle_blog_updates();

CREATE OR REPLACE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON public.events
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER trg_gallery_images_updated_at
  BEFORE UPDATE ON public.gallery_images
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER trg_news_updated_at
  BEFORE UPDATE ON public.news
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE TRIGGER trg_proposals_updated_at
  BEFORE UPDATE ON public.vision_proposals
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Keep skills_text in sync with skills array (fires on INSERT and UPDATE)
CREATE OR REPLACE TRIGGER trg_sync_skills_text
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_skills_text();


-- ─────────────────────────────────────────────────────────────────────
-- 6. ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────────────

ALTER TABLE public.profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blogs                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vision_proposals     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vision_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs           ENABLE ROW LEVEL SECURITY;

-- NOTE: Policies use `(SELECT auth.uid())` instead of `auth.uid()` so Postgres
-- caches the result once per query (init plan) instead of re-evaluating per row.
-- Public-facing policies are scoped to `anon` only to avoid overlap with
-- authenticated-role policies (authenticated inherits from public).

-- ── profiles ─────────────────────────────────────────────────────────
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT
  TO anon
  USING (is_public = TRUE);

CREATE POLICY "Authenticated users can view profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    is_public = TRUE
    OR user_id = (SELECT auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "Authenticated users can update profiles"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING      ((user_id = (SELECT auth.uid())) OR public.is_admin())
  WITH CHECK ((user_id = (SELECT auth.uid())) OR public.is_admin());

CREATE POLICY "Admins can delete profiles"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── events ───────────────────────────────────────────────────────────
CREATE POLICY "Events are publicly viewable"
  ON public.events FOR SELECT
  USING (TRUE);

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

-- ── gallery_images ───────────────────────────────────────────────────
CREATE POLICY "Gallery images are publicly viewable"
  ON public.gallery_images FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can insert gallery images"
  ON public.gallery_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete gallery images"
  ON public.gallery_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── contact_messages ─────────────────────────────────────────────────
CREATE POLICY "Authenticated users can submit own contact messages"
  ON public.contact_messages FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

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

-- ── blogs ─────────────────────────────────────────────────────────────
CREATE POLICY "Approved blogs are publicly viewable"
  ON public.blogs FOR SELECT
  TO anon
  USING (status = 'approved');

CREATE POLICY "Authenticated users can view blogs"
  ON public.blogs FOR SELECT
  TO authenticated
  USING (
    status = 'approved'
    OR user_id = (SELECT auth.uid())
    OR public.is_admin()
  );

CREATE POLICY "Active users can create blogs"
  ON public.blogs FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE user_id = (SELECT auth.uid()) AND status = 'active'
    )
  );

CREATE POLICY "Authenticated users can update blogs"
  ON public.blogs FOR UPDATE
  TO authenticated
  USING (
    public.is_admin()
    OR (user_id = (SELECT auth.uid()) AND status IN ('pending', 'rejected'))
  )
  WITH CHECK (
    public.is_admin()
    OR user_id = (SELECT auth.uid())
  );

CREATE POLICY "Admins can delete blogs"
  ON public.blogs FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── news ─────────────────────────────────────────────────────────────
CREATE POLICY "Published news is publicly viewable"
  ON public.news FOR SELECT
  USING (status = 'published');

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

-- ── vision_proposals ─────────────────────────────────────────────────
CREATE POLICY "Authenticated users can view proposals"
  ON public.vision_proposals FOR SELECT
  TO authenticated
  USING ((user_id = (SELECT auth.uid())) OR public.is_admin());

CREATE POLICY "Active users can submit proposals"
  ON public.vision_proposals FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE user_id = (SELECT auth.uid()) AND status = 'active'
    )
  );

CREATE POLICY "Admins can update proposals"
  ON public.vision_proposals FOR UPDATE
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can delete proposals"
  ON public.vision_proposals FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ── vision_notifications ─────────────────────────────────────────────
CREATE POLICY "Users can view own notifications"
  ON public.vision_notifications FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users can update own notifications"
  ON public.vision_notifications FOR UPDATE
  TO authenticated
  USING      (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Admins can insert notifications"
  ON public.vision_notifications FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

-- ── audit_logs ───────────────────────────────────────────────────────
-- No INSERT policy — writes go through service_role (bypasses RLS).
CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs FOR SELECT
  USING (public.is_admin());


-- ─────────────────────────────────────────────────────────────────────
-- 7. STORAGE POLICIES
-- ─────────────────────────────────────────────────────────────────────
-- Buckets (create manually in Supabase Dashboard → Storage):
--   "profiles"   — public  — user avatars
--   "events"     — public  — event cover images
--   "gallery"    — public  — event photo albums
--   "blogs"      — public  — blog featured images
--   "vision2035" — private — proposal attachments (served via signed URLs)

-- NOTE: Public buckets (profiles/events/gallery/blogs) intentionally have NO
-- SELECT policy on storage.objects. Files are served via the public CDN URL
-- (getPublicUrl / /storage/v1/object/public/...), which does not consult RLS.
-- Adding a SELECT policy would only enable list/enumeration — a security risk.

-- ── profiles bucket ───────────────────────────────────────────────────
CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'profiles'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'profiles'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY "Users can delete own avatar"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'profiles'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- ── events bucket ─────────────────────────────────────────────────────
CREATE POLICY "Admins can upload event images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'events' AND public.is_admin());

CREATE POLICY "Admins can update event images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'events' AND public.is_admin());

CREATE POLICY "Admins can delete event images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'events' AND public.is_admin());

-- ── gallery bucket ────────────────────────────────────────────────────
CREATE POLICY "Admins can upload gallery photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'gallery' AND public.is_admin());

CREATE POLICY "Admins can delete gallery photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'gallery' AND public.is_admin());

-- ── blogs bucket ──────────────────────────────────────────────────────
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

-- ── vision2035 bucket (PRIVATE) ───────────────────────────────────────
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

CREATE POLICY "Admins can delete proposal attachments"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'vision2035' AND public.is_admin());

CREATE POLICY "Users can delete own attachments"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'vision2035'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );
