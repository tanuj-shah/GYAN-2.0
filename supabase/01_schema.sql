-- =====================================================
-- GYAN 2.0 — Supabase PostgreSQL Schema
-- Run this in: Supabase Dashboard → SQL Editor
-- Replaces: database/schema.sql + migrations/
-- =====================================================

-- ── Helper: UUID extension ────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── 1. profiles ──────────────────────────────────────────────────────────────
-- Extends Supabase Auth (auth.users). Linked via UUID.
-- Replaces: users table (auth handed to Supabase) + profiles table (MySQL)
CREATE TABLE IF NOT EXISTS public.profiles (
  user_id       UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT NOT NULL,
  email         TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended')),
  bio           TEXT,
  profession    TEXT,
  country       TEXT,
  skills        TEXT,                             -- Comma-separated values
  photo_url     TEXT,
  social_links  JSONB DEFAULT '{}',               -- { linkedin, twitter, github, ... }
  is_public     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 2. events ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.events (
  id            BIGSERIAL PRIMARY KEY,
  title         TEXT NOT NULL,
  slug          TEXT NOT NULL UNIQUE,
  description   TEXT NOT NULL,
  event_date    TIMESTAMPTZ NOT NULL,
  location      TEXT,
  image_url     TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 3. gallery_images ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id            BIGSERIAL PRIMARY KEY,
  event_id      BIGINT REFERENCES public.events(id) ON DELETE SET NULL,
  title         TEXT,
  image_url     TEXT NOT NULL,
  uploaded_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 4. contact_messages ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id            BIGSERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  subject       TEXT NOT NULL,
  message       TEXT NOT NULL,
  status        TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 5. blogs ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.blogs (
  id              BIGSERIAL PRIMARY KEY,
  user_id         UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           TEXT NOT NULL,
  slug            TEXT NOT NULL UNIQUE,
  excerpt         TEXT,
  content         TEXT NOT NULL,
  featured_image  TEXT,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 6. news ───────────────────────────────────────────────────────────────────
-- ⚠️  DEPRECATED / ORPHANED: This table is not referenced by any application code.
-- It was part of the original schema but no feature was implemented for it.
-- Decision: Keep for now. If no news feature is built by next release, DROP this table.
CREATE TABLE IF NOT EXISTS public.news (
  id              BIGSERIAL PRIMARY KEY,
  title           TEXT NOT NULL,
  slug            TEXT NOT NULL UNIQUE,
  excerpt         TEXT,
  content         TEXT NOT NULL,
  featured_image  TEXT,
  status          TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── 7. vision_proposals ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vision_proposals (
  id                BIGSERIAL PRIMARY KEY,
  user_id           UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  category          TEXT NOT NULL CHECK (category IN (
                      'Policy Recommendations',
                      'Local issue/grievance',
                      'Technical solution',
                      'Visionary Concept',
                      'Other'
                    )),
  other_category    TEXT,
  delegation        TEXT NOT NULL CHECK (delegation IN (
                      'Ministry of Finance',
                      'National Planning Commission',
                      'Municipality',
                      'Local Level',
                      'Other'
                    )),
  other_delegation  TEXT,
  priority          TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
  proposal_text     TEXT NOT NULL,
  attachments       JSONB DEFAULT '[]',           -- Array of { name, url, size, type }
  status            TEXT NOT NULL DEFAULT 'Submitted' CHECK (status IN (
                      'Submitted',
                      'Under review',
                      'Rejected',
                      'Check Your Mail'
                    )),
  submitted_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_by       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at       TIMESTAMPTZ
);

-- ── 8. vision_notifications ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.vision_notifications (
  id            BIGSERIAL PRIMARY KEY,
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  proposal_id   BIGINT NOT NULL REFERENCES public.vision_proposals(id) ON DELETE CASCADE,
  message       TEXT NOT NULL,
  is_read       BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Indexes ───────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_profiles_status     ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_role       ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_public  ON public.profiles(is_public);
CREATE INDEX IF NOT EXISTS idx_events_event_date   ON public.events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_slug         ON public.events(slug);
CREATE INDEX IF NOT EXISTS idx_gallery_event_id    ON public.gallery_images(event_id);
CREATE INDEX IF NOT EXISTS idx_blogs_user_id       ON public.blogs(user_id);
CREATE INDEX IF NOT EXISTS idx_blogs_status        ON public.blogs(status);
CREATE INDEX IF NOT EXISTS idx_blogs_slug          ON public.blogs(slug);
CREATE INDEX IF NOT EXISTS idx_proposals_user_id   ON public.vision_proposals(user_id);
CREATE INDEX IF NOT EXISTS idx_proposals_status    ON public.vision_proposals(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user  ON public.vision_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read  ON public.vision_notifications(is_read);

-- ── Auto-update updated_at ────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ── Security: Prevent Privilege Escalation ────────────────────────────────────
-- Protect sensitive columns from being updated by ordinary users via the API
CREATE OR REPLACE FUNCTION public.handle_profile_updates()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.role = OLD.role;
    -- Allow pending → active for own profile (account verification)
    IF NOT (OLD.status = 'pending' AND NEW.status = 'active' AND NEW.user_id = auth.uid()) THEN
      NEW.status = OLD.status;
    END IF;
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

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

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_profile_updates();

CREATE TRIGGER trg_blogs_updated_at
  BEFORE UPDATE ON public.blogs
  FOR EACH ROW EXECUTE FUNCTION public.handle_blog_updates();

CREATE TRIGGER trg_news_updated_at
  BEFORE UPDATE ON public.news
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_proposals_updated_at
  BEFORE UPDATE ON public.vision_proposals
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ── Auto-create profile on signup ─────────────────────────────────────────────
-- Triggered when a new user signs up via Supabase Auth.
-- Replaces: PHP register.php INSERT INTO profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER trg_on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ── Helper: is_admin() for RLS ────────────────────────────────────────────────
-- Used in RLS policies. SECURITY DEFINER avoids recursion.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid()
    AND role = 'admin'
    AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
