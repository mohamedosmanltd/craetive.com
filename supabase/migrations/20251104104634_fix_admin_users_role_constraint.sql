/*
  # Fix admin_users role constraint

  1. Changes
    - Drop the old role check constraint
    - Add new constraint with all valid roles
    - This allows all role types defined in the application
*/

ALTER TABLE admin_users DROP CONSTRAINT IF EXISTS admin_users_role_check;

ALTER TABLE admin_users ADD CONSTRAINT admin_users_role_check 
  CHECK (role IN ('super_admin', 'admin', 'content_manager', 'listings_manager', 'viewer'));
