/*
  # Remove Unused Indexes
  
  1. Indexes to Remove
    - idx_resale_listings_area_id: Not being used in queries
    - idx_resale_listings_user_id: Not being used in queries
    - idx_site_settings_updated_by_admin: Table doesn't exist or index not used
    
  2. Reasoning
    - Unused indexes consume storage and slow down INSERT/UPDATE operations
    - These indexes were likely created preemptively but aren't needed
    
  3. Impact
    - Reduced storage usage
    - Faster write operations
    - Can be recreated if needed based on actual query patterns
*/

-- Remove unused index on resale_listings area_id
DROP INDEX IF EXISTS idx_resale_listings_area_id;

-- Remove unused index on resale_listings user_id
DROP INDEX IF EXISTS idx_resale_listings_user_id;

-- Remove unused index on site_settings (if exists)
DROP INDEX IF EXISTS idx_site_settings_updated_by_admin;