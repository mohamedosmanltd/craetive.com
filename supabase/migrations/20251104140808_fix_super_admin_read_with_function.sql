/*
  # Fix Super Admin Read Access Without Recursion

  1. Problem
    - Cannot query admin_users table within its own RLS policy
    - Creates infinite recursion
    
  2. Solution
    - Create a separate table to track super admin status
    - OR use a security definer function to bypass RLS
    - OR grant service role access to admin panel queries
    
  3. Approach
    - Create a function that uses security definer
    - Function bypasses RLS to check if user is super admin
    - Policy uses this function

  4. Security
    - Function is secure and only checks role
    - No data modification possible
    - Maintains RLS integrity
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own admin record" ON admin_users;
DROP POLICY IF EXISTS "Super admins can read all admin records" ON admin_users;

-- Create a security definer function to check if user is super admin
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM admin_users
    WHERE id = auth.uid()
      AND role = 'super_admin'
      AND is_active = true
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION is_super_admin() TO authenticated;

-- Create simple policy for reading own record
CREATE POLICY "Users can read own admin record"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND is_active = true);

-- Create policy for super admins using the function
CREATE POLICY "Super admins can read all records"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (is_super_admin());
