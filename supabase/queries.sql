-- ============================================
-- Rate Celebrities - Useful SQL Queries
-- ============================================
-- Copy and paste these queries into Supabase SQL Editor as needed

-- ============================================
-- LEADERBOARD QUERIES
-- ============================================

-- Get top 50 celebrities by total votes
SELECT 
  celebrity_id,
  name,
  category,
  total_votes,
  wins,
  losses,
  win_rate,
  elo_rating
FROM leaderboard_view
ORDER BY rank_by_votes
LIMIT 50;

-- Get top 50 celebrities by win rate (minimum 10 votes)
SELECT 
  celebrity_id,
  name,
  category,
  total_votes,
  wins,
  losses,
  win_rate
FROM leaderboard_view
WHERE rank_by_win_rate IS NOT NULL
ORDER BY rank_by_win_rate
LIMIT 50;

-- Get top 20 by category
SELECT * FROM category_leaderboard_view 
WHERE category = 'Actor'
LIMIT 20;

SELECT * FROM category_leaderboard_view 
WHERE category = 'Music Artist'
LIMIT 20;

SELECT * FROM category_leaderboard_view 
WHERE category = 'Public Figure'
LIMIT 20;

-- ============================================
-- CELEBRITY DETAILS
-- ============================================

-- Get specific celebrity stats
SELECT 
  celebrity_id,
  name,
  category,
  total_votes,
  wins,
  losses,
  win_rate,
  elo_rating,
  last_updated
FROM celebrity_stats
WHERE celebrity_id = 'Donald_Trump';

-- Get win/loss breakdown for a celebrity
SELECT 
  winner_id as celebrity_id,
  COUNT(*) as wins
FROM votes
WHERE winner_id = 'Taylor_Swift'
GROUP BY winner_id;

SELECT 
  loser_id as celebrity_id,
  COUNT(*) as losses
FROM votes
WHERE loser_id = 'Taylor_Swift'
GROUP BY loser_id;

-- Get all matches for a celebrity
SELECT 
  CASE 
    WHEN winner_id = 'Brad_Pitt' THEN loser_id
    WHEN loser_id = 'Brad_Pitt' THEN winner_id
  END as opponent,
  CASE 
    WHEN winner_id = 'Brad_Pitt' THEN 'Won'
    ELSE 'Lost'
  END as result,
  created_at
FROM votes
WHERE winner_id = 'Brad_Pitt' OR loser_id = 'Brad_Pitt'
ORDER BY created_at DESC;

-- ============================================
-- STATISTICS QUERIES
-- ============================================

-- Get overall statistics
SELECT 
  (SELECT COUNT(*) FROM votes) as total_votes,
  (SELECT COUNT(DISTINCT voter_id) FROM votes) as unique_voters,
  (SELECT COUNT(*) FROM celebrity_stats WHERE total_votes > 0) as celebrities_with_votes,
  (SELECT AVG(total_votes) FROM celebrity_stats) as avg_votes_per_celebrity,
  (SELECT MAX(total_votes) FROM celebrity_stats) as max_votes;

-- Get votes by category
SELECT 
  category,
  COUNT(*) as total_votes,
  COUNT(DISTINCT winner_id) + COUNT(DISTINCT loser_id) as celebrities_involved
FROM votes
WHERE category IS NOT NULL
GROUP BY category
ORDER BY total_votes DESC;

-- Get most active voters
SELECT 
  voter_id,
  COUNT(*) as vote_count,
  MAX(created_at) as last_vote
FROM votes
GROUP BY voter_id
ORDER BY vote_count DESC
LIMIT 20;

-- Get votes per hour (last 24 hours)
SELECT 
  DATE_TRUNC('hour', created_at) as hour,
  COUNT(*) as votes
FROM votes
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour DESC;

-- Get votes per day (last 7 days)
SELECT 
  DATE_TRUNC('day', created_at) as day,
  COUNT(*) as votes
FROM votes
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY day
ORDER BY day DESC;

-- ============================================
-- COMPARISON QUERIES
-- ============================================

-- Get most frequently compared pairs
SELECT 
  celeb_id_1,
  celeb_id_2,
  times_shown,
  last_shown
FROM comparisons
WHERE times_shown > 5
ORDER BY times_shown DESC
LIMIT 20;

-- Get recent comparisons
SELECT * FROM comparisons
ORDER BY last_shown DESC NULLS LAST
LIMIT 50;

-- Find pairs that haven't been shown recently
SELECT 
  celeb_id_1,
  celeb_id_2,
  times_shown,
  last_shown,
  NOW() - last_shown as time_since_shown
FROM comparisons
WHERE last_shown IS NULL OR last_shown < NOW() - INTERVAL '1 hour'
ORDER BY COALESCE(last_shown, '1970-01-01'::timestamp) ASC
LIMIT 50;

-- ============================================
-- RECENT ACTIVITY
-- ============================================

-- Get recent votes with names
SELECT * FROM recent_votes_view 
LIMIT 50;

-- Get votes from last hour
SELECT 
  v.*,
  cs1.name as winner_name,
  cs2.name as loser_name
FROM votes v
LEFT JOIN celebrity_stats cs1 ON v.winner_id = cs1.celebrity_id
LEFT JOIN celebrity_stats cs2 ON v.loser_id = cs2.celebrity_id
WHERE v.created_at > NOW() - INTERVAL '1 hour'
ORDER BY v.created_at DESC;

-- ============================================
-- ADVANCED ANALYTICS
-- ============================================

-- Get head-to-head record between two celebrities
WITH head_to_head AS (
  SELECT 
    CASE 
      WHEN winner_id = 'Taylor_Swift' AND loser_id = 'Beyonce' THEN 'Taylor_Swift'
      WHEN winner_id = 'Beyonce' AND loser_id = 'Taylor_Swift' THEN 'Beyonce'
    END as winner,
    created_at
  FROM votes
  WHERE (winner_id = 'Taylor_Swift' AND loser_id = 'Beyonce')
     OR (winner_id = 'Beyonce' AND loser_id = 'Taylor_Swift')
)
SELECT 
  winner,
  COUNT(*) as wins
FROM head_to_head
GROUP BY winner;

-- Get celebrity's best and worst matchups
WITH matchups AS (
  SELECT 
    CASE 
      WHEN winner_id = 'Donald_Trump' THEN loser_id
      WHEN loser_id = 'Donald_Trump' THEN winner_id
    END as opponent,
    CASE 
      WHEN winner_id = 'Donald_Trump' THEN 'win'
      ELSE 'loss'
    END as result
  FROM votes
  WHERE winner_id = 'Donald_Trump' OR loser_id = 'Donald_Trump'
)
SELECT 
  opponent,
  COUNT(*) FILTER (WHERE result = 'win') as wins,
  COUNT(*) FILTER (WHERE result = 'loss') as losses,
  COUNT(*) as total_matches,
  ROUND(100.0 * COUNT(*) FILTER (WHERE result = 'win') / COUNT(*), 2) as win_rate
FROM matchups
GROUP BY opponent
HAVING COUNT(*) >= 3
ORDER BY win_rate DESC;

-- Get trending celebrities (most votes in last 24 hours)
SELECT 
  cs.celebrity_id,
  cs.name,
  cs.category,
  COUNT(*) as votes_last_24h,
  cs.total_votes as total_votes_all_time
FROM votes v
JOIN celebrity_stats cs ON (cs.celebrity_id = v.winner_id OR cs.celebrity_id = v.loser_id)
WHERE v.created_at > NOW() - INTERVAL '24 hours'
GROUP BY cs.celebrity_id, cs.name, cs.category, cs.total_votes
ORDER BY votes_last_24h DESC
LIMIT 20;

-- ============================================
-- MAINTENANCE QUERIES
-- ============================================

-- Update celebrity names from votes (if needed)
UPDATE celebrity_stats cs
SET name = sub.name
FROM (
  SELECT DISTINCT ON (winner_id) winner_id, winner_name as name
  FROM recent_votes_view
  WHERE winner_name IS NOT NULL
  UNION
  SELECT DISTINCT ON (loser_id) loser_id, loser_name as name
  FROM recent_votes_view
  WHERE loser_name IS NOT NULL
) sub
WHERE cs.celebrity_id = sub.winner_id AND cs.name IS NULL;

-- Clean up old comparisons (optional - removes comparisons older than 30 days with < 5 views)
-- DELETE FROM comparisons 
-- WHERE last_shown < NOW() - INTERVAL '30 days' 
--   AND times_shown < 5;

-- Get database size information
SELECT 
  pg_size_pretty(pg_total_relation_size('votes')) as votes_table_size,
  pg_size_pretty(pg_total_relation_size('celebrity_stats')) as stats_table_size,
  pg_size_pretty(pg_total_relation_size('comparisons')) as comparisons_table_size;

