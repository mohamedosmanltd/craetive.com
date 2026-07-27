/*
  # Fix All Tables RLS for Custom Admin Authentication (v2)

  This migration updates ALL RLS policies across the database to use custom admin 
  authentication via current_setting('app.admin_user_id') instead of auth.uid().
  
  Tables affected:
  - developers
  - developer_media
  - areas
  - featured_areas
  - hero_carousel_slides
  - partner_logos
  - resale_listings
  - seo_settings
  - site_settings
  - company_settings
*/

-- ============================================================================
-- DEVELOPERS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert developers" ON developers;
DROP POLICY IF EXISTS "Admins can update developers" ON developers;
DROP POLICY IF EXISTS "Admins can delete developers" ON developers;

CREATE POLICY "Admins can insert developers"
  ON developers FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can update developers"
  ON developers FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can delete developers"
  ON developers FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

-- ============================================================================
-- DEVELOPER_MEDIA TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert developer media" ON developer_media;
DROP POLICY IF EXISTS "Admins can update developer media" ON developer_media;
DROP POLICY IF EXISTS "Admins can delete developer media" ON developer_media;

CREATE POLICY "Admins can insert developer media"
  ON developer_media FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can update developer media"
  ON developer_media FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can delete developer media"
  ON developer_media FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

-- ============================================================================
-- AREAS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Authenticated can view active areas" ON areas;

CREATE POLICY "Authenticated can view active areas"
  ON areas FOR SELECT TO authenticated
  USING (
    is_active = true
    OR
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

-- ============================================================================
-- FEATURED_AREAS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert featured areas" ON featured_areas;
DROP POLICY IF EXISTS "Admins can update featured areas" ON featured_areas;
DROP POLICY IF EXISTS "Admins can delete featured areas" ON featured_areas;

CREATE POLICY "Admins can insert featured areas"
  ON featured_areas FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can update featured areas"
  ON featured_areas FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can delete featured areas"
  ON featured_areas FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

-- ============================================================================
-- HERO_CAROUSEL_SLIDES TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert slides" ON hero_carousel_slides;
DROP POLICY IF EXISTS "Admins can update slides" ON hero_carousel_slides;
DROP POLICY IF EXISTS "Admins can delete slides" ON hero_carousel_slides;

CREATE POLICY "Admins can insert slides"
  ON hero_carousel_slides FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can update slides"
  ON hero_carousel_slides FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can delete slides"
  ON hero_carousel_slides FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

-- ============================================================================
-- PARTNER_LOGOS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert partner logos" ON partner_logos;
DROP POLICY IF EXISTS "Admins can update partner logos" ON partner_logos;
DROP POLICY IF EXISTS "Admins can delete partner logos" ON partner_logos;

CREATE POLICY "Admins can insert partner logos"
  ON partner_logos FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can update partner logos"
  ON partner_logos FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can delete partner logos"
  ON partner_logos FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

-- ============================================================================
-- RESALE_LISTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "View resale listings" ON resale_listings;

CREATE POLICY "View resale listings"
  ON resale_listings FOR SELECT TO authenticated
  USING (
    status = 'approved'
    OR
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

-- ============================================================================
-- SEO_SETTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert SEO settings" ON seo_settings;
DROP POLICY IF EXISTS "Admins can update SEO settings" ON seo_settings;
DROP POLICY IF EXISTS "Admins can delete SEO settings" ON seo_settings;

CREATE POLICY "Admins can insert SEO settings"
  ON seo_settings FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can update SEO settings"
  ON seo_settings FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

CREATE POLICY "Admins can delete SEO settings"
  ON seo_settings FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );

-- ============================================================================
-- SITE_SETTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Only super admins can update site settings" ON site_settings;

CREATE POLICY "Only super admins can update site settings"
  ON site_settings FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role = 'super_admin'
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role = 'super_admin'
        AND au.is_active = true
    )
  );

-- ============================================================================
-- COMPANY_SETTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can update company settings" ON company_settings;

CREATE POLICY "Admins can update company settings"
  ON company_settings FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.is_active = true
    )
  );