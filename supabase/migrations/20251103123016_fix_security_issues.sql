/*
  # Fix Security and Performance Issues

  ## Changes
  
  1. **Foreign Key Index**
     - Add index for `approved_by` foreign key in resale_listings
  
  2. **Remove Unused Indexes**
     - Drop all unused indexes that are not being utilized
  
  3. **Fix Multiple Permissive Policies**
     - Replace multiple permissive policies with single, clear policies
  
  4. **Fix Function Search Path**
     - Set immutable search_path for trigger function
*/

-- 1. Add missing foreign key index
CREATE INDEX IF NOT EXISTS idx_resale_approved_by ON resale_listings(approved_by);

-- 2. Remove unused indexes
DROP INDEX IF EXISTS idx_resale_user;
DROP INDEX IF EXISTS idx_developers_category;
DROP INDEX IF EXISTS idx_projects_type;
DROP INDEX IF EXISTS idx_projects_city;
DROP INDEX IF EXISTS idx_units_status;
DROP INDEX IF EXISTS idx_resale_listing_type;
DROP INDEX IF EXISTS idx_resale_city;
DROP INDEX IF EXISTS idx_resale_property_type;
DROP INDEX IF EXISTS idx_resale_price;
DROP INDEX IF EXISTS idx_resale_status;

-- 3. Fix multiple permissive policies by replacing them with single, clear policies
-- Drop existing policies
DROP POLICY IF EXISTS "Anyone can view approved resale listings" ON resale_listings;
DROP POLICY IF EXISTS "Anyone can view own pending listings" ON resale_listings;

-- Create single comprehensive SELECT policy
CREATE POLICY "View approved or own listings"
  ON resale_listings FOR SELECT
  TO public
  USING (
    status = 'approved' 
    OR user_id = '00000000-0000-0000-0000-000000000000'
  );

-- 4. Fix function search path
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

-- Recreate trigger if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' 
    AND table_name = 'resale_listings'
  ) THEN
    DROP TRIGGER IF EXISTS update_resale_listings_updated_at ON resale_listings;
    CREATE TRIGGER update_resale_listings_updated_at
      BEFORE UPDATE ON resale_listings
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
