/*
  # Fix SELECT Policies to Work with Anon Role (v2)

  The issue is that all SELECT policies are set to `TO authenticated` only,
  but the Supabase client uses the `anon` role. We need to allow both roles.
*/

-- ============================================================================
-- PROJECTS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view projects" ON projects;

CREATE POLICY "Anyone can view projects"
  ON projects
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================================
-- DEVELOPERS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view developers" ON developers;

CREATE POLICY "Anyone can view developers"
  ON developers
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================================
-- COMPOUNDS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Compounds select policy" ON compounds;

CREATE POLICY "Compounds select policy"
  ON compounds
  FOR SELECT
  TO anon, authenticated
  USING (
    is_active = true
    OR
    EXISTS (
      SELECT 1 FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role IN ('super_admin', 'admin', 'content_manager')
        AND au.is_active = true
    )
  );

-- ============================================================================
-- AREAS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Authenticated can view active areas" ON areas;
DROP POLICY IF EXISTS "Anyone can view active areas" ON areas;

CREATE POLICY "Anyone can view active areas"
  ON areas
  FOR SELECT
  TO anon, authenticated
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
-- DEVELOPER_MEDIA TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view developer media" ON developer_media;

CREATE POLICY "Anyone can view developer media"
  ON developer_media
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================================
-- RESALE_LISTINGS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "View resale listings" ON resale_listings;

CREATE POLICY "View resale listings"
  ON resale_listings
  FOR SELECT
  TO anon, authenticated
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
-- ADMIN_USERS TABLE
-- ============================================================================

DROP POLICY IF EXISTS "Admin users can read relevant records" ON admin_users;

CREATE POLICY "Admin users can read relevant records"
  ON admin_users
  FOR SELECT
  TO anon, authenticated
  USING (
    id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
    OR EXISTS (
      SELECT 1
      FROM admin_users au
      WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
        AND au.role = 'super_admin'
    )
  );

-- ============================================================================
-- HERO_CAROUSEL_SLIDES TABLE (has is_active)
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view slides" ON hero_carousel_slides;

CREATE POLICY "Anyone can view slides"
  ON hero_carousel_slides
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- ============================================================================
-- PARTNER_LOGOS TABLE (has is_active)
-- ============================================================================

DROP POLICY IF EXISTS "Anyone can view partner logos" ON partner_logos;

CREATE POLICY "Anyone can view partner logos"
  ON partner_logos
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- ============================================================================
-- FEATURED_AREAS TABLE (check if exists first)
-- ============================================================================

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'featured_areas') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Anyone can view featured areas" ON featured_areas';
    
    IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'featured_areas' AND column_name = 'is_active') THEN
      EXECUTE 'CREATE POLICY "Anyone can view featured areas" ON featured_areas FOR SELECT TO anon, authenticated USING (is_active = true)';
    ELSE
      EXECUTE 'CREATE POLICY "Anyone can view featured areas" ON featured_areas FOR SELECT TO anon, authenticated USING (true)';
    END IF;
  END IF;
END $$;

-- ============================================================================
-- SEO_SETTINGS TABLE
-- ============================================================================

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'seo_settings') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Anyone can view SEO settings" ON seo_settings';
    EXECUTE 'CREATE POLICY "Anyone can view SEO settings" ON seo_settings FOR SELECT TO anon, authenticated USING (true)';
  END IF;
END $$;

-- ============================================================================
-- SITE_SETTINGS TABLE
-- ============================================================================

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'site_settings') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Anyone can view site settings" ON site_settings';
    EXECUTE 'CREATE POLICY "Anyone can view site settings" ON site_settings FOR SELECT TO anon, authenticated USING (true)';
  END IF;
END $$;

-- ============================================================================
-- COMPANY_SETTINGS TABLE
-- ============================================================================

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'company_settings') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Anyone can view company settings" ON company_settings';
    EXECUTE 'CREATE POLICY "Anyone can view company settings" ON company_settings FOR SELECT TO anon, authenticated USING (true)';
  END IF;
END $$;

-- ============================================================================
-- CRM_LEADS TABLE
-- ============================================================================

DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'crm_leads') THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins can view leads" ON crm_leads';
    EXECUTE $policy$
      CREATE POLICY "Admins can view leads"
        ON crm_leads
        FOR SELECT
        TO anon, authenticated
        USING (
          EXISTS (
            SELECT 1 FROM admin_users au
            WHERE au.id = (SELECT (current_setting('app.admin_user_id'::text, true))::uuid)
              AND au.is_active = true
          )
        )
    $policy$;
  END IF;
END $$;