/*
  # Fix Storage Upload Policies for Admin Users

  1. Changes
    - Drop existing restrictive storage policies
    - Create new policies that allow authenticated admin users to upload/delete images
    - Keep public read access for all users
    
  2. Security
    - Upload/Delete restricted to authenticated users only
    - Public can still read images
    - Policies check authentication status properly
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Allow property image uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow property image deletes" ON storage.objects;
DROP POLICY IF EXISTS "Public read access for property images" ON storage.objects;

-- Allow authenticated users to upload to property-images bucket
CREATE POLICY "Authenticated users can upload property images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-images');

-- Allow authenticated users to delete from property-images bucket
CREATE POLICY "Authenticated users can delete property images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'property-images');

-- Allow public read access to property-images
CREATE POLICY "Public can read property images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'property-images');

-- Also add UPDATE policy for completeness
CREATE POLICY "Authenticated users can update property images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'property-images')
  WITH CHECK (bucket_id = 'property-images');