/*
  # Fix admin_users table - Make password_hash optional

  1. Changes
    - Make password_hash column nullable since passwords are stored in auth.users
    - This allows proper integration with Supabase Auth
*/

ALTER TABLE admin_users 
ALTER COLUMN password_hash DROP NOT NULL;
