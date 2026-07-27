/*
  # Add Location Fields to Projects and Company Settings

  1. Changes to `projects` table
    - Add `location_lat` (numeric) - Latitude coordinate for project location
    - Add `location_lng` (numeric) - Longitude coordinate for project location
    - Add `location_address_en` (text) - Full address in English
    - Add `location_address_ar` (text) - Full address in Arabic
    - Add `location_map_url` (text) - Google Maps URL or embed link
    - Add indexes for location queries

  2. Changes to `company_settings` table
    - Add `location_lat` (numeric) - Company headquarters latitude
    - Add `location_lng` (numeric) - Company headquarters longitude
    - Add `location_map_url` (text) - Google Maps URL for company location
    - Add `about_en` (text) - About company in English
    - Add `about_ar` (text) - About company in Arabic

  3. Security
    - No RLS changes needed (existing policies cover new fields)
*/

-- Add location fields to projects table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'location_lat'
  ) THEN
    ALTER TABLE projects ADD COLUMN location_lat numeric(10, 8);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'location_lng'
  ) THEN
    ALTER TABLE projects ADD COLUMN location_lng numeric(11, 8);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'location_address_en'
  ) THEN
    ALTER TABLE projects ADD COLUMN location_address_en text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'location_address_ar'
  ) THEN
    ALTER TABLE projects ADD COLUMN location_address_ar text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'location_map_url'
  ) THEN
    ALTER TABLE projects ADD COLUMN location_map_url text;
  END IF;
END $$;

-- Add location and about fields to company_settings table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_settings' AND column_name = 'location_lat'
  ) THEN
    ALTER TABLE company_settings ADD COLUMN location_lat numeric(10, 8);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_settings' AND column_name = 'location_lng'
  ) THEN
    ALTER TABLE company_settings ADD COLUMN location_lng numeric(11, 8);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_settings' AND column_name = 'location_map_url'
  ) THEN
    ALTER TABLE company_settings ADD COLUMN location_map_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_settings' AND column_name = 'about_en'
  ) THEN
    ALTER TABLE company_settings ADD COLUMN about_en text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_settings' AND column_name = 'about_ar'
  ) THEN
    ALTER TABLE company_settings ADD COLUMN about_ar text;
  END IF;
END $$;

-- Add indexes for location-based queries on projects
CREATE INDEX IF NOT EXISTS idx_projects_location 
  ON projects(location_lat, location_lng) 
  WHERE location_lat IS NOT NULL AND location_lng IS NOT NULL;

-- Add comment for documentation
COMMENT ON COLUMN projects.location_lat IS 'Project location latitude coordinate';
COMMENT ON COLUMN projects.location_lng IS 'Project location longitude coordinate';
COMMENT ON COLUMN projects.location_address_en IS 'Project full address in English';
COMMENT ON COLUMN projects.location_address_ar IS 'Project full address in Arabic';
COMMENT ON COLUMN projects.location_map_url IS 'Google Maps URL or embed link for project location';

COMMENT ON COLUMN company_settings.location_lat IS 'Company headquarters latitude coordinate';
COMMENT ON COLUMN company_settings.location_lng IS 'Company headquarters longitude coordinate';
COMMENT ON COLUMN company_settings.location_map_url IS 'Google Maps URL for company location';
COMMENT ON COLUMN company_settings.about_en IS 'About the company description in English';
COMMENT ON COLUMN company_settings.about_ar IS 'About the company description in Arabic';