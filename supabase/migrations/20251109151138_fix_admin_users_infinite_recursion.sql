/*
  # Fix Admin Users Infinite Recursion

  The problem is that RLS policies on admin_users table query the same table
  in their conditions, causing infinite recursion. We need to use a helper
  function instead.
*/

-- Create helper function to check if current user is admin (without recursion)
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = (current_setting('app.admin_user_id', true))::uuid
      AND is_active = true
  );
$$;

-- Create helper function to check if current user is super admin
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = (current_setting('app.admin_user_id', true))::uuid
      AND role = 'super_admin'
      AND is_active = true
  );
$$;

-- Create helper function to get current admin user ID
CREATE OR REPLACE FUNCTION get_admin_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT (current_setting('app.admin_user_id', true))::uuid;
$$;

-- Drop all existing policies on admin_users
DROP POLICY IF EXISTS "Admin users can read relevant records" ON admin_users;
DROP POLICY IF EXISTS "Only super_admin can insert users" ON admin_users;
DROP POLICY IF EXISTS "Super admins can manage admin users" ON admin_users;
DROP POLICY IF EXISTS "Only super_admin can delete users" ON admin_users;

-- Create new policies without recursion
-- Allow reading own record or all records if super admin
CREATE POLICY "Admin users can read relevant records"
  ON admin_users
  FOR SELECT
  TO anon, authenticated
  USING (
    id = get_admin_user_id()
    OR is_super_admin()
  );

-- Only super admin can insert new users
CREATE POLICY "Only super_admin can insert users"
  ON admin_users
  FOR INSERT
  TO authenticated
  WITH CHECK (is_super_admin());

-- Super admin can update all, regular admins can only update themselves
CREATE POLICY "Admins can update admin users"
  ON admin_users
  FOR UPDATE
  TO authenticated
  USING (
    is_super_admin()
    OR (id = get_admin_user_id() AND is_active = true)
  )
  WITH CHECK (
    is_super_admin()
    OR (id = get_admin_user_id() AND is_active = true)
  );

-- Only super admin can delete users
CREATE POLICY "Only super_admin can delete users"
  ON admin_users
  FOR DELETE
  TO authenticated
  USING (is_super_admin());