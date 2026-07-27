/*
  # Allow Service Role to Bypass RLS for Projects Table

  1. Problem
    - Edge function uses Service Role Key but RLS blocks it
    - Service role should bypass RLS policies by default
    - Need to add explicit bypass policy for service_role

  2. Changes
    - Add policy to allow service_role to perform all operations
    - This is standard practice for admin operations via edge functions

  3. Security
    - Service role is only accessible from server-side (edge functions)
    - Client cannot access service role key
    - Admin authentication is verified in edge function before operations
*/

-- Allow service_role to bypass all RLS on projects
CREATE POLICY "Service role bypass for projects"
  ON projects
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
