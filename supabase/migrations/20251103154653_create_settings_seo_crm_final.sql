/*
  # Create Company Settings, SEO, and CRM Tables

  1. Company Settings Table
    - Stores Creative company contact information
    - Phone numbers, WhatsApp, social media links
    - Single row configuration (only one settings record)
    
  2. SEO Management Table
    - SEO settings for each page
    - Meta titles, descriptions, keywords
    - OG tags for social media
    
  3. CRM Leads Table
    - Customer inquiry forms
    - Lead tracking and management
    - Status workflow (new, contacted, qualified, converted, lost)

  4. Security
    - Enable RLS on all tables
    - Admins can manage everything
    - Public can submit leads only
*/

-- Company Settings Table
CREATE TABLE IF NOT EXISTS company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name_en text DEFAULT 'Creative Real Estate',
  company_name_ar text DEFAULT 'كريتيف للتسويق العقاري',
  phone_primary text,
  phone_secondary text,
  whatsapp_primary text,
  whatsapp_secondary text,
  email_primary text,
  email_secondary text,
  address_en text,
  address_ar text,
  facebook_url text,
  instagram_url text,
  linkedin_url text,
  twitter_url text,
  youtube_url text,
  tiktok_url text,
  working_hours_en text DEFAULT '9:00 AM - 6:00 PM',
  working_hours_ar text DEFAULT '9:00 صباحاً - 6:00 مساءً',
  logo_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- SEO Management Table
CREATE TABLE IF NOT EXISTS seo_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_slug text UNIQUE NOT NULL,
  page_name text NOT NULL,
  meta_title_en text,
  meta_title_ar text,
  meta_description_en text,
  meta_description_ar text,
  meta_keywords text[],
  og_title_en text,
  og_title_ar text,
  og_description_en text,
  og_description_ar text,
  og_image_url text,
  canonical_url text,
  robots_directives text DEFAULT 'index, follow',
  structured_data jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- CRM Leads Table
CREATE TABLE IF NOT EXISTS crm_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL,
  email text,
  interested_in text NOT NULL,
  property_type text,
  budget_min numeric,
  budget_max numeric,
  preferred_location text,
  bedrooms integer,
  message text,
  source text DEFAULT 'website',
  status text DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  assigned_to uuid,
  notes text,
  follow_up_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Insert default company settings
INSERT INTO company_settings (id)
VALUES ('00000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;

-- Insert default SEO settings for main pages
INSERT INTO seo_settings (page_slug, page_name, meta_title_en, meta_title_ar, meta_description_en, meta_description_ar)
VALUES 
  ('home', 'Home Page', 
   'Creative Real Estate - Find Your Dream Property in Egypt', 
   'كريتيف للتسويق العقاري - اعثر على عقارك المثالي في مصر',
   'Discover the best properties in Egypt. New Cairo, Sheikh Zayed, North Coast and more. Your trusted real estate partner.',
   'اكتشف أفضل العقارات في مصر. القاهرة الجديدة، الشيخ زايد، الساحل الشمالي وأكثر. شريكك العقاري الموثوق.'),
  ('primary', 'Primary Market', 
   'Primary Real Estate Projects in Egypt | Creative',
   'مشاريع عقارية أولية في مصر | كريتيف',
   'Browse premium primary real estate projects from top developers in Egypt.',
   'تصفح مشاريع عقارية أولية مميزة من أفضل المطورين في مصر.'),
  ('resale', 'Resale Market',
   'Resale Properties in Egypt | Creative Real Estate',
   'عقارات ريسيل في مصر | كريتيف العقارية',
   'Find the best resale properties and investment opportunities in Egypt.',
   'اعثر على أفضل عقارات الريسيل وفرص الاستثمار في مصر.')
ON CONFLICT (page_slug) DO NOTHING;

-- Enable RLS
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_leads ENABLE ROW LEVEL SECURITY;

-- Company Settings Policies
CREATE POLICY "Anyone can view company settings"
  ON company_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can update company settings"
  ON company_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE admin_users.id = auth.uid() 
      AND admin_users.role IN ('super_admin', 'admin')
      AND admin_users.is_active = true
    )
  );

-- SEO Settings Policies
CREATE POLICY "Anyone can view SEO settings"
  ON seo_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert SEO settings"
  ON seo_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE admin_users.id = auth.uid() 
      AND admin_users.role IN ('super_admin', 'admin')
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update SEO settings"
  ON seo_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE admin_users.id = auth.uid() 
      AND admin_users.role IN ('super_admin', 'admin')
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete SEO settings"
  ON seo_settings FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE admin_users.id = auth.uid() 
      AND admin_users.role IN ('super_admin', 'admin')
      AND admin_users.is_active = true
    )
  );

-- CRM Leads Policies
CREATE POLICY "Anyone can submit leads"
  ON crm_leads FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view all leads"
  ON crm_leads FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update leads"
  ON crm_leads FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE admin_users.id = auth.uid()
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete leads"
  ON crm_leads FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users 
      WHERE admin_users.id = auth.uid() 
      AND admin_users.role IN ('super_admin', 'admin')
      AND admin_users.is_active = true
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_crm_leads_status ON crm_leads(status);
CREATE INDEX IF NOT EXISTS idx_crm_leads_created_at ON crm_leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_crm_leads_assigned_to ON crm_leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_seo_settings_page_slug ON seo_settings(page_slug);
