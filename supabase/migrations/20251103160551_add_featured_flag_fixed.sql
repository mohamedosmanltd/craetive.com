/*
  # Add Featured Flag to Resale Listings and Projects

  1. Changes to resale_listings table
    - Add is_featured boolean field
    - Allows marking top 6 properties to show on homepage
    - Add featured_order for custom ordering

  2. Changes to projects table
    - Add is_featured boolean field
    - Allows marking top 6 projects to show on homepage
    - Add featured_order for custom ordering

  3. No security changes needed
    - RLS policies already exist for these tables
*/

-- Add is_featured to resale_listings
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'resale_listings' AND column_name = 'is_featured'
  ) THEN
    ALTER TABLE resale_listings 
    ADD COLUMN is_featured boolean DEFAULT false,
    ADD COLUMN featured_order integer DEFAULT 0;
  END IF;
END $$;

-- Add is_featured to projects
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'is_featured'
  ) THEN
    ALTER TABLE projects 
    ADD COLUMN is_featured boolean DEFAULT false,
    ADD COLUMN featured_order integer DEFAULT 0;
  END IF;
END $$;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_resale_listings_featured ON resale_listings(is_featured, featured_order) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(is_featured, featured_order) WHERE is_featured = true;
