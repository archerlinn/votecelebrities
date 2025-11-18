-- ============================================
-- User-Submitted Celebrities Table
-- ============================================
-- This table stores celebrities submitted by users

CREATE TABLE IF NOT EXISTS user_celebrities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  celebrity_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  image TEXT NOT NULL,
  category TEXT NOT NULL,
  submitted_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_approved BOOLEAN DEFAULT true -- Can be used for moderation later
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_celebrities_celebrity_id ON user_celebrities(celebrity_id);
CREATE INDEX IF NOT EXISTS idx_user_celebrities_category ON user_celebrities(category);
CREATE INDEX IF NOT EXISTS idx_user_celebrities_created_at ON user_celebrities(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_celebrities_is_approved ON user_celebrities(is_approved);

-- Row Level Security
ALTER TABLE user_celebrities ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read approved celebrities
CREATE POLICY "Anyone can read approved celebrities" ON user_celebrities
  FOR SELECT USING (is_approved = true);

-- Allow anyone to insert new celebrities (they will be auto-approved)
CREATE POLICY "Anyone can insert celebrities" ON user_celebrities
  FOR INSERT WITH CHECK (true);

-- Note: Update and delete policies can be added later for moderation

