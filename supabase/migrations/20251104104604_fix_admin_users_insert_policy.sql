/*
  # Fix admin_users RLS policies for user creation

  1. Changes
    - Add INSERT policy to allow authenticated users to create admin users
    - This allows the admin panel to create new admin users
*/

CREATE POLICY "Authenticated users can insert admin users"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (true);
