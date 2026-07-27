/*
  # Fix Security Issues - Indexes, Policies, and Function

  1. Missing Foreign Key Indexes
    - Add index for resale_listings.area_id
    - Add index for resale_listings.user_id
    - Add index for site_settings.updated_by_admin

  2. Remove Unused Indexes
    - Drop idx_compounds_area_id
    - Drop idx_compounds_developer_id
    - Drop idx_projects_location
    - Drop idx_compounds_is_active
    - Drop idx_resale_listings_compound_id

  3. Fix Multiple Permissive Policies
    - Consolidate admin_users SELECT policies into restrictive policy
    - Consolidate compounds SELECT policies into restrictive policy

  4. Fix Function Search Path
    - Update increment_resale_views function with stable search_path
*/

-- =============================================
-- 1. Add Missing Foreign Key Indexes
-- =============================================

-- Index for resale_listings.area_id foreign key
CREATE INDEX IF NOT EXISTS idx_resale_listings_area_id 
ON resale_listings(area_id);

-- Index for resale_listings.user_id foreign key
CREATE INDEX IF NOT EXISTS idx_resale_listings_user_id 
ON resale_listings(user_id);

-- Index for site_settings.updated_by_admin foreign key
CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by_admin 
ON site_settings(updated_by_admin);

-- =============================================
-- 2. Remove Unused Indexes
-- =============================================

DROP INDEX IF EXISTS idx_compounds_area_id;
DROP INDEX IF EXISTS idx_compounds_developer_id;
DROP INDEX IF EXISTS idx_projects_location;
DROP INDEX IF EXISTS idx_compounds_is_active;
DROP INDEX IF EXISTS idx_resale_listings_compound_id;

-- =============================================
-- 3. Fix Multiple Permissive Policies
-- =============================================

-- Fix admin_users table - combine SELECT policies into one
DROP POLICY IF EXISTS "Super admins can read all records" ON admin_users;
DROP POLICY IF EXISTS "Users can read own admin record" ON admin_users;

-- Create single comprehensive SELECT policy
CREATE POLICY "Admin users can read relevant records"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    -- User can read own record
    id = auth.uid()
    OR
    -- Super admins can read all records
    is_super_admin()
  );

-- Fix compounds table - combine SELECT policies
DROP POLICY IF EXISTS "Authenticated users can manage compounds" ON compounds;
DROP POLICY IF EXISTS "Public can view active compounds" ON compounds;

-- Recreate separate policies for different roles
CREATE POLICY "Public can view active compounds"
  ON compounds
  FOR SELECT
  TO public
  USING (is_active = true);

CREATE POLICY "Authenticated admins can manage compounds"
  ON compounds
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

-- =============================================
-- 4. Fix Function Search Path
-- =============================================

-- Recreate increment_resale_views function with stable search_path
DROP FUNCTION IF EXISTS increment_resale_views(uuid);

CREATE OR REPLACE FUNCTION increment_resale_views(listing_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  UPDATE resale_listings
  SET views_count = views_count + 1
  WHERE id = listing_id;
END;
$$;
