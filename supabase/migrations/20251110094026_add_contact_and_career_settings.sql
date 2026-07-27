/*
  # Add Contact Information and Career Management

  1. New Tables
    - `contact_settings` - Store company contact information
      - `id` (uuid, primary key)
      - `admin_phones` (jsonb) - Array of admin phone numbers
      - `sales_phones` (jsonb) - Array of sales phone numbers with WhatsApp/Call support
      - `hr_phone` (text) - HR contact number
      - `hr_whatsapp_enabled` (boolean)
      - `company_location` (jsonb) - {lat, lng, address_en, address_ar}
      - `updated_by_admin` (uuid)
      - `updated_at` (timestamp)
    
    - `career_applications` - Store job applications
      - `id` (uuid, primary key)
      - `full_name` (text)
      - `email` (text)
      - `phone` (text)
      - `position` (text) - Desired position
      - `experience_years` (integer)
      - `cv_url` (text) - Link to uploaded CV
      - `cover_letter` (text)
      - `status` (text) - 'new', 'reviewing', 'interviewed', 'accepted', 'rejected'
      - `created_at` (timestamp)
      - `reviewed_by_admin` (uuid)
      - `notes` (text)

  2. Security
    - Enable RLS on both tables
    - contact_settings: Public read, admin write
    - career_applications: Public insert, admin read/update
*/

-- Create contact_settings table
CREATE TABLE IF NOT EXISTS contact_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_phones jsonb DEFAULT '[]'::jsonb,
  sales_phones jsonb DEFAULT '[]'::jsonb,
  hr_phone text,
  hr_whatsapp_enabled boolean DEFAULT true,
  company_location jsonb DEFAULT '{}'::jsonb,
  updated_by_admin uuid,
  updated_at timestamptz DEFAULT now()
);

-- Create career_applications table
CREATE TABLE IF NOT EXISTS career_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  position text NOT NULL,
  experience_years integer DEFAULT 0,
  cv_url text,
  cover_letter text,
  status text DEFAULT 'new',
  created_at timestamptz DEFAULT now(),
  reviewed_by_admin uuid,
  notes text
);

-- Enable RLS
ALTER TABLE contact_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE career_applications ENABLE ROW LEVEL SECURITY;

-- Contact Settings Policies
CREATE POLICY "Anyone can view contact settings"
  ON contact_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can update contact settings"
  ON contact_settings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id::text = current_setting('app.admin_id', true)
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can insert contact settings"
  ON contact_settings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id::text = current_setting('app.admin_id', true)
      AND admin_users.is_active = true
    )
  );

-- Career Applications Policies
CREATE POLICY "Anyone can submit career applications"
  ON career_applications FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view career applications"
  ON career_applications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id::text = current_setting('app.admin_id', true)
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update career applications"
  ON career_applications FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id::text = current_setting('app.admin_id', true)
      AND admin_users.is_active = true
    )
  );

-- Insert default contact settings
INSERT INTO contact_settings (
  admin_phones,
  sales_phones,
  hr_phone,
  hr_whatsapp_enabled,
  company_location
) VALUES (
  '[{"number": "01111641118", "label": "Administration"}, {"number": "0221831161", "label": "Office"}, {"number": "0221823665", "label": "Office 2"}]'::jsonb,
  '[{"number": "01019500467", "whatsapp": true, "call": true}, {"number": "01103603329", "whatsapp": true, "call": true}]'::jsonb,
  '01019106078',
  true,
  '{}'::jsonb
) ON CONFLICT DO NOTHING;

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_career_applications_status ON career_applications(status);
CREATE INDEX IF NOT EXISTS idx_career_applications_created_at ON career_applications(created_at DESC);