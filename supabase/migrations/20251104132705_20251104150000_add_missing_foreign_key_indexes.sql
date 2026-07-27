/*
  # Add Missing Foreign Key Indexes

  ## Overview
  This migration adds indexes for all foreign keys that are missing covering indexes
  to improve query performance and prevent performance degradation.

  ## New Indexes

  ### 1. Developers Table
  - `idx_developers_created_by_admin` - Index on created_by_admin foreign key
  - `idx_developers_updated_by_admin` - Index on updated_by_admin foreign key

  ### 2. Projects Table
  - `idx_projects_created_by_admin` - Index on created_by_admin foreign key
  - `idx_projects_updated_by_admin` - Index on updated_by_admin foreign key

  ### 3. Hero Carousel Slides Table
  - `idx_hero_carousel_created_by_admin` - Index on created_by_admin foreign key

  ### 4. Resale Listings Table
  - `idx_resale_listings_approved_by_admin` - Index on approved_by_admin foreign key
  - `idx_resale_listings_area_id` - Index on area_id foreign key
  - `idx_resale_listings_user_id` - Index on user_id foreign key

  ### 5. Site Settings Table
  - `idx_site_settings_updated_by_admin` - Index on updated_by_admin foreign key

  ## Performance Impact
  These indexes will significantly improve:
  - JOIN operations involving these foreign keys
  - DELETE CASCADE operations
  - Query performance when filtering by admin actions
  - Overall database query optimization
*/

-- Developers table indexes
CREATE INDEX IF NOT EXISTS idx_developers_created_by_admin ON developers(created_by_admin);
CREATE INDEX IF NOT EXISTS idx_developers_updated_by_admin ON developers(updated_by_admin);

-- Projects table indexes
CREATE INDEX IF NOT EXISTS idx_projects_created_by_admin ON projects(created_by_admin);
CREATE INDEX IF NOT EXISTS idx_projects_updated_by_admin ON projects(updated_by_admin);

-- Hero carousel slides table indexes
CREATE INDEX IF NOT EXISTS idx_hero_carousel_created_by_admin ON hero_carousel_slides(created_by_admin);

-- Resale listings table indexes
CREATE INDEX IF NOT EXISTS idx_resale_listings_approved_by_admin ON resale_listings(approved_by_admin);
CREATE INDEX IF NOT EXISTS idx_resale_listings_area_id ON resale_listings(area_id);
CREATE INDEX IF NOT EXISTS idx_resale_listings_user_id ON resale_listings(user_id);

-- Site settings table indexes
CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by_admin ON site_settings(updated_by_admin);