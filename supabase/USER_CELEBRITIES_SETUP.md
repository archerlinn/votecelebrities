# User-Submitted Celebrities Setup

This feature allows users to add celebrities that aren't in the initial database by uploading their photo directly.

## Setup Steps

### 1. Database Setup

Run the SQL script in Supabase SQL Editor:
```sql
-- Run the contents of add-user-celebrities.sql
```

Or copy and paste the SQL from `website/supabase/add-user-celebrities.sql` into your Supabase SQL Editor.

The script creates:
- `user_celebrities` table to store user-submitted celebrities
- Indexes for performance
- Row Level Security (RLS) policies that allow:
  - Anyone to read approved celebrities
  - Anyone to insert new celebrities (auto-approved for now)

### 2. Storage Setup

**Important**: You must set up Supabase Storage for photo uploads.

1. **Create Storage Bucket** (in Supabase Dashboard):
   - Go to **Storage** in your Supabase project
   - Click **"New bucket"**
   - Name it `celebrities` (exact name required)
   - Check **"Public bucket"** ✅
   - Set file size limit to `5242880` bytes (5MB) - optional
   - Click **"Create bucket"**

2. **Set Up Storage Policies**:
   - Go to **SQL Editor** in Supabase dashboard
   - Run the SQL from `website/supabase/storage-setup.sql`

See `STORAGE_SETUP.md` for detailed instructions.

## How It Works

1. **User Interface**: 
   - Button "Don't see your favorite?" next to the search bar on the leaderboard
   - Modal form to enter: name, upload photo, and category
   - Drag-and-drop or click-to-upload photo interface
   - Image preview before submission

2. **Submission Flow**:
   - User selects a photo file (PNG, JPG, GIF up to 5MB)
   - User fills out name and category
   - File is uploaded to Supabase Storage
   - API endpoint `/api/celebrities` validates and stores the data
   - Public URL is generated and stored in database
   - Celebrity is added to `user_celebrities` table
   - Stats entry is created in `celebrity_stats` table
   - Cache is cleared and celebrities are reloaded

3. **Data Merging**:
   - Base celebrities are loaded from `yougov_people.json`
   - User-submitted celebrities are loaded from the database
   - Both are merged and deduplicated (user celebrities take precedence if ID matches)
   - Combined list is used throughout the app (voting, leaderboard, etc.)

## Features

- ✅ Full database integration with Supabase
- ✅ Photo file upload (no URL needed)
- ✅ Automatic storage in Supabase Storage
- ✅ Image preview before submission
- ✅ File validation (type and size)
- ✅ Automatic stats initialization for new celebrities
- ✅ Duplicate prevention (checks if celebrity already exists)
- ✅ Category selection with custom option
- ✅ Real-time updates after submission
- ✅ Works with existing voting and leaderboard systems
- ✅ Automatic cleanup of failed uploads

## Supported File Types

- PNG
- JPG/JPEG
- GIF
- Maximum file size: 5MB

## Future Enhancements

- Moderation system (manual approval workflow)
- Image compression/optimization on upload
- User account system for tracking submissions
- Admin panel for managing submissions
- Image cropping/resizing interface

