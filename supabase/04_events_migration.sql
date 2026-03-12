-- ============================================================
-- GYAN 2.0 — Migration 04: Extended Events Table Columns
-- Run this in Supabase SQL Editor BEFORE using the Events admin.
-- These columns are already declared in src/types/index.ts but
-- were missing from the initial schema in 01_schema.sql.
-- ============================================================

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS registration_enabled   BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS registration_url       TEXT,
  ADD COLUMN IF NOT EXISTS registration_deadline  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS event_status           TEXT NOT NULL DEFAULT 'upcoming'
                             CHECK (event_status IN ('upcoming', 'past')),
  ADD COLUMN IF NOT EXISTS posted_date            TIMESTAMPTZ DEFAULT NOW();

-- Backfill event_status for existing rows based on event_date
UPDATE public.events
SET event_status = CASE
  WHEN event_date < NOW() THEN 'past'
  ELSE 'upcoming'
END
WHERE event_status = 'upcoming';
