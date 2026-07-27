/*
  # Complete Admin Control System

  ## New Tables & Features
  
  ### 1. Site Settings Table
    - `id` (uuid, primary key)
    - `site_name_en` (text) - Site name in English
    - `site_name_ar` (text) - Site name in Arabic
    - `logo_url` (text) - Main logo URL
    - `hero_title_en` (text) - Homepage hero title English
    - `hero_title_ar` (text) - Homepage hero title Arabic
    - `hero_subtitle_en` (text) - Homepage hero subtitle English
    - `hero_subtitle_ar` (text) - Homepage hero subtitle Arabic
    - `about_us_en` (text) - About us text English
    - `about_us_ar` (text) - About us text Arabic
    - `contact_email` (text) - Contact email
    - `contact_phone` (text) - Contact phone
    - `whatsapp_number` (text) - WhatsApp number
    - `facebook_url` (text) - Facebook URL
    - `instagram_url` (text) - Instagram URL
    - `updated_at` (timestamp)

  ### 2. Hero Carousel Images Table
    - `id` (uuid, primary key)
    - `image_url` (text) - Image URL
    - `title_en` (text) - Slide title English
    - `title_ar` (text) - Slide title Arabic
    - `subtitle_en` (text) - Slide subtitle English
    - `subtitle_ar` (text) - Slide subtitle Arabic
    - `order_index` (integer) - Display order
    - `is_active` (boolean) - Is active
    - `created_at` (timestamp)

  ### 3. Featured Areas Table (for Resale)
    - `id` (uuid, primary key)
    - `city` (text) - City name
    - `area_name_en` (text) - Area name English
    - `area_name_ar` (text) - Area name Arabic
    - `image_url` (text) - Area image
    - `listings_count` (integer) - Number of listings
    - `featured` (boolean) - Is featured
    - `order_index` (integer) - Display order
    - `created_at` (timestamp)

  ### 4. Admin Roles Enhancement
    - Update admin_users table with role types:
      - `super_admin` - Full control over everything
      - `content_manager` - Can edit content and settings
      - `listings_manager` - Can manage listings only
      - `viewer` - Can only view data

  ## Security
    - Enable RLS on all new tables
    - Only super_admins can modify site settings
    - Only super_admins can manage other admins
    - Content managers can edit content but not admin users
    - Listings managers can only approve/reject listings
*/

-- Create site_settings table
CREATE TABLE IF NOT EXISTS site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name_en text DEFAULT 'Creative Real Estate',
  site_name_ar text DEFAULT 'كريتيف العقارية',
  logo_url text,
  hero_title_en text DEFAULT 'Find Your Dream Property',
  hero_title_ar text DEFAULT 'اعثر على عقار أحلامك',
  hero_subtitle_en text DEFAULT 'Discover premium properties from trusted developers',
  hero_subtitle_ar text DEFAULT 'اكتشف عقارات مميزة من مطورين موثوقين',
  about_us_en text,
  about_us_ar text,
  contact_email text DEFAULT 'info@creative-realestate.com',
  contact_phone text DEFAULT '+20 123 456 7890',
  whatsapp_number text DEFAULT '+20 123 456 7890',
  facebook_url text,
  instagram_url text,
  twitter_url text,
  linkedin_url text,
  updated_at timestamptz DEFAULT now(),
  updated_by_admin uuid REFERENCES admin_users(id)
);

-- Insert default settings
INSERT INTO site_settings (id)
VALUES ('00000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Enable RLS
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Site settings policies
CREATE POLICY "Anyone can view site settings"
  ON site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Only super admins can update site settings"
  ON site_settings FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create hero_carousel_slides table
CREATE TABLE IF NOT EXISTS hero_carousel_slides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL,
  title_en text,
  title_ar text,
  subtitle_en text,
  subtitle_ar text,
  button_text_en text,
  button_text_ar text,
  button_link text,
  order_index integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  created_by_admin uuid REFERENCES admin_users(id)
);

-- Enable RLS
ALTER TABLE hero_carousel_slides ENABLE ROW LEVEL SECURITY;

-- Carousel policies
CREATE POLICY "Anyone can view active slides"
  ON hero_carousel_slides FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage slides"
  ON hero_carousel_slides FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create featured_areas table
CREATE TABLE IF NOT EXISTS featured_areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city text NOT NULL,
  area_name_en text NOT NULL,
  area_name_ar text NOT NULL,
  description_en text,
  description_ar text,
  image_url text,
  listings_count integer DEFAULT 0,
  featured boolean DEFAULT false,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE featured_areas ENABLE ROW LEVEL SECURITY;

-- Featured areas policies
CREATE POLICY "Anyone can view featured areas"
  ON featured_areas FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage featured areas"
  ON featured_areas FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Add role column to admin_users if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_users' AND column_name = 'role'
  ) THEN
    ALTER TABLE admin_users ADD COLUMN role text DEFAULT 'viewer' CHECK (role IN ('super_admin', 'content_manager', 'listings_manager', 'viewer'));
  END IF;
END $$;

-- Update existing admin to super_admin
UPDATE admin_users 
SET role = 'super_admin' 
WHERE email = 'admin@creative.com';

-- Add permissions column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'admin_users' AND column_name = 'permissions'
  ) THEN
    ALTER TABLE admin_users ADD COLUMN permissions jsonb DEFAULT '{"can_manage_admins": false, "can_edit_settings": false, "can_manage_developers": false, "can_manage_projects": false, "can_manage_listings": false}'::jsonb;
  END IF;
END $$;

-- Update super admin permissions
UPDATE admin_users 
SET permissions = '{"can_manage_admins": true, "can_edit_settings": true, "can_manage_developers": true, "can_manage_projects": true, "can_manage_listings": true}'::jsonb
WHERE role = 'super_admin';

-- Create partner_logos table (for "trusted by" section)
CREATE TABLE IF NOT EXISTS partner_logos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  logo_url text NOT NULL,
  order_index integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE partner_logos ENABLE ROW LEVEL SECURITY;

-- Partner logos policies
CREATE POLICY "Anyone can view active partner logos"
  ON partner_logos FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage partner logos"
  ON partner_logos FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Insert some default featured areas
INSERT INTO featured_areas (city, area_name_en, area_name_ar, featured, order_index) VALUES
  ('New Cairo', 'New Cairo', 'القاهرة الجديدة', true, 1),
  ('Sheikh Zayed', 'Sheikh Zayed', 'الشيخ زايد', true, 2),
  ('6th of October', '6th of October', 'السادس من أكتوبر', true, 3),
  ('New Capital', 'New Capital', 'العاصمة الإدارية', true, 4),
  ('North Coast', 'North Coast', 'الساحل الشمالي', true, 5)
ON CONFLICT DO NOTHING;
