-- ============================================
-- Rate Celebrities - Complete Database Schema
-- ============================================
-- Run this entire script in Supabase SQL Editor

-- ============================================
-- 1. VOTES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  winner_id TEXT NOT NULL,
  loser_id TEXT NOT NULL,
  voter_id TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Constraints
  CONSTRAINT votes_no_self_match CHECK (winner_id != loser_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_votes_winner_id ON votes(winner_id);
CREATE INDEX IF NOT EXISTS idx_votes_loser_id ON votes(loser_id);
CREATE INDEX IF NOT EXISTS idx_votes_voter_id ON votes(voter_id);
CREATE INDEX IF NOT EXISTS idx_votes_category ON votes(category);
CREATE INDEX IF NOT EXISTS idx_votes_created_at ON votes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_votes_winner_loser ON votes(winner_id, loser_id);

-- ============================================
-- 2. CELEBRITY STATS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS celebrity_stats (
  celebrity_id TEXT PRIMARY KEY,
  name TEXT,
  category TEXT,
  total_votes INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  win_rate DECIMAL(5,2) DEFAULT 0,
  elo_rating DECIMAL(10,2) DEFAULT 1500,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_celebrity_stats_total_votes ON celebrity_stats(total_votes DESC);
CREATE INDEX IF NOT EXISTS idx_celebrity_stats_win_rate ON celebrity_stats(win_rate DESC);
CREATE INDEX IF NOT EXISTS idx_celebrity_stats_elo_rating ON celebrity_stats(elo_rating DESC);
CREATE INDEX IF NOT EXISTS idx_celebrity_stats_category ON celebrity_stats(category);

-- ============================================
-- 3. COMPARISONS TABLE (Track which pairs shown)
-- ============================================
CREATE TABLE IF NOT EXISTS comparisons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  celeb_id_1 TEXT NOT NULL,
  celeb_id_2 TEXT NOT NULL,
  times_shown INTEGER DEFAULT 0,
  last_shown TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure unique pairs (both directions)
  CONSTRAINT comparisons_unique_pair UNIQUE (celeb_id_1, celeb_id_2),
  CONSTRAINT comparisons_no_self CHECK (celeb_id_1 != celeb_id_2)
);

CREATE INDEX IF NOT EXISTS idx_comparisons_last_shown ON comparisons(last_shown);
CREATE INDEX IF NOT EXISTS idx_comparisons_times_shown ON comparisons(times_shown);

-- ============================================
-- 4. USER SESSIONS TABLE (Optional - track user activity)
-- ============================================
CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY, -- voter_id
  votes_count INTEGER DEFAULT 0,
  last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_last_active ON user_sessions(last_active DESC);

-- ============================================
-- 5. FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update celebrity stats after a vote
-- SECURITY DEFINER allows function to bypass RLS when executed by trigger
CREATE OR REPLACE FUNCTION update_celebrity_stats()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update winner stats
  INSERT INTO celebrity_stats (celebrity_id, total_votes, wins, win_rate, last_updated)
  VALUES (NEW.winner_id, 1, 1, 100.0, NOW())
  ON CONFLICT (celebrity_id) 
  DO UPDATE SET
    total_votes = celebrity_stats.total_votes + 1,
    wins = celebrity_stats.wins + 1,
    win_rate = CASE 
      WHEN (celebrity_stats.wins + celebrity_stats.losses + 1) > 0 
      THEN ((celebrity_stats.wins + 1)::DECIMAL / (celebrity_stats.wins + celebrity_stats.losses + 1)::DECIMAL) * 100
      ELSE 100.0
    END,
    last_updated = NOW();

  -- Update loser stats
  INSERT INTO celebrity_stats (celebrity_id, total_votes, losses, win_rate, last_updated)
  VALUES (NEW.loser_id, 1, 1, 0.0, NOW())
  ON CONFLICT (celebrity_id) 
  DO UPDATE SET
    total_votes = celebrity_stats.total_votes + 1,
    losses = celebrity_stats.losses + 1,
    win_rate = CASE 
      WHEN (celebrity_stats.wins + celebrity_stats.losses + 1) > 0 
      THEN (celebrity_stats.wins::DECIMAL / (celebrity_stats.wins + celebrity_stats.losses + 1)::DECIMAL) * 100
      ELSE 0.0
    END,
    last_updated = NOW();

  -- Update user session
  INSERT INTO user_sessions (id, votes_count, last_active)
  VALUES (NEW.voter_id, 1, NOW())
  ON CONFLICT (id)
  DO UPDATE SET
    votes_count = user_sessions.votes_count + 1,
    last_active = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update stats on vote
DROP TRIGGER IF EXISTS trigger_update_celebrity_stats ON votes;
CREATE TRIGGER trigger_update_celebrity_stats
  AFTER INSERT ON votes
  FOR EACH ROW
  EXECUTE FUNCTION update_celebrity_stats();

-- Function to record comparison shown
CREATE OR REPLACE FUNCTION record_comparison_shown(celeb1 TEXT, celeb2 TEXT)
RETURNS VOID AS $$
BEGIN
  -- Normalize: always store smaller ID first for consistency
  INSERT INTO comparisons (celeb_id_1, celeb_id_2, times_shown, last_shown)
  VALUES (
    LEAST(celeb1, celeb2),
    GREATEST(celeb1, celeb2),
    1,
    NOW()
  )
  ON CONFLICT (celeb_id_1, celeb_id_2)
  DO UPDATE SET
    times_shown = comparisons.times_shown + 1,
    last_shown = NOW();
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- 6. VIEWS
-- ============================================

-- Leaderboard view with complete stats
CREATE OR REPLACE VIEW leaderboard_view AS
SELECT 
  cs.celebrity_id,
  cs.name,
  cs.category,
  cs.total_votes,
  cs.wins,
  cs.losses,
  cs.win_rate,
  cs.elo_rating,
  cs.last_updated,
  -- Rank by total votes
  ROW_NUMBER() OVER (ORDER BY cs.total_votes DESC) as rank_by_votes,
  -- Rank by win rate (min 10 votes)
  CASE 
    WHEN cs.total_votes >= 10 
    THEN ROW_NUMBER() OVER (ORDER BY cs.win_rate DESC, cs.total_votes DESC)
    ELSE NULL
  END as rank_by_win_rate
FROM celebrity_stats cs
ORDER BY cs.total_votes DESC;

-- Recent votes view
CREATE OR REPLACE VIEW recent_votes_view AS
SELECT 
  v.id,
  v.winner_id,
  v.loser_id,
  v.voter_id,
  v.category,
  v.created_at,
  w.name as winner_name,
  l.name as loser_name
FROM votes v
LEFT JOIN celebrity_stats w ON v.winner_id = w.celebrity_id
LEFT JOIN celebrity_stats l ON v.loser_id = l.celebrity_id
ORDER BY v.created_at DESC
LIMIT 100;

-- Category leaderboard view
CREATE OR REPLACE VIEW category_leaderboard_view AS
SELECT 
  category,
  celebrity_id,
  name,
  total_votes,
  win_rate,
  ROW_NUMBER() OVER (PARTITION BY category ORDER BY total_votes DESC) as category_rank
FROM celebrity_stats
WHERE category IS NOT NULL
ORDER BY category, total_votes DESC;

-- ============================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE celebrity_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE comparisons ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;

-- Votes: Anyone can read and insert
DROP POLICY IF EXISTS "Anyone can read votes" ON votes;
CREATE POLICY "Anyone can read votes" ON votes
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can insert votes" ON votes;
CREATE POLICY "Anyone can insert votes" ON votes
  FOR INSERT WITH CHECK (true);

-- Celebrity stats: Public read, no writes (managed by triggers)
DROP POLICY IF EXISTS "Anyone can read celebrity stats" ON celebrity_stats;
CREATE POLICY "Anyone can read celebrity stats" ON celebrity_stats
  FOR SELECT USING (true);

-- Comparisons: Public read
DROP POLICY IF EXISTS "Anyone can read comparisons" ON comparisons;
CREATE POLICY "Anyone can read comparisons" ON comparisons
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Anyone can insert comparisons" ON comparisons;
CREATE POLICY "Anyone can insert comparisons" ON comparisons
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update comparisons" ON comparisons;
CREATE POLICY "Anyone can update comparisons" ON comparisons
  FOR UPDATE USING (true);

-- User sessions: Public read
DROP POLICY IF EXISTS "Anyone can read user sessions" ON user_sessions;
CREATE POLICY "Anyone can read user sessions" ON user_sessions
  FOR SELECT USING (true);

-- ============================================
-- 8. HELPER QUERIES (For reference)
-- ============================================

/*
-- Get top celebrities by votes
SELECT * FROM leaderboard_view 
ORDER BY rank_by_votes 
LIMIT 50;

-- Get top celebrities by win rate (min 10 votes)
SELECT * FROM leaderboard_view 
WHERE rank_by_win_rate IS NOT NULL
ORDER BY rank_by_win_rate
LIMIT 50;

-- Get leaderboard by category
SELECT * FROM category_leaderboard_view 
WHERE category = 'Actor'
LIMIT 20;

-- Get celebrity details
SELECT * FROM celebrity_stats 
WHERE celebrity_id = 'Donald_Trump';

-- Get recent votes
SELECT * FROM recent_votes_view 
LIMIT 20;

-- Get vote count for a specific celebrity
SELECT 
  celebrity_id,
  name,
  total_votes,
  wins,
  losses,
  win_rate
FROM celebrity_stats
WHERE celebrity_id = 'Taylor_Swift';

-- Get comparison frequency
SELECT 
  celeb_id_1,
  celeb_id_2,
  times_shown,
  last_shown
FROM comparisons
ORDER BY times_shown DESC
LIMIT 50;

-- Get total votes count
SELECT COUNT(*) as total_votes FROM votes;

-- Get unique voters count
SELECT COUNT(DISTINCT voter_id) as unique_voters FROM votes;

-- Get votes per hour (last 24 hours)
SELECT 
  DATE_TRUNC('hour', created_at) as hour,
  COUNT(*) as votes
FROM votes
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour DESC;

-- Get most compared celebrity pairs
SELECT 
  celeb_id_1,
  celeb_id_2,
  times_shown,
  last_shown
FROM comparisons
WHERE times_shown > 10
ORDER BY times_shown DESC;

-- Reset celebrity stats (CAUTION: Use only for testing)
-- TRUNCATE TABLE celebrity_stats;
-- TRUNCATE TABLE votes;
-- TRUNCATE TABLE comparisons;
-- TRUNCATE TABLE user_sessions;
*/
