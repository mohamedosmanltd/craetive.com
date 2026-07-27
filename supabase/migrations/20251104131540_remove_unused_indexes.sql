/*
  # Remove Unused Indexes

  1. Changes
    - Drop unused indexes that are not being utilized by queries
    - Keep only indexes that improve query performance
    - Remove indexes on admin tracking fields (created_by, updated_by, approved_by)
    - Remove indexes on foreign keys that are not frequently queried

  2. Security
    - No RLS changes
    - Improves database performance by reducing index maintenance overhead

  3. Notes
    - These indexes were identified as unused and can be safely removed
    - If query patterns change in the future, indexes can be re-added as needed
*/

-- Drop unused indexes on developers table
DROP INDEX IF EXISTS idx_developers_created_by_admin;
DROP INDEX IF EXISTS idx_developers_updated_by_admin;

-- Drop unused indexes on hero_carousel_slides table
DROP INDEX IF EXISTS idx_hero_carousel_created_by;

-- Drop unused indexes on projects table
DROP INDEX IF EXISTS idx_projects_created_by_admin;
DROP INDEX IF EXISTS idx_projects_updated_by_admin;

-- Drop unused indexes on resale_listings table
DROP INDEX IF EXISTS idx_resale_approved_by_admin;
DROP INDEX IF EXISTS idx_resale_area_id;
DROP INDEX IF EXISTS idx_resale_user_id;

-- Drop unused indexes on site_settings table
DROP INDEX IF EXISTS idx_site_settings_updated_by;
