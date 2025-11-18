-- ============================================
-- Supabase Storage Setup for Celebrity Images
-- ============================================
-- This script sets up the storage bucket and policies for user-uploaded celebrity images
-- Run this in Supabase SQL Editor after creating the storage bucket

-- Note: Storage buckets must be created through the Supabase Dashboard first:
-- 1. Go to Storage in your Supabase project
-- 2. Click "New bucket"
-- 3. Name it "celebrities"
-- 4. Make it PUBLIC (checked)
-- 5. Click "Create bucket"
--
-- Then run the policies below in the SQL Editor

-- Storage Policies for "celebrities" bucket

-- Allow anyone to read files (since bucket is public)
CREATE POLICY "Anyone can read celebrity images" ON storage.objects
  FOR SELECT USING (bucket_id = 'celebrities');

-- Allow anyone to upload files
CREATE POLICY "Anyone can upload celebrity images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'celebrities');

-- Optional: Allow users to update their own uploads (if you add user tracking later)
-- CREATE POLICY "Users can update their own images" ON storage.objects
--   FOR UPDATE USING (bucket_id = 'celebrities');

-- Optional: Allow users to delete their own uploads (if you add user tracking later)
-- CREATE POLICY "Users can delete their own images" ON storage.objects
--   FOR DELETE USING (bucket_id = 'celebrities');

-- If you want to restrict file sizes and types, you can add constraints:
-- File size limit (5MB) and file type validation are handled in the API route
-- But you can also add bucket-level limits in the Supabase Dashboard:
-- - Go to Storage > Settings
-- - Set file size limit (e.g., 5242880 bytes = 5MB)
-- - Configure allowed MIME types if needed

