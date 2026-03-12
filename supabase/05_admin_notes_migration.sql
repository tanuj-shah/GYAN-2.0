-- ════════════════════════════════════════════════════════
-- GYAN 2.0 — Admin Notes Migration
-- Run this in Supabase SQL Editor AFTER 01_schema.sql
-- Adds admin_notes column to vision_proposals
-- ════════════════════════════════════════════════════════

ALTER TABLE public.vision_proposals
  ADD COLUMN IF NOT EXISTS admin_notes TEXT;
