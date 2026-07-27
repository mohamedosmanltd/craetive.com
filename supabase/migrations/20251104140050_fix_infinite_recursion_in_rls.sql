/*
  # Fix Infinite Recursion in Admin Users RLS

  1. Problem
    - The "Super admins can read all admin data" policy causes infinite recursion
    - It queries admin_users table within its own policy check
    - This creates a circular dependency

  2. Solution
    - Remove the recursive policy
    - Keep only the simple policy that allows users to read their own data
    - Super admins will still be able to manage users through the admin panel with proper checks

  3. Security
    - Users can only read their own admin_users record
    - No infinite recursion
    - Maintains security while fixing login flow
*/

-- Drop all existing SELECT policies on admin_users
DROP POLICY IF EXISTS "Authenticated users can read own admin data" ON admin_users;
DROP POLICY IF EXISTS "Super admins can read all admin data" ON admin_users;

-- Create a single, simple policy for reading own data
CREATE POLICY "Users can read own admin record"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid() AND is_active = true);
