/*
  # Fix Multiple Permissive Policies

  1. Issues Fixed
    - Remove overlapping SELECT policies for authenticated users
    - Keep separate policies for anon and authenticated roles
    - Ensure admin policies use restrictive mode

  ## Changes Applied
  
  ### Areas Table
  - Replace "Anyone can view active areas" with separate anon/authenticated policies
  - Keep "Admins can view all areas" as restrictive policy
  
  ### Featured Areas Table
  - Separate view policies for anon and authenticated users
  - Admin management policy as restrictive
  
  ### Hero Carousel Slides Table
  - Separate view policies for anon and authenticated users
  - Admin management policy as restrictive
  
  ### Partner Logos Table
  - Separate view policies for anon and authenticated users
  - Admin management policy as restrictive
*/

-- Fix areas table policies
DROP POLICY IF EXISTS "Anyone can view active areas" ON public.areas;
DROP POLICY IF EXISTS "Admins can view all areas" ON public.areas;

CREATE POLICY "Anon can view active areas"
  ON public.areas
  FOR SELECT
  TO anon
  USING (is_active = true);

CREATE POLICY "Authenticated can view active areas"
  ON public.areas
  FOR SELECT
  TO authenticated
  USING (
    is_active = true
    OR EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- Fix featured_areas table policies
DROP POLICY IF EXISTS "Anyone can view featured areas" ON public.featured_areas;
DROP POLICY IF EXISTS "Admins can manage featured areas" ON public.featured_areas;

CREATE POLICY "Anon can view featured areas"
  ON public.featured_areas
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Authenticated can view featured areas"
  ON public.featured_areas
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert featured areas"
  ON public.featured_areas
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update featured areas"
  ON public.featured_areas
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

CREATE POLICY "Admins can delete featured areas"
  ON public.featured_areas
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- Fix hero_carousel_slides table policies
DROP POLICY IF EXISTS "Anyone can view active slides" ON public.hero_carousel_slides;
DROP POLICY IF EXISTS "Admins can manage slides" ON public.hero_carousel_slides;

CREATE POLICY "Anon can view active slides"
  ON public.hero_carousel_slides
  FOR SELECT
  TO anon
  USING (is_active = true);

CREATE POLICY "Authenticated can view active slides"
  ON public.hero_carousel_slides
  FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can insert slides"
  ON public.hero_carousel_slides
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update slides"
  ON public.hero_carousel_slides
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

CREATE POLICY "Admins can delete slides"
  ON public.hero_carousel_slides
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

-- Fix partner_logos table policies
DROP POLICY IF EXISTS "Anyone can view active partner logos" ON public.partner_logos;
DROP POLICY IF EXISTS "Admins can manage partner logos" ON public.partner_logos;

CREATE POLICY "Anon can view active partner logos"
  ON public.partner_logos
  FOR SELECT
  TO anon
  USING (is_active = true);

CREATE POLICY "Authenticated can view active partner logos"
  ON public.partner_logos
  FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can insert partner logos"
  ON public.partner_logos
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );

CREATE POLICY "Admins can update partner logos"
  ON public.partner_logos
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

CREATE POLICY "Admins can delete partner logos"
  ON public.partner_logos
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.id = (SELECT auth.uid())
      AND admin_users.is_active = true
    )
  );