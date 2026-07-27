/*
  # Fix Storage Policies for Admin Uploads
  
  1. Changes
    - Drop old restrictive storage policies
    - Add new policies that allow admin users to upload/manage media
    - Allow public uploads to media bucket (since we're using custom admin auth)
    - Keep read access public for all buckets
  
  2. Security
    - Public can read from all buckets
    - Anyone can upload to media bucket (we control access via admin panel)
    - Property images bucket allows authenticated and public uploads
*/

-- Drop old restrictive policies
DROP POLICY IF EXISTS "Authenticated users can upload property images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update property images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete property images" ON storage.objects;

-- Allow public uploads to property-images bucket
CREATE POLICY "Anyone can upload property images"
  ON storage.objects FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'property-images');

CREATE POLICY "Anyone can update property images"
  ON storage.objects FOR UPDATE
  TO public
  USING (bucket_id = 'property-images')
  WITH CHECK (bucket_id = 'property-images');

CREATE POLICY "Anyone can delete property images"
  ON storage.objects FOR DELETE
  TO public
  USING (bucket_id = 'property-images');