/*
  # Add Compounds System
  
  1. New Tables
    - `compounds`
      - `id` (uuid, primary key)
      - `name_en` (text) - Compound name in English
      - `name_ar` (text) - Compound name in Arabic
      - `area_id` (uuid) - Foreign key to areas table
      - `developer_id` (uuid, optional) - Foreign key to developers
      - `location_lat` (numeric) - Latitude
      - `location_lng` (numeric) - Longitude
      - `is_active` (boolean) - Active status
      - `order_index` (integer) - Display order
  
  2. Table Updates
    - Add `compound_id` to `projects`
    - Add `compound_id` and `compound_name` to `resale_listings`
  
  3. Security
    - Enable RLS with proper policies
    - Add performance indexes
*/

-- Create compounds table
CREATE TABLE IF NOT EXISTS compounds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en text NOT NULL,
  name_ar text,
  area_id uuid REFERENCES areas(id) ON DELETE SET NULL,
  developer_id uuid REFERENCES developers(id) ON DELETE SET NULL,
  location_lat numeric(10, 8),
  location_lng numeric(11, 8),
  is_active boolean DEFAULT true,
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add compound_id to projects
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'compound_id'
  ) THEN
    ALTER TABLE projects ADD COLUMN compound_id uuid REFERENCES compounds(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Add compound fields to resale_listings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resale_listings' AND column_name = 'compound_id'
  ) THEN
    ALTER TABLE resale_listings ADD COLUMN compound_id uuid REFERENCES compounds(id) ON DELETE SET NULL;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resale_listings' AND column_name = 'compound_name'
  ) THEN
    ALTER TABLE resale_listings ADD COLUMN compound_name text;
  END IF;
END $$;

-- Enable RLS
ALTER TABLE compounds ENABLE ROW LEVEL SECURITY;

-- Public can view active compounds
CREATE POLICY "Public can view active compounds"
  ON compounds FOR SELECT
  USING (is_active = true);

-- Authenticated users full access
CREATE POLICY "Authenticated users can manage compounds"
  ON compounds FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_compounds_area_id ON compounds(area_id);
CREATE INDEX IF NOT EXISTS idx_compounds_developer_id ON compounds(developer_id);
CREATE INDEX IF NOT EXISTS idx_compounds_is_active ON compounds(is_active);
CREATE INDEX IF NOT EXISTS idx_compounds_name_en ON compounds(name_en);
CREATE INDEX IF NOT EXISTS idx_projects_compound_id ON projects(compound_id);
CREATE INDEX IF NOT EXISTS idx_resale_listings_compound_id ON resale_listings(compound_id);
