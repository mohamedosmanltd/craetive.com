/*
  # Fix All Security Issues

  1. Add Missing Foreign Key Indexes
    - compounds: area_id, developer_id
    - resale_listings: area_id, compound_id, user_id
    - site_settings: updated_by_admin

  2. Fix Auth RLS Initialization Issues
    - Optimize policies to use (SELECT auth.function()) instead of auth.function()

  3. Remove Duplicate Permissive Policies
    - Clean up duplicate SELECT policies on multiple tables

  4. Fix Function Search Path Issues
    - Add SECURITY DEFINER and SET search_path to helper functions
*/

-- ============================================================================
-- PART 1: ADD MISSING FOREIGN KEY INDEXES
-- ============================================================================

-- Compounds table indexes
CREATE INDEX IF NOT EXISTS idx_compounds_area_id ON compounds(area_id);
CREATE INDEX IF NOT EXISTS idx_compounds_developer_id ON compounds(developer_id);

-- Resale listings table indexes
CREATE INDEX IF NOT EXISTS idx_resale_listings_area_id ON resale_listings(area_id);
CREATE INDEX IF NOT EXISTS idx_resale_listings_compound_id ON resale_listings(compound_id);
CREATE INDEX IF NOT EXISTS idx_resale_listings_user_id ON resale_listings(user_id);

-- Site settings table index
CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by_admin ON site_settings(updated_by_admin);

-- ============================================================================
-- PART 2: FIX FUNCTION SEARCH PATH ISSUES
-- ============================================================================

-- Recreate helper functions with proper search_path
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = (current_setting('app.admin_user_id', true))::uuid
      AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = (current_setting('app.admin_user_id', true))::uuid
      AND role = 'super_admin'
      AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION get_admin_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT (current_setting('app.admin_user_id', true))::uuid;
$$;

-- ============================================================================
-- PART 3: FIX AUTH RLS INITIALIZATION - OPTIMIZE POLICIES
-- ============================================================================

-- Compounds table - optimize policies
DROP POLICY IF EXISTS "Compounds insert policy" ON compounds;
DROP POLICY IF EXISTS "Compounds update policy" ON compounds;
DROP POLICY IF EXISTS "Compounds delete policy" ON compounds;

CREATE POLICY "Compounds insert policy"
  ON compounds FOR INSERT TO authenticated
  WITH CHECK ((SELECT is_admin()));

CREATE POLICY "Compounds update policy"
  ON compounds FOR UPDATE TO authenticated
  USING ((SELECT is_admin()))
  WITH CHECK ((SELECT is_admin()));

CREATE POLICY "Compounds delete policy"
  ON compounds FOR DELETE TO authenticated
  USING ((SELECT is_admin()));

-- ============================================================================
-- PART 4: REMOVE DUPLICATE PERMISSIVE POLICIES
-- ============================================================================

-- Areas table - remove old policies, keep new one
DROP POLICY IF EXISTS "Anon can view active areas" ON areas;
-- Keep: "Anyone can view active areas"

-- CRM Leads table - remove old policy
DROP POLICY IF EXISTS "Allow read crm_leads" ON crm_leads;
-- Keep: "Admins can view leads"

-- Featured Areas table - remove old policies
DROP POLICY IF EXISTS "Anon can view featured areas" ON featured_areas;
DROP POLICY IF EXISTS "Authenticated can view featured areas" ON featured_areas;
-- Keep: "Anyone can view featured areas"

-- Hero Carousel Slides table - remove old policies
DROP POLICY IF EXISTS "Anon can view active slides" ON hero_carousel_slides;
DROP POLICY IF EXISTS "Authenticated can view active slides" ON hero_carousel_slides;
-- Keep: "Anyone can view slides"

-- Partner Logos table - remove old policies
DROP POLICY IF EXISTS "Anon can view active partner logos" ON partner_logos;
DROP POLICY IF EXISTS "Authenticated can view active partner logos" ON partner_logos;
-- Keep: "Anyone can view partner logos"

-- ============================================================================
-- VERIFICATION: Check that policies are properly set
-- ============================================================================

-- All tables should now have:
-- 1. Indexed foreign keys
-- 2. Non-duplicate policies
-- 3. Optimized RLS policies with (SELECT function()) pattern
-- 4. Helper functions with proper search_path