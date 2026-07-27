/*
  # Fix Admin Login RLS Policy

  1. Changes
    - Drop the restrictive SELECT policy that prevents users from reading their own data after login
    - Add a simpler policy that allows authenticated users to read their own admin_users record
    - This fixes the "Access denied. Not an admin user." error during login

  2. Security
    - Users can only read their own record (id = auth.uid())
    - Policy only applies to authenticated users
    - Maintains security while fixing login flow
*/

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Admin users read access" ON admin_users;

-- Create a new policy that allows users to read their own data
CREATE POLICY "Authenticated users can read own admin data"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Create a separate policy for super admins to read all admin data
CREATE POLICY "Super admins can read all admin data"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = auth.uid()
        AND au.role = 'super_admin'
        AND au.is_active = true
    )
  );
