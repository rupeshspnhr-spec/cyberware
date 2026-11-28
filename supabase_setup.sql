-- ====================================================================
-- CyberAware Centralized Cloud Database Schema (Supabase PostgreSQL)
-- Multi-Platform Unified Backend for Website and Desktop Application
-- ====================================================================
-- Instructions:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard
-- 2. Select your project and navigate to the "SQL Editor" tab.
-- 3. Click "New Query", paste this entire file, and click "Run".
-- ====================================================================

-- 1. Profiles Table (Synchronized user accounts across Web and Desktop)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'citizen',
  avatar_bg TEXT DEFAULT 'bg-emerald-600',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. User Preferences Table (Theme mode: dark/light, Background: slate/navy/oled/warm)
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  theme_mode TEXT NOT NULL DEFAULT 'dark',
  theme_bg TEXT NOT NULL DEFAULT 'slate',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Learning Progress Table (Threat review tracking, tip checks, quiz history)
CREATE TABLE IF NOT EXISTS public.learning_progress (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  reviewed_threat_ids TEXT[] DEFAULT '{}',
  checked_tip_ids TEXT[] DEFAULT '{}',
  quiz_attempts INTEGER DEFAULT 0,
  best_quiz_percentage NUMERIC DEFAULT NULL,
  last_quiz_score JSONB DEFAULT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Message Scans Table (SMS, WhatsApp, Email Threat Analysis History)
CREATE TABLE IF NOT EXISTS public.message_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  snippet TEXT NOT NULL,
  full_text TEXT NOT NULL,
  risk_level TEXT NOT NULL,
  indicative_score INTEGER NOT NULL,
  indicator_count INTEGER NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. URL Scans Table (Phishing, Impersonation, and Link Safety History)
CREATE TABLE IF NOT EXISTS public.url_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  hostname TEXT NOT NULL,
  risk_level TEXT NOT NULL,
  indicative_score INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Quiz Attempts Table (Cyber Safety Assessment Scores and Performance)
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  percentage NUMERIC NOT NULL,
  difficulty TEXT DEFAULT 'All Scenarios',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- Performance Indexes (Fast retrieval for user timelines & dashboards)
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_message_scans_user_time ON public.message_scans(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_url_scans_user_time ON public.url_scans(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_time ON public.quiz_attempts(user_id, created_at DESC);

-- ====================================================================
-- Row Level Security (RLS) - Strict User-Specific Isolation
-- Users can only access, modify, or delete their own authenticated data
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.url_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Preferences Policies
DROP POLICY IF EXISTS "Users can read own preferences" ON public.user_preferences;
CREATE POLICY "Users can read own preferences" ON public.user_preferences FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own preferences" ON public.user_preferences;
CREATE POLICY "Users can update own preferences" ON public.user_preferences FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own preferences" ON public.user_preferences;
CREATE POLICY "Users can insert own preferences" ON public.user_preferences FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Learning Progress Policies
DROP POLICY IF EXISTS "Users can read own progress" ON public.learning_progress;
CREATE POLICY "Users can read own progress" ON public.learning_progress FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own progress" ON public.learning_progress;
CREATE POLICY "Users can update own progress" ON public.learning_progress FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own progress" ON public.learning_progress;
CREATE POLICY "Users can insert own progress" ON public.learning_progress FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Message Scans Policies
DROP POLICY IF EXISTS "Users can read own message scans" ON public.message_scans;
CREATE POLICY "Users can read own message scans" ON public.message_scans FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own message scans" ON public.message_scans;
CREATE POLICY "Users can insert own message scans" ON public.message_scans FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own message scans" ON public.message_scans;
CREATE POLICY "Users can delete own message scans" ON public.message_scans FOR DELETE USING (auth.uid() = user_id);

-- URL Scans Policies
DROP POLICY IF EXISTS "Users can read own url scans" ON public.url_scans;
CREATE POLICY "Users can read own url scans" ON public.url_scans FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own url scans" ON public.url_scans;
CREATE POLICY "Users can insert own url scans" ON public.url_scans FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own url scans" ON public.url_scans;
CREATE POLICY "Users can delete own url scans" ON public.url_scans FOR DELETE USING (auth.uid() = user_id);

-- Quiz Attempts Policies
DROP POLICY IF EXISTS "Users can read own quiz attempts" ON public.quiz_attempts;
CREATE POLICY "Users can read own quiz attempts" ON public.quiz_attempts FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own quiz attempts" ON public.quiz_attempts;
CREATE POLICY "Users can insert own quiz attempts" ON public.quiz_attempts FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own quiz attempts" ON public.quiz_attempts;
CREATE POLICY "Users can delete own quiz attempts" ON public.quiz_attempts FOR DELETE USING (auth.uid() = user_id);

-- ====================================================================
-- Automatic Account Initialization Trigger
-- Populates profile, preferences, and learning progress on auth signup
-- ====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role, avatar_bg)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    COALESCE(new.raw_user_meta_data->>'role', 'citizen'),
    'bg-emerald-600'
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    updated_at = NOW();

  INSERT INTO public.user_preferences (user_id, theme_mode, theme_bg)
  VALUES (new.id, 'dark', 'slate')
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.learning_progress (user_id)
  VALUES (new.id)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ====================================================================
-- Enable Real-Time Replication across Connected Clients
-- ====================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'profiles'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'user_preferences'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.user_preferences;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'learning_progress'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.learning_progress;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'message_scans'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.message_scans;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'url_scans'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.url_scans;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'quiz_attempts'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.quiz_attempts;
  END IF;
END $$;
