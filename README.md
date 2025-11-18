# Rate Celebrities Website

A clean, minimal celebrity rating website built with Next.js and Supabase.

## Features

- 🎯 **Quick Comparisons** - Rate celebrities in fast A/B comparisons
- 📊 **Real-time Leaderboard** - See top-rated celebrities
- 🎨 **Clean UI** - Minimal, modern design
- 📱 **Mobile Responsive** - Works great on all devices

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a new Supabase project at https://supabase.com
2. Copy the SQL schema from `supabase/schema.sql` and run it in your Supabase SQL editor
3. Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
website/
├── app/
│   ├── api/           # API routes
│   ├── leaderboard/   # Leaderboard page
│   └── page.tsx       # Home page
├── components/
│   ├── Rating/        # Rating components
│   └── ui/            # UI components
├── lib/               # Utilities
├── data/              # Celebrity data
└── types/             # TypeScript types
```

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Supabase** - Database
- **Lucide React** - Icons
# votecelebrities
