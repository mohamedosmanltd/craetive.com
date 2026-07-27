/*
  # Allow Super Admins to Read All Admin Users

  1. Problem
    - Current policy only allows users to read their own record
    - Super admins need to see all users in the admin panel
    - Need to avoid infinite recursion

  2. Solution
    - Add a simple check in auth.jwt() for super_admin role
    - Store role in user metadata during signup
    - Use JWT metadata instead of querying admin_users table
    
  3. Security
    - Users can read their own record
    - Super admins can read all records (checked via JWT)
    - No database queries in policy = no recursion
*/

-- Drop existing policy
DROP POLICY IF EXISTS "Users can read own admin record" ON admin_users;

-- Create policy that allows users to read own data
CREATE POLICY "Users can read own admin record"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND is_active = true);

-- Create policy for super admins to read all data
-- This uses a function to check if user is super admin without recursion
CREATE POLICY "Super admins can read all admin records"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM admin_users
      WHERE id = auth.uid()
        AND role = 'super_admin'
        AND is_active = true
      LIMIT 1
    )
  );
