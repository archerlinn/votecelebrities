# Supabase Storage Setup for Celebrity Images

This guide explains how to set up Supabase Storage for user-uploaded celebrity photos.

## Step 1: Create Storage Bucket

1. Go to your Supabase project dashboard
2. Navigate to **Storage** in the left sidebar
3. Click **"New bucket"** button
4. Configure the bucket:
   - **Name**: `celebrities` (must match exactly)
   - **Public bucket**: ✅ **CHECKED** (this allows public access to images)
   - **File size limit**: Optional, recommended `5242880` (5MB)
   - **Allowed MIME types**: Optional, you can restrict to `image/*` if desired
5. Click **"Create bucket"**

## Step 2: Set Up Storage Policies

1. Go to **SQL Editor** in your Supabase dashboard
2. Run the SQL from `website/supabase/storage-setup.sql`

   OR manually create the policies:

   ```sql
   -- Allow anyone to read files (since bucket is public)
   CREATE POLICY "Anyone can read celebrity images" ON storage.objects
     FOR SELECT USING (bucket_id = 'celebrities');

   -- Allow anyone to upload files
   CREATE POLICY "Anyone can upload celebrity images" ON storage.objects
     FOR INSERT WITH CHECK (bucket_id = 'celebrities');
   ```

## Step 3: Verify Setup

After setup, users will be able to:
- ✅ Upload image files through the "Don't see your favorite?" form
- ✅ See uploaded images in the leaderboard and voting interface
- ✅ Images are automatically stored in the `celebrities/` folder in your storage bucket

## Features

- **File Upload**: Users can upload PNG, JPG, GIF files up to 5MB
- **Automatic Storage**: Images are stored in Supabase Storage
- **Public Access**: Images are publicly accessible via URLs
- **Validation**: File type and size validation on both client and server
- **Cleanup**: Failed uploads are automatically cleaned up

## File Structure

Uploaded files are stored as:
```
celebrities/{celebrity_id}_{timestamp}.{extension}
```

Example:
```
celebrities/john_doe_1699123456789.jpg
```

## Security Notes

- The bucket is public, so anyone with the URL can access images
- If you need private storage, you can:
  1. Make the bucket private
  2. Use signed URLs with expiration
  3. Implement authentication in your app

For now, public access is fine for a celebrity rating site.

