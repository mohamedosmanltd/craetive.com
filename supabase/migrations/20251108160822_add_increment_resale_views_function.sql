/*
  # Add increment views function for resale listings

  1. New Functions
    - `increment_resale_views` - Increments the views_count for a resale listing
    
  2. Purpose
    - Track property views for analytics
    - Auto-increment views when users visit property details page
*/

-- Create function to increment views
CREATE OR REPLACE FUNCTION increment_resale_views(listing_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE resale_listings
  SET views_count = views_count + 1
  WHERE id = listing_id;
END;
$$;
