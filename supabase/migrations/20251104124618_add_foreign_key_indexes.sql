/*
  # Add Indexes for Foreign Keys

  1. Performance Improvements
    - Add indexes for all foreign key columns that don't have covering indexes
    - This improves JOIN and query performance significantly
    
  2. Tables Affected
    - developers (created_by_admin, updated_by_admin)
    - hero_carousel_slides (created_by_admin)
    - projects (created_by_admin, updated_by_admin)
    - resale_listings (approved_by_admin, area_id, user_id)
    - site_settings (updated_by_admin)

  3. Security Notes
    - These indexes improve query performance without changing security model
    - All existing RLS policies remain in effect
*/

-- =====================================================
-- DEVELOPERS TABLE - Add Foreign Key Indexes
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_developers_created_by_admin 
  ON public.developers(created_by_admin);

CREATE INDEX IF NOT EXISTS idx_developers_updated_by_admin 
  ON public.developers(updated_by_admin);

-- =====================================================
-- HERO CAROUSEL SLIDES TABLE - Add Foreign Key Index
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_hero_carousel_created_by 
  ON public.hero_carousel_slides(created_by_admin);

-- =====================================================
-- PROJECTS TABLE - Add Foreign Key Indexes
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_projects_created_by_admin 
  ON public.projects(created_by_admin);

CREATE INDEX IF NOT EXISTS idx_projects_updated_by_admin 
  ON public.projects(updated_by_admin);

-- =====================================================
-- RESALE LISTINGS TABLE - Add Foreign Key Indexes
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_resale_approved_by_admin 
  ON public.resale_listings(approved_by_admin);

CREATE INDEX IF NOT EXISTS idx_resale_area_id 
  ON public.resale_listings(area_id);

CREATE INDEX IF NOT EXISTS idx_resale_user_id 
  ON public.resale_listings(user_id);

-- =====================================================
-- SITE SETTINGS TABLE - Add Foreign Key Index
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by 
  ON public.site_settings(updated_by_admin);