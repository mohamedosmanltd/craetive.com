/*
  # Fix Admin Users SELECT Policy

  1. Changes
    - Drop the restrictive SELECT policy that only allows users to see themselves
    - Create new SELECT policy that allows:
      - Super admins to see all admin users
      - Other users to see only their own record
  
  2. Security
    - Maintains RLS protection
    - Super admins get full visibility
    - Regular users get limited visibility
*/

-- Drop the old restrictive policy
DROP POLICY IF EXISTS "Users can read own admin record" ON admin_users;

-- Create new flexible policy
CREATE POLICY "Admin users read access"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    -- Super admins can see all users
    EXISTS (
      SELECT 1 FROM admin_users AS au
      WHERE au.id = auth.uid()
        AND au.role = 'super_admin'
        AND au.is_active = true
    )
    OR
    -- All users can see their own record
    id = auth.uid()
  );
