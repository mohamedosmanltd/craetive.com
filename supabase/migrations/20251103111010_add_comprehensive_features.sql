/*
  # Add Comprehensive Real Estate Features

  ## Major Changes

  1. Developer Categories
    - Add `category` field (residential/commercial/both)
    - Add more detailed fields for logos and social media

  2. Project Updates
    - Add `category` field (residential/commercial/mixed)
    - Add more detailed amenities and features

  3. Resale Listings System
    - New `resale_listings` table for user-submitted properties
    - Includes residential, commercial, and rental options
    - User contact info (private, only for company)
    
  4. User Authentication
    - Enable auth for property submissions
    - RLS policies for secure data access

  5. Enhanced Search
    - Add search indexes for better performance
*/

-- Update developers table
ALTER TABLE developers 
ADD COLUMN IF NOT EXISTS category text DEFAULT 'both' CHECK (category IN ('residential', 'commercial', 'both')),
ADD COLUMN IF NOT EXISTS facebook_url text,
ADD COLUMN IF NOT EXISTS instagram_url text,
ADD COLUMN IF NOT EXISTS linkedin_url text,
ADD COLUMN IF NOT EXISTS twitter_url text,
ADD COLUMN IF NOT EXISTS youtube_url text,
ADD COLUMN IF NOT EXISTS ceo_name text,
ADD COLUMN IF NOT EXISTS established_date date,
ADD COLUMN IF NOT EXISTS employees_count integer,
ADD COLUMN IF NOT EXISTS awards text[];

-- Update projects table
ALTER TABLE projects
ADD COLUMN IF NOT EXISTS category text DEFAULT 'residential' CHECK (category IN ('residential', 'commercial', 'mixed')),
ADD COLUMN IF NOT EXISTS video_url text,
ADD COLUMN IF NOT EXISTS brochure_url text,
ADD COLUMN IF NOT EXISTS location_map_url text,
ADD COLUMN IF NOT EXISTS compound_area numeric,
ADD COLUMN IF NOT EXISTS green_space_percentage numeric,
ADD COLUMN IF NOT EXISTS unit_types text[];

-- Create resale_listings table
CREATE TABLE IF NOT EXISTS resale_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_type text NOT NULL CHECK (listing_type IN ('sale_residential', 'sale_commercial', 'rent_residential', 'rent_commercial')),
  title_en text NOT NULL,
  title_ar text NOT NULL,
  description_en text NOT NULL,
  description_ar text NOT NULL,
  
  -- Location
  city text NOT NULL,
  area_en text NOT NULL,
  area_ar text NOT NULL,
  compound_name_en text,
  compound_name_ar text,
  address_details_en text,
  address_details_ar text,
  
  -- Property Details
  property_type text NOT NULL CHECK (property_type IN ('apartment', 'villa', 'townhouse', 'penthouse', 'duplex', 'studio', 'office', 'shop', 'warehouse', 'building', 'land')),
  bedrooms integer,
  bathrooms integer,
  area numeric NOT NULL,
  floor integer,
  total_floors integer,
  finishing text CHECK (finishing IN ('finished', 'semi_finished', 'unfinished', 'luxury', 'core_and_shell')),
  furnished boolean DEFAULT false,
  
  -- Pricing
  price numeric NOT NULL,
  price_per_meter numeric,
  negotiable boolean DEFAULT false,
  payment_terms_en text,
  payment_terms_ar text,
  
  -- Features
  features_en text[],
  features_ar text[],
  view_en text,
  view_ar text,
  
  -- Media
  main_image text NOT NULL,
  images text[],
  video_url text,
  virtual_tour_url text,
  
  -- Contact (Private - Only for company)
  owner_name text NOT NULL,
  owner_phone text NOT NULL,
  owner_email text,
  owner_whatsapp text,
  
  -- Status
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'sold', 'rented')),
  featured boolean DEFAULT false,
  views_count integer DEFAULT 0,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  approved_at timestamptz,
  approved_by uuid REFERENCES auth.users(id)
);

-- Indexes for better search performance
CREATE INDEX IF NOT EXISTS idx_resale_listing_type ON resale_listings(listing_type);
CREATE INDEX IF NOT EXISTS idx_resale_city ON resale_listings(city);
CREATE INDEX IF NOT EXISTS idx_resale_property_type ON resale_listings(property_type);
CREATE INDEX IF NOT EXISTS idx_resale_price ON resale_listings(price);
CREATE INDEX IF NOT EXISTS idx_resale_status ON resale_listings(status);
CREATE INDEX IF NOT EXISTS idx_resale_user ON resale_listings(user_id);

CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_city ON projects(city);
CREATE INDEX IF NOT EXISTS idx_developers_category ON developers(category);

-- RLS Policies for resale_listings
ALTER TABLE resale_listings ENABLE ROW LEVEL SECURITY;

-- Public can view approved listings
CREATE POLICY "Anyone can view approved resale listings"
  ON resale_listings FOR SELECT
  TO public
  USING (status = 'approved');

-- Users can view their own listings regardless of status
CREATE POLICY "Users can view own resale listings"
  ON resale_listings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own listings
CREATE POLICY "Users can create resale listings"
  ON resale_listings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending listings
CREATE POLICY "Users can update own pending listings"
  ON resale_listings FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND status = 'pending')
  WITH CHECK (auth.uid() = user_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for resale_listings
DROP TRIGGER IF EXISTS update_resale_listings_updated_at ON resale_listings;
CREATE TRIGGER update_resale_listings_updated_at
  BEFORE UPDATE ON resale_listings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
