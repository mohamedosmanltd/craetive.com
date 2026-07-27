/*
  # Use Helper Functions in All RLS Policies

  Replace all EXISTS queries on admin_users with the helper functions
  to avoid recursion issues.
*/

-- ============================================================================
-- DEVELOPERS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert developers" ON developers;
DROP POLICY IF EXISTS "Admins can update developers" ON developers;
DROP POLICY IF EXISTS "Admins can delete developers" ON developers;

CREATE POLICY "Admins can insert developers"
  ON developers FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update developers"
  ON developers FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete developers"
  ON developers FOR DELETE TO authenticated
  USING (is_admin());

-- ============================================================================
-- DEVELOPER_MEDIA TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert developer media" ON developer_media;
DROP POLICY IF EXISTS "Admins can update developer media" ON developer_media;
DROP POLICY IF EXISTS "Admins can delete developer media" ON developer_media;

CREATE POLICY "Admins can insert developer media"
  ON developer_media FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update developer media"
  ON developer_media FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete developer media"
  ON developer_media FOR DELETE TO authenticated
  USING (is_admin());

-- ============================================================================
-- PROJECTS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert projects" ON projects;
DROP POLICY IF EXISTS "Admins can update projects" ON projects;
DROP POLICY IF EXISTS "Admins can delete projects" ON projects;

CREATE POLICY "Admins can insert projects"
  ON projects FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update projects"
  ON projects FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete projects"
  ON projects FOR DELETE TO authenticated
  USING (is_admin());

-- ============================================================================
-- AREAS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view active areas" ON areas;

CREATE POLICY "Anyone can view active areas"
  ON areas FOR SELECT TO anon, authenticated
  USING (is_active = true OR is_admin());

-- ============================================================================
-- COMPOUNDS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Compounds select policy" ON compounds;

CREATE POLICY "Compounds select policy"
  ON compounds FOR SELECT TO anon, authenticated
  USING (is_active = true OR is_admin());

-- ============================================================================
-- RESALE_LISTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "View resale listings" ON resale_listings;

CREATE POLICY "View resale listings"
  ON resale_listings FOR SELECT TO anon, authenticated
  USING (status = 'approved' OR is_admin());

-- ============================================================================
-- FEATURED_AREAS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert featured areas" ON featured_areas;
DROP POLICY IF EXISTS "Admins can update featured areas" ON featured_areas;
DROP POLICY IF EXISTS "Admins can delete featured areas" ON featured_areas;

CREATE POLICY "Admins can insert featured areas"
  ON featured_areas FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update featured areas"
  ON featured_areas FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete featured areas"
  ON featured_areas FOR DELETE TO authenticated
  USING (is_admin());

-- ============================================================================
-- HERO_CAROUSEL_SLIDES TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert slides" ON hero_carousel_slides;
DROP POLICY IF EXISTS "Admins can update slides" ON hero_carousel_slides;
DROP POLICY IF EXISTS "Admins can delete slides" ON hero_carousel_slides;

CREATE POLICY "Admins can insert slides"
  ON hero_carousel_slides FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update slides"
  ON hero_carousel_slides FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete slides"
  ON hero_carousel_slides FOR DELETE TO authenticated
  USING (is_admin());

-- ============================================================================
-- PARTNER_LOGOS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert partner logos" ON partner_logos;
DROP POLICY IF EXISTS "Admins can update partner logos" ON partner_logos;
DROP POLICY IF EXISTS "Admins can delete partner logos" ON partner_logos;

CREATE POLICY "Admins can insert partner logos"
  ON partner_logos FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update partner logos"
  ON partner_logos FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete partner logos"
  ON partner_logos FOR DELETE TO authenticated
  USING (is_admin());

-- ============================================================================
-- SEO_SETTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can insert SEO settings" ON seo_settings;
DROP POLICY IF EXISTS "Admins can update SEO settings" ON seo_settings;
DROP POLICY IF EXISTS "Admins can delete SEO settings" ON seo_settings;

CREATE POLICY "Admins can insert SEO settings"
  ON seo_settings FOR INSERT TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update SEO settings"
  ON seo_settings FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete SEO settings"
  ON seo_settings FOR DELETE TO authenticated
  USING (is_admin());

-- ============================================================================
-- SITE_SETTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Only super admins can update site settings" ON site_settings;

CREATE POLICY "Only super admins can update site settings"
  ON site_settings FOR UPDATE TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- ============================================================================
-- COMPANY_SETTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can update company settings" ON company_settings;

CREATE POLICY "Admins can update company settings"
  ON company_settings FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================================
-- CRM_LEADS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admins can view leads" ON crm_leads;

CREATE POLICY "Admins can view leads"
  ON crm_leads FOR SELECT TO anon, authenticated
  USING (is_admin());