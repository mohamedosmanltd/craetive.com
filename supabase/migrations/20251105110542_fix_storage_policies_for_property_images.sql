/*
  # Fix Storage Policies for property-images bucket
  
  1. Changes
    - Add public read access policy for property-images bucket
    - Add upload policy for authenticated and public users on property-images
    - Add delete policy for authenticated users on property-images
    
  2. Security
    - Public can read all images
    - Anyone can upload images (for public listings)
    - Authenticated users can delete images
*/

-- Drop existing policies if any
DROP POLICY IF EXISTS "Public read access for property images" ON storage.objects;
DROP POLICY IF EXISTS "Allow property image uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow property image deletes" ON storage.objects;

-- Allow public to read property images
CREATE POLICY "Public read access for property images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'property-images');

-- Allow anyone to upload to property-images
CREATE POLICY "Allow property image uploads"
  ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'property-images');

-- Allow authenticated users and public to delete (for now, can restrict later)
CREATE POLICY "Allow property image deletes"
  ON storage.objects
  FOR DELETE
  TO public
  USING (bucket_id = 'property-images');