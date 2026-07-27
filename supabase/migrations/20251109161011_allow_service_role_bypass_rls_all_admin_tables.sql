/*
  # Allow Service Role to Bypass RLS for All Admin Tables

  1. Problem
    - Edge functions use Service Role Key for admin operations
    - All admin tables have RLS enabled but no service_role policies
    - This blocks legitimate admin operations from edge functions

  2. Changes
    - Add service_role bypass policy for all admin-managed tables:
      - developers
      - areas
      - compounds
      - resale_listings
      - admin_users
      - company_settings
      - seo_settings
      - featured_areas
      - hero_carousel_slides
      - partner_logos
      - developer_media

  3. Security
    - Service role is only accessible from server-side (edge functions)
    - Client applications cannot access service role key
    - Admin authentication is verified in edge functions before operations
    - This is standard practice for admin operations via edge functions
*/

-- Developers table
CREATE POLICY "Service role bypass for developers"
  ON developers
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Areas table
CREATE POLICY "Service role bypass for areas"
  ON areas
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Compounds table
CREATE POLICY "Service role bypass for compounds"
  ON compounds
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Resale listings table
CREATE POLICY "Service role bypass for resale_listings"
  ON resale_listings
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Admin users table
CREATE POLICY "Service role bypass for admin_users"
  ON admin_users
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Company settings table
CREATE POLICY "Service role bypass for company_settings"
  ON company_settings
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- SEO settings table
CREATE POLICY "Service role bypass for seo_settings"
  ON seo_settings
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Featured areas table
CREATE POLICY "Service role bypass for featured_areas"
  ON featured_areas
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Hero carousel slides table
CREATE POLICY "Service role bypass for hero_carousel_slides"
  ON hero_carousel_slides
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Partner logos table
CREATE POLICY "Service role bypass for partner_logos"
  ON partner_logos
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Developer media table
CREATE POLICY "Service role bypass for developer_media"
  ON developer_media
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);
