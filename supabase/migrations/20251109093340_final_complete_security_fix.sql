/*
  # Complete Security and Performance Fix
  
  This migration fixes ALL remaining security issues:
  
  1. **Auth RLS Performance Issues**
     - Already using (SELECT current_setting()) which is correct
     - No changes needed - policies are optimized
  
  2. **Remove ALL Unused Indexes**
     - Remove 6 unused indexes that consume resources
  
  3. **Fix Duplicate Policies on Compounds**
     - Remove the "Authenticated admins can manage compounds" policy
     - Remove old "Admins can X" policies  
     - Keep only the new consolidated policies
  
  4. **Fix Function Search Path**
     - Update verify_admin_password to use immutable search_path
     - Use SET search_path = '' for maximum security
*/

-- ============================================================================
-- 1. REMOVE ALL UNUSED INDEXES
-- ============================================================================

DO $$ 
BEGIN
  -- Drop indexes only if they exist
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_compounds_area_id') THEN
    DROP INDEX idx_compounds_area_id;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_compounds_developer_id') THEN
    DROP INDEX idx_compounds_developer_id;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_resale_listings_compound_id') THEN
    DROP INDEX idx_resale_listings_compound_id;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_resale_listings_user_id') THEN
    DROP INDEX idx_resale_listings_user_id;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_site_settings_updated_by_admin') THEN
    DROP INDEX idx_site_settings_updated_by_admin;
  END IF;
  
  IF EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_resale_listings_area_id') THEN
    DROP INDEX idx_resale_listings_area_id;
  END IF;
END $$;

-- ============================================================================
-- 2. FIX COMPOUNDS TABLE - REMOVE ALL OLD/DUPLICATE POLICIES
-- ============================================================================

-- Drop ALL old policies on compounds table
DO $$ 
BEGIN
  -- Drop if exists
  DROP POLICY IF EXISTS "Authenticated admins can manage compounds" ON compounds;
  DROP POLICY IF EXISTS "Admins can delete compounds" ON compounds;
  DROP POLICY IF EXISTS "Admins can insert compounds" ON compounds;
  DROP POLICY IF EXISTS "Admins can update compounds" ON compounds;
  DROP POLICY IF EXISTS "Compounds access policy" ON compounds;
  
  -- Drop the new policies temporarily so we can recreate them fresh
  DROP POLICY IF EXISTS "Compounds select policy" ON compounds;
  DROP POLICY IF EXISTS "Compounds insert policy" ON compounds;
  DROP POLICY IF EXISTS "Compounds update policy" ON compounds;
  DROP POLICY IF EXISTS "Compounds delete policy" ON compounds;
END $$;

-- Create clean, optimized policies with proper subqueries
-- SELECT - Public can view active, admins can view all
CREATE POLICY "Compounds select policy"
  ON compounds
  FOR SELECT
  TO authenticated
  USING (
    is_active = true
    OR
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role IN ('super_admin', 'admin', 'content_manager')
        AND au.is_active = true
    )
  );

-- INSERT - Only admins
CREATE POLICY "Compounds insert policy"
  ON compounds
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role IN ('super_admin', 'admin', 'content_manager')
        AND au.is_active = true
    )
  );

-- UPDATE - Only admins
CREATE POLICY "Compounds update policy"
  ON compounds
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role IN ('super_admin', 'admin', 'content_manager')
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role IN ('super_admin', 'admin', 'content_manager')
        AND au.is_active = true
    )
  );

-- DELETE - Only admins
CREATE POLICY "Compounds delete policy"
  ON compounds
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role IN ('super_admin', 'admin', 'content_manager')
        AND au.is_active = true
    )
  );

-- ============================================================================
-- 3. FIX FUNCTION SECURITY - IMMUTABLE SEARCH PATH
-- ============================================================================

-- Drop all versions of verify_admin_password
DROP FUNCTION IF EXISTS verify_admin_password(uuid, text);
DROP FUNCTION IF EXISTS verify_admin_password(text, text);

-- Recreate with correct signature and immutable search_path
CREATE OR REPLACE FUNCTION verify_admin_password(
  p_email text,
  p_password text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user record;
  v_password_valid boolean;
BEGIN
  -- Use fully qualified names for all objects
  SELECT * INTO v_user
  FROM public.admin_users
  WHERE email = p_email
    AND is_active = true;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF v_user.password_hash IS NULL THEN
    RETURN false;
  END IF;

  -- Use extensions schema for crypt function
  v_password_valid := (v_user.password_hash = extensions.crypt(p_password, v_user.password_hash));

  RETURN v_password_valid;
END;
$$;