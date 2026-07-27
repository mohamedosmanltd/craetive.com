/*
  # Optimize RLS Policies and Clean Up Unused Resources

  1. Performance Improvements
    - Replace auth.uid() with (SELECT auth.uid()) in all RLS policies
    - This prevents re-evaluation for each row, improving query performance at scale
    
  2. Index Cleanup
    - Remove unused indexes that are not being utilized
    - Reduces database maintenance overhead
    
  3. Policy Optimization
    - Consolidate multiple permissive policies into single restrictive policies
    - Improves security and performance

  4. Tables Affected
    - admin_users
    - developers
    - projects
    - developer_media
    - project_media
    - units
    - payment_plans
    - resale_listings
    - site_settings
*/

-- =====================================================
-- ADMIN USERS TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Users can read own admin record" ON public.admin_users;
DROP POLICY IF EXISTS "Super admins can insert admin users" ON public.admin_users;
DROP POLICY IF EXISTS "Super admins can update admin users" ON public.admin_users;
DROP POLICY IF EXISTS "Super admins can delete admin users" ON public.admin_users;
DROP POLICY IF EXISTS "Admins can update own last_login" ON public.admin_users;

CREATE POLICY "Users can read own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (id = (SELECT auth.uid()));

CREATE POLICY "Super admins can insert admin users"
  ON public.admin_users
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.role = 'super_admin'
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Super admins can manage admin users"
  ON public.admin_users
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.role = 'super_admin'
      AND admin_users.is_active = true
    )
    OR (id = (SELECT auth.uid()) AND is_active = true)
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.role = 'super_admin'
      AND admin_users.is_active = true
    )
    OR (id = (SELECT auth.uid()) AND is_active = true)
  );

CREATE POLICY "Super admins can delete admin users"
  ON public.admin_users
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.role = 'super_admin'
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- DEVELOPERS TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert developers" ON public.developers;
DROP POLICY IF EXISTS "Admins can update developers" ON public.developers;
DROP POLICY IF EXISTS "Admins can delete developers" ON public.developers;

CREATE POLICY "Admins can insert developers"
  ON public.developers
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update developers"
  ON public.developers
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete developers"
  ON public.developers
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- PROJECTS TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can update projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;

CREATE POLICY "Admins can insert projects"
  ON public.projects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update projects"
  ON public.projects
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete projects"
  ON public.projects
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- DEVELOPER MEDIA TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert developer media" ON public.developer_media;
DROP POLICY IF EXISTS "Admins can update developer media" ON public.developer_media;
DROP POLICY IF EXISTS "Admins can delete developer media" ON public.developer_media;

CREATE POLICY "Admins can insert developer media"
  ON public.developer_media
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update developer media"
  ON public.developer_media
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete developer media"
  ON public.developer_media
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- PROJECT MEDIA TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert project media" ON public.project_media;
DROP POLICY IF EXISTS "Admins can update project media" ON public.project_media;
DROP POLICY IF EXISTS "Admins can delete project media" ON public.project_media;

CREATE POLICY "Admins can insert project media"
  ON public.project_media
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update project media"
  ON public.project_media
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete project media"
  ON public.project_media
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- UNITS TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert units" ON public.units;
DROP POLICY IF EXISTS "Admins can update units" ON public.units;
DROP POLICY IF EXISTS "Admins can delete units" ON public.units;

CREATE POLICY "Admins can insert units"
  ON public.units
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update units"
  ON public.units
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete units"
  ON public.units
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- PAYMENT PLANS TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Admins can insert payment plans" ON public.payment_plans;
DROP POLICY IF EXISTS "Admins can update payment plans" ON public.payment_plans;
DROP POLICY IF EXISTS "Admins can delete payment plans" ON public.payment_plans;

CREATE POLICY "Admins can insert payment plans"
  ON public.payment_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update payment plans"
  ON public.payment_plans
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete payment plans"
  ON public.payment_plans
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- RESALE LISTINGS TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Admins can update resale listings" ON public.resale_listings;
DROP POLICY IF EXISTS "Admins can delete resale listings" ON public.resale_listings;
DROP POLICY IF EXISTS "Admins can view all resale listings" ON public.resale_listings;
DROP POLICY IF EXISTS "Anyone can view approved resale listings" ON public.resale_listings;

CREATE POLICY "Admins can update resale listings"
  ON public.resale_listings
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can delete resale listings"
  ON public.resale_listings
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "View resale listings"
  ON public.resale_listings
  FOR SELECT
  TO public
  USING (
    status = 'approved'
    OR EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- SITE SETTINGS TABLE - Optimize RLS Policies
-- =====================================================

DROP POLICY IF EXISTS "Only super admins can update site settings" ON public.site_settings;

CREATE POLICY "Only super admins can update site settings"
  ON public.site_settings
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.role = 'super_admin'
      AND admin_users.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.role = 'super_admin'
      AND admin_users.is_active = true
    )
  );

-- =====================================================
-- REMOVE UNUSED INDEXES
-- =====================================================

DROP INDEX IF EXISTS public.idx_crm_leads_status;
DROP INDEX IF EXISTS public.idx_crm_leads_created_at;
DROP INDEX IF EXISTS public.idx_crm_leads_assigned_to;
DROP INDEX IF EXISTS public.idx_seo_settings_page_slug;
DROP INDEX IF EXISTS public.idx_hero_carousel_created_by;
DROP INDEX IF EXISTS public.idx_projects_created_by_admin;
DROP INDEX IF EXISTS public.idx_projects_updated_by_admin;
DROP INDEX IF EXISTS public.idx_developers_featured;
DROP INDEX IF EXISTS public.idx_resale_listings_featured;
DROP INDEX IF EXISTS public.idx_resale_approved_by_admin;
DROP INDEX IF EXISTS public.idx_resale_user_id;
DROP INDEX IF EXISTS public.idx_site_settings_updated_by;
DROP INDEX IF EXISTS public.idx_areas_city;
DROP INDEX IF EXISTS public.idx_areas_active;
DROP INDEX IF EXISTS public.idx_resale_area;
DROP INDEX IF EXISTS public.idx_resale_sale_type;
DROP INDEX IF EXISTS public.idx_resale_property_category;
DROP INDEX IF EXISTS public.idx_developers_created_by_admin;
DROP INDEX IF EXISTS public.idx_developers_updated_by_admin;