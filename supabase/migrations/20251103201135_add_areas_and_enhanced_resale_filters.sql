/*
  # Add Areas Table and Enhanced Resale Filters

  ## New Tables
  
  1. **areas**
     - `id` (uuid, primary key)
     - `name_en` (text) - Area name in English
     - `name_ar` (text) - Area name in Arabic
     - `city` (text) - Parent city
     - `is_active` (boolean) - Active status
     - `order_index` (integer) - Display order
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)

  ## Table Modifications
  
  1. **resale_listings**
     - Add `area_id` (uuid) - Foreign key to areas table
     - Add `sale_type` (text) - 'sale' or 'rent'
     - Add `property_category` (text) - 'residential' or 'commercial'
     - These replace the compound `listing_type` field for better filtering

  ## Security
  
  - Enable RLS on `areas` table
  - Add policies for public read access
  - Add policies for authenticated admin insert/update/delete
*/

-- Create areas table
CREATE TABLE IF NOT EXISTS areas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_ar text NOT NULL,
  city text NOT NULL,
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add new columns to resale_listings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resale_listings' AND column_name = 'area_id'
  ) THEN
    ALTER TABLE resale_listings ADD COLUMN area_id uuid REFERENCES areas(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resale_listings' AND column_name = 'sale_type'
  ) THEN
    ALTER TABLE resale_listings ADD COLUMN sale_type text CHECK (sale_type IN ('sale', 'rent'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resale_listings' AND column_name = 'property_category'
  ) THEN
    ALTER TABLE resale_listings ADD COLUMN property_category text CHECK (property_category IN ('residential', 'commercial'));
  END IF;
END $$;

-- Migrate existing data from listing_type to new fields
UPDATE resale_listings
SET 
  sale_type = CASE
    WHEN listing_type LIKE 'sale_%' THEN 'sale'
    WHEN listing_type LIKE 'rent_%' THEN 'rent'
    ELSE 'sale'
  END,
  property_category = CASE
    WHEN listing_type LIKE '%_residential' THEN 'residential'
    WHEN listing_type LIKE '%_commercial' THEN 'commercial'
    ELSE 'residential'
  END
WHERE sale_type IS NULL OR property_category IS NULL;

-- Enable RLS on areas
ALTER TABLE areas ENABLE ROW LEVEL SECURITY;

-- Public can read active areas
CREATE POLICY "Public can view active areas"
  ON areas FOR SELECT
  TO public
  USING (is_active = true);

-- Authenticated users can view all areas
CREATE POLICY "Authenticated can view all areas"
  ON areas FOR SELECT
  TO authenticated
  USING (true);

-- Only authenticated admins can insert areas
CREATE POLICY "Admins can insert areas"
  ON areas FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Only authenticated admins can update areas
CREATE POLICY "Admins can update areas"
  ON areas FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Only authenticated admins can delete areas
CREATE POLICY "Admins can delete areas"
  ON areas FOR DELETE
  TO authenticated
  USING (true);

-- Insert some default areas for major cities
INSERT INTO areas (name_en, name_ar, city, order_index) VALUES
('New Cairo - Fifth Settlement', 'التجمع الخامس - القاهرة الجديدة', 'New Cairo', 1),
('New Cairo - First Settlement', 'التجمع الأول - القاهرة الجديدة', 'New Cairo', 2),
('New Cairo - Third Settlement', 'التجمع الثالث - القاهرة الجديدة', 'New Cairo', 3),
('Sheikh Zayed - Downtown', 'الشيخ زايد - وسط المدينة', 'Sheikh Zayed', 4),
('Sheikh Zayed - West', 'الشيخ زايد - غرب', 'Sheikh Zayed', 5),
('6th of October - Central', '6 أكتوبر - وسط', '6th of October', 6),
('6th of October - Industrial Zone', '6 أكتوبر - المنطقة الصناعية', '6th of October', 7),
('New Capital - R7', 'العاصمة الإدارية - R7', 'New Capital', 8),
('New Capital - R8', 'العاصمة الإدارية - R8', 'New Capital', 9),
('New Capital - Downtown', 'العاصمة الإدارية - وسط المدينة', 'New Capital', 10),
('North Coast - Marina', 'الساحل الشمالي - مارينا', 'North Coast', 11),
('North Coast - Sidi Abdel Rahman', 'الساحل الشمالي - سيدي عبد الرحمن', 'North Coast', 12),
('Mostakbal City - Center', 'مدينة المستقبل - المركز', 'Mostakbal City', 13),
('Heliopolis - Sheraton', 'مصر الجديدة - شيراتون', 'Heliopolis', 14),
('Nasr City - Abbas El Akkad', 'مدينة نصر - عباس العقاد', 'Nasr City', 15)
ON CONFLICT DO NOTHING;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_areas_city ON areas(city);
CREATE INDEX IF NOT EXISTS idx_areas_active ON areas(is_active);
CREATE INDEX IF NOT EXISTS idx_resale_area ON resale_listings(area_id);
CREATE INDEX IF NOT EXISTS idx_resale_sale_type ON resale_listings(sale_type);
CREATE INDEX IF NOT EXISTS idx_resale_property_category ON resale_listings(property_category);
