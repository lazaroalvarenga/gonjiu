-- Migration: Setup Supabase Storage bucket for images
-- This creates the bucket and sets up RLS policies

-- Note: Bucket creation via SQL is not directly supported in Supabase
-- You need to create the bucket manually via Supabase Dashboard or CLI
-- This migration documents the required configuration

-- Bucket name: gonjiu-assets
-- Public: true (for public URLs)
-- File size limit: 5MB
-- Allowed MIME types: image/*

-- After creating the bucket manually, run the following policies:

-- Policy: Allow authenticated users to upload their own avatars
-- CREATE POLICY "Users can upload their own avatars"
-- ON storage.objects FOR INSERT
-- TO authenticated
-- WITH CHECK (
--   bucket_id = 'gonjiu-assets' AND
--   (storage.foldername(name))[1] = 'avatars' AND
--   (storage.foldername(name))[2] = auth.uid()::text
-- );

-- Policy: Allow authenticated users to view all avatars
-- CREATE POLICY "Users can view avatars"
-- ON storage.objects FOR SELECT
-- TO authenticated
-- USING (bucket_id = 'gonjiu-assets' AND (storage.foldername(name))[1] = 'avatars');

-- Policy: Allow authenticated users to delete their own avatars
-- CREATE POLICY "Users can delete their own avatars"
-- ON storage.objects FOR DELETE
-- TO authenticated
-- USING (
--   bucket_id = 'gonjiu-assets' AND
--   (storage.foldername(name))[1] = 'avatars' AND
--   (storage.foldername(name))[2] = auth.uid()::text
-- );

-- Policy: Allow admins to upload company logos (only their own company)
-- CREATE POLICY "Admins can upload company logos"
-- ON storage.objects FOR INSERT
-- TO authenticated
-- WITH CHECK (
--   bucket_id = 'gonjiu-assets' AND
--   (storage.foldername(name))[1] = 'logos' AND
--   (storage.foldername(name))[2] = (
--     SELECT company_id::text FROM profiles WHERE id = auth.uid()
--   ) AND
--   EXISTS (
--     SELECT 1 FROM profiles
--     WHERE id = auth.uid() AND role = 'admin'
--   )
-- );

-- Policy: Allow authenticated users to view logos from their company only
-- CREATE POLICY "Users can view logos from their company"
-- ON storage.objects FOR SELECT
-- TO authenticated
-- USING (
--   bucket_id = 'gonjiu-assets' AND
--   (storage.foldername(name))[1] = 'logos' AND
--   (storage.foldername(name))[2] = (
--     SELECT company_id::text FROM profiles WHERE id = auth.uid()
--   )
-- );

-- Policy: Allow admins to delete company logos (only their own company)
-- CREATE POLICY "Admins can delete company logos"
-- ON storage.objects FOR DELETE
-- TO authenticated
-- USING (
--   bucket_id = 'gonjiu-assets' AND
--   (storage.foldername(name))[1] = 'logos' AND
--   (storage.foldername(name))[2] = (
--     SELECT company_id::text FROM profiles WHERE id = auth.uid()
--   ) AND
--   EXISTS (
--     SELECT 1 FROM profiles
--     WHERE id = auth.uid() AND role = 'admin'
--   )
-- );

-- IMPORTANT: This migration file is for documentation only.
-- You must create the bucket manually via:
-- 1. Supabase Dashboard: Storage > Create Bucket
-- 2. Or Supabase CLI: supabase storage create gonjiu-assets --public

-- After creating the bucket, you can optionally run the policies above
-- via Supabase Dashboard > Storage > Policies

