/*
  # Add Video Array to Resale Listings
  
  1. Changes
    - Change video_url from single text to video_urls array
    - Migrate existing video_url data to video_urls array
    - Add video_urls column for multiple videos
    
  2. Notes
    - Optional field - listings can have 0 or more videos
    - Videos will be stored in the 'media' storage bucket
*/

-- First, add the new column
ALTER TABLE resale_listings 
ADD COLUMN IF NOT EXISTS video_urls text[] DEFAULT '{}';

-- Migrate existing video_url data to video_urls array
UPDATE resale_listings 
SET video_urls = ARRAY[video_url]
WHERE video_url IS NOT NULL AND video_url != '';

-- video_url column can stay for backward compatibility
-- or we can drop it if we want to fully migrate
-- For now, keep both for safety