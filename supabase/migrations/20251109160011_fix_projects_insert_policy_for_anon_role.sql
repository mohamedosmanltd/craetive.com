/*
  # Fix Projects RLS Policies for Anonymous Role

  1. Problem
    - Current policies require `authenticated` role
    - Admin operations use `anon` role with custom authentication headers
    - This prevents admins from inserting/updating/deleting projects

  2. Changes
    - Drop existing admin policies for INSERT, UPDATE, DELETE
    - Create new policies that work with `anon` role
    - Keep the existing SELECT policy for public access

  3. Security
    - All policies check `is_admin()` function which validates admin_user_id from app settings
    - Admin context is set via `set_admin_context()` RPC before operations
*/

-- Drop existing admin policies
DROP POLICY IF EXISTS "Admins can insert projects" ON projects;
DROP POLICY IF EXISTS "Admins can update projects" ON projects;
DROP POLICY IF EXISTS "Admins can delete projects" ON projects;

-- Create new policies for anon role (used by admin operations)
CREATE POLICY "Admins can insert projects via anon"
  ON projects
  FOR INSERT
  TO anon
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update projects via anon"
  ON projects
  FOR UPDATE
  TO anon
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete projects via anon"
  ON projects
  FOR DELETE
  TO anon
  USING (is_admin());

-- Also allow authenticated role for backward compatibility
CREATE POLICY "Admins can insert projects via authenticated"
  ON projects
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update projects via authenticated"
  ON projects
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete projects via authenticated"
  ON projects
  FOR DELETE
  TO authenticated
  USING (is_admin());
