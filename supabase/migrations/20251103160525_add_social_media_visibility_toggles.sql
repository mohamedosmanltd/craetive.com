/*
  # Add Social Media Visibility Toggles

  1. Changes to company_settings table
    - Add visibility toggle fields for each social media platform
    - Allows admin to show/hide each social media link individually
    - All set to true by default (visible)

  2. No security changes needed
    - RLS policies already exist for this table
*/

-- Add visibility toggles for social media
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'company_settings' AND column_name = 'show_facebook'
  ) THEN
    ALTER TABLE company_settings 
    ADD COLUMN show_facebook boolean DEFAULT true,
    ADD COLUMN show_instagram boolean DEFAULT true,
    ADD COLUMN show_linkedin boolean DEFAULT true,
    ADD COLUMN show_twitter boolean DEFAULT true,
    ADD COLUMN show_youtube boolean DEFAULT true,
    ADD COLUMN show_tiktok boolean DEFAULT true;
  END IF;
END $$;

-- Update existing row to set all toggles to true
UPDATE company_settings 
SET 
  show_facebook = true,
  show_instagram = true,
  show_linkedin = true,
  show_twitter = true,
  show_youtube = true,
  show_tiktok = true
WHERE id = '00000000-0000-0000-0000-000000000001';
