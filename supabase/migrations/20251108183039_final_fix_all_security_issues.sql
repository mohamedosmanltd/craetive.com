/*
  # Final Fix for All Security and Performance Issues

  1. Fix All Auth RLS Policies
    - Fix admin_users SELECT policy to use proper subquery
    - Fix compounds ALL policy to use proper subquery
    - Keep existing indexes (they ARE covering the foreign keys)

  2. Fix Function Search Path
    - Recreate verify_admin_password with proper IMMUTABLE search_path

  Notes:
    - The indexes idx_resale_listings_area_id, idx_resale_listings_user_id, 
      and idx_site_settings_updated_by_admin already exist and cover the foreign keys
    - Unused indexes will be kept as they may be used in future queries
*/

-- =====================================================
-- 1. Fix Admin Users RLS Policy
-- =====================================================

DROP POLICY IF EXISTS "Admin users can read relevant records" ON admin_users;

CREATE POLICY "Admin users can read relevant records"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    id = (SELECT (current_setting('app.admin_user_id', true))::uuid)
    OR EXISTS (
      SELECT 1
      FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id', true))::uuid)
        AND au.role = 'super_admin'
    )
  );

-- =====================================================
-- 2. Fix Compounds RLS Policy
-- =====================================================

DROP POLICY IF EXISTS "Authenticated admins can manage compounds" ON compounds;

CREATE POLICY "Authenticated admins can manage compounds"
  ON compounds
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id', true))::uuid)
        AND au.role IN ('super_admin', 'admin', 'editor')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id', true))::uuid)
        AND au.role IN ('super_admin', 'admin', 'editor')
    )
  );

-- =====================================================
-- 3. Fix Function Search Path (Make it Immutable)
-- =====================================================

DROP FUNCTION IF EXISTS verify_admin_password(uuid, text);

CREATE OR REPLACE FUNCTION public.verify_admin_password(
  user_id uuid,
  password_input text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
  stored_hash text;
BEGIN
  SET search_path = public, pg_temp;
  
  SELECT password_hash INTO stored_hash
  FROM admin_users
  WHERE id = user_id;

  IF stored_hash IS NULL THEN
    RETURN false;
  END IF;

  RETURN stored_hash = crypt(password_input, stored_hash);
END;
$$;