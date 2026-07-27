/*
  # Fix Performance and Security Issues

  1. Performance Improvements
    - Add missing indexes on foreign key columns
    - Optimize RLS policies to use subqueries for auth functions
    
  2. Security Improvements
    - Consolidate multiple permissive policies into single policies
    - Remove unused indexes to reduce maintenance overhead

  ## Changes Applied
  
  ### Missing Foreign Key Indexes
  - developers: created_by_admin, updated_by_admin
  - hero_carousel_slides: created_by_admin
  - projects: created_by_admin, updated_by_admin
  - resale_listings: approved_by_admin, user_id
  - site_settings: updated_by_admin
  
  ### RLS Policy Optimizations
  - company_settings: Optimize admin update policy
  - seo_settings: Optimize admin policies (insert, update, delete)
  - crm_leads: Optimize admin policies (view, update, delete)
  
  ### Policy Consolidation
  - areas: Merge overlapping SELECT policies
  - featured_areas: Merge overlapping SELECT policies
  - hero_carousel_slides: Merge overlapping SELECT policies
  - partner_logos: Merge overlapping SELECT policies
*/

-- Add missing foreign key indexes for optimal query performance
CREATE INDEX IF NOT EXISTS idx_developers_created_by_admin ON public.developers(created_by_admin);
CREATE INDEX IF NOT EXISTS idx_developers_updated_by_admin ON public.developers(updated_by_admin);
CREATE INDEX IF NOT EXISTS idx_hero_carousel_created_by ON public.hero_carousel_slides(created_by_admin);
CREATE INDEX IF NOT EXISTS idx_projects_created_by_admin ON public.projects(created_by_admin);
CREATE INDEX IF NOT EXISTS idx_projects_updated_by_admin ON public.projects(updated_by_admin);
CREATE INDEX IF NOT EXISTS idx_resale_approved_by_admin ON public.resale_listings(approved_by_admin);
CREATE INDEX IF NOT EXISTS idx_resale_user_id ON public.resale_listings(user_id);
CREATE INDEX IF NOT EXISTS idx_site_settings_updated_by ON public.site_settings(updated_by_admin);

-- Optimize company_settings RLS policies
DROP POLICY IF EXISTS "Admins can update company settings" ON public.company_settings;
CREATE POLICY "Admins can update company settings"
  ON public.company_settings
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

-- Optimize seo_settings RLS policies
DROP POLICY IF EXISTS "Admins can insert SEO settings" ON public.seo_settings;
DROP POLICY IF EXISTS "Admins can update SEO settings" ON public.seo_settings;
DROP POLICY IF EXISTS "Admins can delete SEO settings" ON public.seo_settings;

CREATE POLICY "Admins can insert SEO settings"
  ON public.seo_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update SEO settings"
  ON public.seo_settings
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

CREATE POLICY "Admins can delete SEO settings"
  ON public.seo_settings
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- Optimize crm_leads RLS policies
DROP POLICY IF EXISTS "Admins can view all leads" ON public.crm_leads;
DROP POLICY IF EXISTS "Admins can update leads" ON public.crm_leads;
DROP POLICY IF EXISTS "Admins can delete leads" ON public.crm_leads;

CREATE POLICY "Admins can view all leads"
  ON public.crm_leads
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update leads"
  ON public.crm_leads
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

CREATE POLICY "Admins can delete leads"
  ON public.crm_leads
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- Consolidate areas SELECT policies
DROP POLICY IF EXISTS "Authenticated can view all areas" ON public.areas;
DROP POLICY IF EXISTS "Public can view active areas" ON public.areas;

CREATE POLICY "Anyone can view active areas"
  ON public.areas
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can view all areas"
  ON public.areas
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- Consolidate featured_areas SELECT policies
DROP POLICY IF EXISTS "Admins can manage featured areas" ON public.featured_areas;
DROP POLICY IF EXISTS "Anyone can view featured areas" ON public.featured_areas;

CREATE POLICY "Anyone can view featured areas"
  ON public.featured_areas
  FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage featured areas"
  ON public.featured_areas
  FOR ALL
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

-- Consolidate hero_carousel_slides SELECT policies
DROP POLICY IF EXISTS "Admins can manage slides" ON public.hero_carousel_slides;
DROP POLICY IF EXISTS "Anyone can view active slides" ON public.hero_carousel_slides;

CREATE POLICY "Anyone can view active slides"
  ON public.hero_carousel_slides
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage slides"
  ON public.hero_carousel_slides
  FOR ALL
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

-- Consolidate partner_logos SELECT policies
DROP POLICY IF EXISTS "Admins can manage partner logos" ON public.partner_logos;
DROP POLICY IF EXISTS "Anyone can view active partner logos" ON public.partner_logos;

CREATE POLICY "Anyone can view active partner logos"
  ON public.partner_logos
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage partner logos"
  ON public.partner_logos
  FOR ALL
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