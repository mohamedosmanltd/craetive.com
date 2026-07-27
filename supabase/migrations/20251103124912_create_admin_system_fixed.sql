/*
  # Admin System Setup

  1. New Tables
    - `admin_users`
      - `id` (uuid, primary key)
      - `email` (text, unique)
      - `password_hash` (text)
      - `full_name` (text)
      - `role` (text) - 'super_admin' or 'admin'
      - `is_active` (boolean)
      - `created_at` (timestamp)
      - `last_login` (timestamp)

  2. Security
    - Enable RLS on `admin_users` table
    - Add policies for admin access

  3. Updates to Existing Tables
    - Add approval and tracking fields
*/

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  last_login timestamptz
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Policies for admin_users (simplified for demo)
CREATE POLICY "Allow admin access"
  ON admin_users FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Add admin tracking to developers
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
    WHERE table_name = 'developers' AND column_name = 'updated_by_admin'
  ) THEN
    ALTER TABLE developers ADD COLUMN updated_by_admin uuid REFERENCES admin_users(id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'developers' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE developers ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Add admin tracking to projects
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'created_by_admin'
  ) THEN
    ALTER TABLE projects ADD COLUMN created_by_admin uuid REFERENCES admin_users(id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'updated_by_admin'
  ) THEN
    ALTER TABLE projects ADD COLUMN updated_by_admin uuid REFERENCES admin_users(id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE projects ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Add admin tracking to resale_listings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resale_listings' AND column_name = 'approved_by_admin'
  ) THEN
    ALTER TABLE resale_listings ADD COLUMN approved_by_admin uuid REFERENCES admin_users(id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resale_listings' AND column_name = 'rejected_reason'
  ) THEN
    ALTER TABLE resale_listings ADD COLUMN rejected_reason text;
  END IF;
END $$;

-- Insert default super admin
-- Email: admin@creative.com
-- Password: Admin@123 (you should change this!)
INSERT INTO admin_users (email, password_hash, full_name, role, is_active)
VALUES (
  'admin@creative.com',
  'Admin@123',
  'Super Admin',
  'super_admin',
  true
) ON CONFLICT (email) DO NOTHING;
