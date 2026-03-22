-- ============================================================
-- GYAN 2.0 - Latest Schema from Supabase (dumped 2026-03-21)
-- ============================================================

-- ============================================================
-- FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid()
    AND role = 'admin'
    AND status = 'active'
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION public.handle_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.handle_profile_updates()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.role = OLD.role;
    -- Allow pending -> active for own profile (account verification)
    IF NOT (OLD.status = 'pending' AND NEW.status = 'active' AND NEW.user_id = auth.uid()) THEN
      NEW.status = OLD.status;
    END IF;
  END IF;
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.handle_blog_updates()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
BEGIN
  NEW.status := OLD.status;
  RETURN NEW;
END;
$function$;

-- ============================================================
-- TABLES
-- ============================================================

-- profiles
CREATE TABLE public.profiles (
  user_id uuid NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'user'::text CHECK (role = ANY (ARRAY['user'::text, 'admin'::text])),
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'suspended'::text])),
  bio text,
  profession text,
  country text,
  skills text,
  photo_url text,
  social_links jsonb DEFAULT '{}'::jsonb,
  is_public boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- blogs
CREATE TABLE public.blogs (
  id bigint NOT NULL PRIMARY KEY DEFAULT nextval('blogs_id_seq'::regclass),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text,
  content text NOT NULL,
  featured_image text,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

-- events
CREATE TABLE public.events (
  id bigint NOT NULL PRIMARY KEY DEFAULT nextval('events_id_seq'::regclass),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL,
  event_date timestamp with time zone NOT NULL,
  location text,
  image_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  registration_enabled boolean NOT NULL DEFAULT false,
  registration_url text,
  registration_deadline timestamp with time zone,
  event_status text NOT NULL DEFAULT 'upcoming'::text CHECK (event_status = ANY (ARRAY['upcoming'::text, 'past'::text])),
  posted_date timestamp with time zone DEFAULT now()
);
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- gallery_images
CREATE TABLE public.gallery_images (
  id bigint NOT NULL PRIMARY KEY DEFAULT nextval('gallery_images_id_seq'::regclass),
  event_id bigint REFERENCES events(id) ON DELETE SET NULL,
  title text,
  image_url text NOT NULL,
  uploaded_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;

-- contact_messages
CREATE TABLE public.contact_messages (
  id bigint NOT NULL PRIMARY KEY DEFAULT nextval('contact_messages_id_seq'::regclass),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new'::text CHECK (status = ANY (ARRAY['new'::text, 'read'::text, 'replied'::text])),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- news
CREATE TABLE public.news (
  id bigint NOT NULL PRIMARY KEY DEFAULT nextval('news_id_seq'::regclass),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text,
  content text NOT NULL,
  featured_image text,
  status text NOT NULL DEFAULT 'draft'::text CHECK (status = ANY (ARRAY['draft'::text, 'published'::text])),
  published_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;

-- vision_proposals
CREATE TABLE public.vision_proposals (
  id bigint NOT NULL PRIMARY KEY DEFAULT nextval('vision_proposals_id_seq'::regclass),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category = ANY (ARRAY['Policy Recommendations'::text, 'Local issue/grievance'::text, 'Technical solution'::text, 'Visionary Concept'::text, 'Other'::text])),
  other_category text,
  delegation text NOT NULL CHECK (delegation = ANY (ARRAY['Ministry of Finance'::text, 'National Planning Commission'::text, 'Municipality'::text, 'Local Level'::text, 'Other'::text])),
  other_delegation text,
  priority text NOT NULL DEFAULT 'Medium'::text CHECK (priority = ANY (ARRAY['Low'::text, 'Medium'::text, 'High'::text])),
  proposal_text text NOT NULL,
  attachments jsonb DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'Submitted'::text CHECK (status = ANY (ARRAY['Submitted'::text, 'Under review'::text, 'Rejected'::text, 'Check Your Mail'::text])),
  submitted_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamp with time zone,
  admin_notes text
);
ALTER TABLE public.vision_proposals ENABLE ROW LEVEL SECURITY;

-- vision_notifications
CREATE TABLE public.vision_notifications (
  id bigint NOT NULL PRIMARY KEY DEFAULT nextval('vision_notifications_id_seq'::regclass),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  proposal_id bigint NOT NULL REFERENCES vision_proposals(id) ON DELETE CASCADE,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.vision_notifications ENABLE ROW LEVEL SECURITY;

-- audit_logs
CREATE TABLE public.audit_logs (
  id bigint NOT NULL PRIMARY KEY,
  action text NOT NULL,
  admin_id uuid NOT NULL,
  target jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX idx_audit_logs_action ON public.audit_logs USING btree (action);
CREATE INDEX idx_audit_logs_admin_id ON public.audit_logs USING btree (admin_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs USING btree (created_at);
CREATE INDEX idx_blogs_slug ON public.blogs USING btree (slug);
CREATE INDEX idx_blogs_status ON public.blogs USING btree (status);
CREATE INDEX idx_blogs_user_id ON public.blogs USING btree (user_id);
CREATE INDEX idx_events_event_date ON public.events USING btree (event_date);
CREATE INDEX idx_events_slug ON public.events USING btree (slug);
CREATE INDEX idx_gallery_event_id ON public.gallery_images USING btree (event_id);
CREATE INDEX idx_profiles_is_public ON public.profiles USING btree (is_public);
CREATE INDEX idx_profiles_role ON public.profiles USING btree (role);
CREATE INDEX idx_profiles_status ON public.profiles USING btree (status);
CREATE INDEX idx_notifications_read ON public.vision_notifications USING btree (is_read);
CREATE INDEX idx_notifications_user ON public.vision_notifications USING btree (user_id);
CREATE INDEX idx_proposals_status ON public.vision_proposals USING btree (status);
CREATE INDEX idx_proposals_user_id ON public.vision_proposals USING btree (user_id);

-- ============================================================
-- TRIGGERS
-- ============================================================

CREATE TRIGGER trg_blogs_updated_at BEFORE UPDATE ON public.blogs FOR EACH ROW EXECUTE FUNCTION handle_blog_updates();
CREATE TRIGGER trg_news_updated_at BEFORE UPDATE ON public.news FOR EACH ROW EXECUTE FUNCTION handle_updated_at();
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION handle_profile_updates();
CREATE TRIGGER trg_proposals_updated_at BEFORE UPDATE ON public.vision_proposals FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- Note: handle_new_user() trigger is on auth.users (managed by Supabase Auth):
-- CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- profiles
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admins can update any profile" ON public.profiles FOR UPDATE TO authenticated USING (is_admin());
CREATE POLICY "Admins can delete profiles" ON public.profiles FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT TO public USING (is_public = true);

-- blogs
CREATE POLICY "Admins can view all blogs" ON public.blogs FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admins can update any blog" ON public.blogs FOR UPDATE TO authenticated USING (is_admin());
CREATE POLICY "Admins can delete blogs" ON public.blogs FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Active users can create blogs" ON public.blogs FOR INSERT TO authenticated WITH CHECK ((user_id = auth.uid()) AND (EXISTS (SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.status = 'active')));
CREATE POLICY "Users can view own blogs" ON public.blogs FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can update own blogs" ON public.blogs FOR UPDATE TO authenticated USING ((user_id = auth.uid()) AND (status = ANY (ARRAY['pending', 'rejected']))) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Approved blogs are publicly viewable" ON public.blogs FOR SELECT TO public USING (status = 'approved');

-- events
CREATE POLICY "Events are publicly viewable" ON public.events FOR SELECT TO public USING (true);
CREATE POLICY "Admins can insert events" ON public.events FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admins can update events" ON public.events FOR UPDATE TO authenticated USING (is_admin());
CREATE POLICY "Admins can delete events" ON public.events FOR DELETE TO authenticated USING (is_admin());

-- gallery_images
CREATE POLICY "Gallery images are publicly viewable" ON public.gallery_images FOR SELECT TO public USING (true);
CREATE POLICY "Admins can insert gallery images" ON public.gallery_images FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admins can delete gallery images" ON public.gallery_images FOR DELETE TO authenticated USING (is_admin());

-- contact_messages
CREATE POLICY "Admins can view contact messages" ON public.contact_messages FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admins can update contact message status" ON public.contact_messages FOR UPDATE TO authenticated USING (is_admin());
CREATE POLICY "Admins can delete contact messages" ON public.contact_messages FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Authenticated users can submit own contact messages" ON public.contact_messages FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));

-- news
CREATE POLICY "Published news is publicly viewable" ON public.news FOR SELECT TO public USING (status = 'published');
CREATE POLICY "Admins can insert news" ON public.news FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Admins can update news" ON public.news FOR UPDATE TO authenticated USING (is_admin());
CREATE POLICY "Admins can delete news" ON public.news FOR DELETE TO authenticated USING (is_admin());

-- vision_proposals
CREATE POLICY "Admins can view all proposals" ON public.vision_proposals FOR SELECT TO authenticated USING (is_admin());
CREATE POLICY "Admins can update proposals" ON public.vision_proposals FOR UPDATE TO authenticated USING (is_admin());
CREATE POLICY "Admins can delete proposals" ON public.vision_proposals FOR DELETE TO authenticated USING (is_admin());
CREATE POLICY "Active users can submit proposals" ON public.vision_proposals FOR INSERT TO authenticated WITH CHECK ((user_id = auth.uid()) AND (EXISTS (SELECT 1 FROM profiles WHERE profiles.user_id = auth.uid() AND profiles.status = 'active')));
CREATE POLICY "Users can view own proposals" ON public.vision_proposals FOR SELECT TO authenticated USING (user_id = auth.uid());

-- vision_notifications
CREATE POLICY "Admins can insert notifications" ON public.vision_notifications FOR INSERT TO authenticated WITH CHECK (is_admin());
CREATE POLICY "Users can view own notifications" ON public.vision_notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can update own notifications" ON public.vision_notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- audit_logs
CREATE POLICY "Admins can view audit logs" ON public.audit_logs FOR SELECT TO public USING (is_admin());
