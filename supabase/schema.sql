-- =====================================================
-- TRACKSCORE DATABASE SCHEMA
-- Run this in Supabase SQL Editor
-- =====================================================

-- Drop existing tables if re-running (careful in prod!)
DROP TABLE IF EXISTS match_participants CASCADE;
DROP TABLE IF EXISTS matches CASCADE;
DROP TABLE IF EXISTS players CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

-- =====================================================
-- TABLES
-- =====================================================

-- Players table
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  nickname TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Matches table
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  played_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  location TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

-- Match Participants (junction table with rank + score)
CREATE TABLE match_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  rank INT NOT NULL CHECK (rank >= 1),
  final_score NUMERIC(10, 2) NOT NULL DEFAULT 0,
  points INT NOT NULL DEFAULT 0, -- computed: rank 1=5, 2=3, 3=2, else 0
  UNIQUE(match_id, player_id)
);

-- Admins table (whitelist of user emails allowed to edit)
CREATE TABLE admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to compute points from rank
CREATE OR REPLACE FUNCTION compute_points(rank_val INT)
RETURNS INT AS $$
BEGIN
  RETURN CASE
    WHEN rank_val = 1 THEN 5
    WHEN rank_val = 2 THEN 3
    WHEN rank_val = 3 THEN 2
    ELSE 0
  END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Trigger: auto-compute points on insert/update
CREATE OR REPLACE FUNCTION set_participant_points()
RETURNS TRIGGER AS $$
BEGIN
  NEW.points := compute_points(NEW.rank);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_set_participant_points
BEFORE INSERT OR UPDATE ON match_participants
FOR EACH ROW EXECUTE FUNCTION set_participant_points();

-- Function: check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admins
    WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- LEADERBOARD VIEW
-- =====================================================

CREATE OR REPLACE VIEW leaderboard AS
SELECT
  p.id,
  p.name,
  p.nickname,
  p.avatar_url,
  COALESCE(SUM(mp.points), 0)::INT AS total_points,
  COALESCE(SUM(mp.final_score), 0)::NUMERIC(10, 2) AS total_score,
  COUNT(mp.id)::INT AS total_games,
  COUNT(mp.id) FILTER (WHERE mp.rank = 1)::INT AS total_rank_1,
  COUNT(mp.id) FILTER (WHERE mp.rank = 2)::INT AS total_rank_2,
  COUNT(mp.id) FILTER (WHERE mp.rank = 3)::INT AS total_rank_3,
  COUNT(mp.id) FILTER (WHERE mp.rank = 1)::INT AS total_wins,
  CASE
    WHEN COUNT(mp.id) > 0 THEN
      ROUND((COUNT(mp.id) FILTER (WHERE mp.rank = 1)::NUMERIC / COUNT(mp.id)::NUMERIC) * 100, 1)
    ELSE 0
  END AS win_rate
FROM players p
LEFT JOIN match_participants mp ON mp.player_id = p.id
GROUP BY p.id, p.name, p.nickname, p.avatar_url;

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================

ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Players: public read, admin write
CREATE POLICY "players_read_all" ON players FOR SELECT USING (true);
CREATE POLICY "players_admin_insert" ON players FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "players_admin_update" ON players FOR UPDATE USING (is_admin());
CREATE POLICY "players_admin_delete" ON players FOR DELETE USING (is_admin());

-- Matches: public read, admin write
CREATE POLICY "matches_read_all" ON matches FOR SELECT USING (true);
CREATE POLICY "matches_admin_insert" ON matches FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "matches_admin_update" ON matches FOR UPDATE USING (is_admin());
CREATE POLICY "matches_admin_delete" ON matches FOR DELETE USING (is_admin());

-- Match participants: public read, admin write
CREATE POLICY "mp_read_all" ON match_participants FOR SELECT USING (true);
CREATE POLICY "mp_admin_insert" ON match_participants FOR INSERT WITH CHECK (is_admin());
CREATE POLICY "mp_admin_update" ON match_participants FOR UPDATE USING (is_admin());
CREATE POLICY "mp_admin_delete" ON match_participants FOR DELETE USING (is_admin());

-- Admins: only admins can read the list
CREATE POLICY "admins_read_by_admin" ON admins FOR SELECT USING (is_admin());

-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX idx_mp_match ON match_participants(match_id);
CREATE INDEX idx_mp_player ON match_participants(player_id);
CREATE INDEX idx_mp_rank ON match_participants(rank);
CREATE INDEX idx_matches_played_at ON matches(played_at DESC);
