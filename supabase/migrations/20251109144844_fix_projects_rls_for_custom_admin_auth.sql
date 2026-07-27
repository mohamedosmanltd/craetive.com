/*
  # Fix Projects Table RLS for Custom Admin Authentication

  1. **Problem**
     - Projects table RLS policies use auth.uid() which doesn't work with custom admin auth
     - Need to use current_setting('app.admin_user_id') instead
  
  2. **Solution**
     - Update all RLS policies to use custom admin authentication
     - Keep public SELECT policy as-is
     - Add optimized subqueries for performance
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can insert projects" ON projects;
DROP POLICY IF EXISTS "Admins can update projects" ON projects;
DROP POLICY IF EXISTS "Admins can delete projects" ON projects;
DROP POLICY IF EXISTS "Anyone can view projects" ON projects;

-- Public can view all projects
CREATE POLICY "Anyone can view projects"
  ON projects
  FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated admins can insert projects
CREATE POLICY "Admins can insert projects"
  ON projects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
        AND au.role IN ('super_admin', 'admin', 'content_manager', 'listings_manager')
    )
  );

-- Only authenticated admins can update projects
CREATE POLICY "Admins can update projects"
  ON projects
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
        AND au.role IN ('super_admin', 'admin', 'content_manager', 'listings_manager')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
        AND au.role IN ('super_admin', 'admin', 'content_manager', 'listings_manager')
    )
  );

-- Only authenticated admins can delete projects
CREATE POLICY "Admins can delete projects"
  ON projects
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
        AND au.role IN ('super_admin', 'admin', 'content_manager', 'listings_manager')
    )
  );