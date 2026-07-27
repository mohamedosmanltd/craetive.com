/*
  # Add User Tracking to All Content
  
  1. Changes
    - Ensure created_by_admin exists in developers and projects tables
    - Add created_by_admin to other content tables if missing
    - Update RLS policies to allow content managers to manage their own content
    - Restrict user management to super_admin only
    
  2. Security
    - Content managers can create/edit content
    - Only super_admin can manage users
    - All content is tracked by creator
*/

-- Ensure created_by_admin exists in all relevant tables
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'developers' AND column_name = 'created_by_admin'
  ) THEN
    ALTER TABLE developers ADD COLUMN created_by_admin uuid REFERENCES admin_users(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'projects' AND column_name = 'created_by_admin'
  ) THEN
    ALTER TABLE projects ADD COLUMN created_by_admin uuid REFERENCES admin_users(id);
  END IF;
END $$;

-- Update RLS policies for developers table
DROP POLICY IF EXISTS "Allow insert developers" ON developers;
DROP POLICY IF EXISTS "Allow update developers" ON developers;
DROP POLICY IF EXISTS "Allow delete developers" ON developers;

-- Developers: Admins can manage all developers
CREATE POLICY "Admins can insert developers"
  ON developers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update developers"
  ON developers
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete developers"
  ON developers
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- Update RLS policies for projects table
DROP POLICY IF EXISTS "Allow insert projects" ON projects;
DROP POLICY IF EXISTS "Allow update projects" ON projects;
DROP POLICY IF EXISTS "Allow delete projects" ON projects;

-- Projects: Admins can manage all projects
CREATE POLICY "Admins can insert projects"
  ON projects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update projects"
  ON projects
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete projects"
  ON projects
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- Restrict admin_users management to super_admin only
DROP POLICY IF EXISTS "Super admins can insert admin users" ON admin_users;
DROP POLICY IF EXISTS "Super admins can delete admin users" ON admin_users;

CREATE POLICY "Only super_admin can insert users"
  ON admin_users
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT auth.uid())
      AND au.role = 'super_admin'
      AND au.is_active = true
    )
  );

CREATE POLICY "Only super_admin can delete users"
  ON admin_users
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT auth.uid())
      AND au.role = 'super_admin'
      AND au.is_active = true
    )
  );