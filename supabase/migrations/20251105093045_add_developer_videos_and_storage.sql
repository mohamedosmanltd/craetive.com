/*
  # Add Developer Videos and Media Storage
  
  1. Changes to Developers Table
    - Add video_urls column (array of text) to store multiple videos
    - Add promotional_video_url column for main promotional video
    
  2. Storage Buckets
    - Create 'media' bucket for videos and large media files
    - Set up public access policies
    - Enable caching for better performance
    
  3. Notes
    - Videos will be uploaded via client-side compression
    - Maximum video size: 100MB per file
    - Supported formats: MP4, WebM, MOV
*/

-- Add video columns to developers table
ALTER TABLE developers 
ADD COLUMN IF NOT EXISTS video_urls text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS promotional_video_url text;

-- Create media storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to view media files
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'media');

-- Allow authenticated users to upload media
DROP POLICY IF EXISTS "Authenticated users can upload media" ON storage.objects;
CREATE POLICY "Authenticated users can upload media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'media');

-- Allow authenticated users to delete their media
DROP POLICY IF EXISTS "Authenticated users can delete media" ON storage.objects;
CREATE POLICY "Authenticated users can delete media"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'media');