# Database Setup Guide

## Complete Database Schema for Supabase

This document contains the full database implementation for the Rate Celebrities app.

## 📋 Files

1. **`supabase/schema.sql`** - Complete database schema (RUN THIS FIRST)
2. **`supabase/queries.sql`** - Useful SQL queries for analytics
3. **`lib/db.ts`** - TypeScript helper functions for database operations

## 🚀 Setup Instructions

### Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project
3. Wait for project to initialize

### Step 2: Run the Schema

1. Open **SQL Editor** in your Supabase dashboard
2. Click **New query**
3. Copy and paste the **ENTIRE contents** of `supabase/schema.sql`
4. Click **Run** (or press Ctrl/Cmd + Enter)
5. You should see success messages

### Step 3: Verify Tables

In Supabase SQL Editor, run:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see:
- `votes`
- `celebrity_stats`
- `comparisons`
- `user_sessions`

### Step 4: Configure Environment

Create `website/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

Get these from: **Settings → API** in Supabase dashboard

## 📊 Database Structure

### Tables

#### 1. `votes`
Stores all user votes/comparisons.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| winner_id | TEXT | Celebrity ID who won |
| loser_id | TEXT | Celebrity ID who lost |
| voter_id | TEXT | User/session ID |
| category | TEXT | Optional category filter |
| created_at | TIMESTAMP | When vote was cast |

#### 2. `celebrity_stats`
Auto-updated statistics for each celebrity.

| Column | Type | Description |
|--------|------|-------------|
| celebrity_id | TEXT | Primary key |
| name | TEXT | Celebrity name |
| category | TEXT | Celebrity category |
| total_votes | INTEGER | Total votes received |
| wins | INTEGER | Number of wins |
| losses | INTEGER | Number of losses |
| win_rate | DECIMAL | Win percentage |
| elo_rating | DECIMAL | ELO rating (default 1500) |
| last_updated | TIMESTAMP | Last update time |

#### 3. `comparisons`
Tracks which celebrity pairs have been shown.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| celeb_id_1 | TEXT | First celebrity ID |
| celeb_id_2 | TEXT | Second celebrity ID |
| times_shown | INTEGER | How many times shown |
| last_shown | TIMESTAMP | Last shown time |

#### 4. `user_sessions`
Tracks user voting activity.

| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Primary key (voter_id) |
| votes_count | INTEGER | Total votes by user |
| last_active | TIMESTAMP | Last activity time |

### Views

- **`leaderboard_view`** - Complete leaderboard with rankings
- **`recent_votes_view`** - Recent votes with celebrity names
- **`category_leaderboard_view`** - Leaderboards by category

### Functions

- **`update_celebrity_stats()`** - Auto-updates stats on vote (trigger)
- **`record_comparison_shown()`** - Records comparison shown

### Triggers

- **`trigger_update_celebrity_stats`** - Automatically updates stats when vote is inserted

## 🔍 Common Queries

See `supabase/queries.sql` for a comprehensive list of queries including:

- Top celebrities by votes
- Top celebrities by win rate
- Category leaderboards
- Recent activity
- Analytics and statistics
- Head-to-head records
- Trending celebrities

## 🔧 Using the Database Functions

Import and use helper functions from `lib/db.ts`:

```typescript
import { recordVote, getLeaderboard, getCelebrityStats } from '@/lib/db'

// Record a vote
await recordVote('Taylor_Swift', 'Beyonce', 'user123', 'Music Artist')

// Get leaderboard
const leaderboard = await getLeaderboard(50, 'Actor')

// Get celebrity stats
const stats = await getCelebrityStats('Donald_Trump')
```

## 🔒 Security

Row Level Security (RLS) is enabled on all tables:

- **Public read access** on all tables
- **Public insert access** on votes and comparisons
- **Stats updates** are handled by database triggers (not directly writable)

## 📈 Performance

All tables include optimized indexes:

- Votes: Indexed on winner_id, loser_id, voter_id, category, created_at
- Stats: Indexed on total_votes, win_rate, elo_rating, category
- Comparisons: Indexed on last_shown, times_shown

## 🛠️ Maintenance

### Reset Database (Testing Only)

```sql
TRUNCATE TABLE votes CASCADE;
TRUNCATE TABLE celebrity_stats CASCADE;
TRUNCATE TABLE comparisons CASCADE;
TRUNCATE TABLE user_sessions CASCADE;
```

### Check Database Size

```sql
SELECT 
  pg_size_pretty(pg_total_relation_size('votes')) as votes_size,
  pg_size_pretty(pg_total_relation_size('celebrity_stats')) as stats_size;
```

## 📝 Notes

- All timestamps use UTC
- Celebrity IDs should match the slug from the JSON data
- Stats are automatically updated via triggers - no manual updates needed
- The schema includes safeguards (no self-votes, unique pairs, etc.)

