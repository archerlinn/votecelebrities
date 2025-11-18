# Setup Guide

## 1. Supabase Setup

### Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Choose an organization and fill in:
   - Project name: `rate-celebrities` (or any name you prefer)
   - Database password: (create a strong password and save it)
   - Region: Choose closest to you
5. Click "Create new project"

### Set up the Database Schema

1. In your Supabase project dashboard, go to the **SQL Editor**
2. Click "New query"
3. Copy and paste the entire contents of `supabase/schema.sql`
4. Click "Run" to execute the SQL
5. You should see a success message

### Get Your Supabase Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. You'll find:
   - **Project URL** (under "Project URL")
   - **anon/public key** (under "Project API keys" → "anon public")

### Create `.env.local` File

1. In the `website` directory, create a file named `.env.local`
2. Add the following content:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

Replace:
- `your_project_url_here` with your Project URL from Supabase
- `your_anon_key_here` with your anon/public key from Supabase

### Example `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxNjIzOTAyMiwiZXhwIjoxOTMxODE1MDIyfQ.abcdefghijklmnopqrstuvwxyz1234567890
```

## 2. Run the Application

1. Install dependencies (if not already done):
   ```bash
   cd website
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Troubleshooting

### Images not loading?
- Make sure you've restarted the dev server after configuring `next.config.ts`
- The YouGov CDN domains should already be configured

### Database errors?
- Verify your `.env.local` file has correct values
- Make sure you ran the SQL schema in Supabase SQL Editor
- Check that your Supabase project is active

### API errors?
- Check browser console for detailed error messages
- Verify Supabase Row Level Security (RLS) policies are set correctly
- The schema includes policies that allow public read/write access

