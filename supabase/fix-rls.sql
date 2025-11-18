-- ============================================
-- Fix RLS Policy for Celebrity Stats Trigger
-- ============================================
-- Run this if you're getting RLS policy errors
-- This updates the trigger function to use SECURITY DEFINER

-- Drop and recreate the function with SECURITY DEFINER
DROP FUNCTION IF EXISTS update_celebrity_stats() CASCADE;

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

-- Recreate the trigger
DROP TRIGGER IF EXISTS trigger_update_celebrity_stats ON votes;
CREATE TRIGGER trigger_update_celebrity_stats
  AFTER INSERT ON votes
  FOR EACH ROW
  EXECUTE FUNCTION update_celebrity_stats();

-- Grant execute permission to authenticated and anon users
GRANT EXECUTE ON FUNCTION update_celebrity_stats() TO anon, authenticated;

