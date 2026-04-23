-- =====================================================
-- MIGRATION 002 — Period-filtered leaderboard + H2H
-- Run this AFTER schema.sql
-- =====================================================

-- Function: leaderboard filtered by date range
CREATE OR REPLACE FUNCTION leaderboard_by_period(
  from_date TIMESTAMPTZ DEFAULT NULL,
  to_date TIMESTAMPTZ DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  nickname TEXT,
  avatar_url TEXT,
  total_points INT,
  total_score NUMERIC,
  total_games INT,
  total_rank_1 INT,
  total_rank_2 INT,
  total_rank_3 INT,
  total_wins INT,
  win_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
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
  LEFT JOIN matches m ON m.id = mp.match_id
  WHERE
    (from_date IS NULL OR m.played_at >= from_date OR m.played_at IS NULL)
    AND (to_date IS NULL OR m.played_at <= to_date OR m.played_at IS NULL)
  GROUP BY p.id, p.name, p.nickname, p.avatar_url;
END;
$$ LANGUAGE plpgsql STABLE;

-- Function: head-to-head stats between 2 players
-- Returns match-level stats where BOTH players participated
CREATE OR REPLACE FUNCTION head_to_head(
  player_a UUID,
  player_b UUID
)
RETURNS TABLE (
  shared_matches INT,
  a_wins_over_b INT,  -- matches where A's rank < B's rank
  b_wins_over_a INT,
  ties INT,
  a_avg_rank NUMERIC,
  b_avg_rank NUMERIC,
  a_avg_score NUMERIC,
  b_avg_score NUMERIC,
  a_total_points INT,
  b_total_points INT
) AS $$
BEGIN
  RETURN QUERY
  WITH shared AS (
    SELECT
      mp_a.match_id,
      mp_a.rank AS rank_a,
      mp_a.final_score AS score_a,
      mp_a.points AS points_a,
      mp_b.rank AS rank_b,
      mp_b.final_score AS score_b,
      mp_b.points AS points_b
    FROM match_participants mp_a
    JOIN match_participants mp_b ON mp_a.match_id = mp_b.match_id
    WHERE mp_a.player_id = player_a AND mp_b.player_id = player_b
  )
  SELECT
    COUNT(*)::INT AS shared_matches,
    COUNT(*) FILTER (WHERE rank_a < rank_b)::INT AS a_wins_over_b,
    COUNT(*) FILTER (WHERE rank_b < rank_a)::INT AS b_wins_over_a,
    COUNT(*) FILTER (WHERE rank_a = rank_b)::INT AS ties,
    COALESCE(ROUND(AVG(rank_a)::NUMERIC, 2), 0) AS a_avg_rank,
    COALESCE(ROUND(AVG(rank_b)::NUMERIC, 2), 0) AS b_avg_rank,
    COALESCE(ROUND(AVG(score_a)::NUMERIC, 2), 0) AS a_avg_score,
    COALESCE(ROUND(AVG(score_b)::NUMERIC, 2), 0) AS b_avg_score,
    COALESCE(SUM(points_a)::INT, 0) AS a_total_points,
    COALESCE(SUM(points_b)::INT, 0) AS b_total_points
  FROM shared;
END;
$$ LANGUAGE plpgsql STABLE;

-- Function: get player's performance over time (for chart)
CREATE OR REPLACE FUNCTION player_performance_timeline(target_player UUID)
RETURNS TABLE (
  match_id UUID,
  played_at TIMESTAMPTZ,
  rank INT,
  final_score NUMERIC,
  points INT,
  cumulative_points BIGINT,
  cumulative_wins BIGINT,
  cumulative_games BIGINT,
  running_win_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    mp.match_id,
    m.played_at,
    mp.rank,
    mp.final_score,
    mp.points,
    SUM(mp.points) OVER (ORDER BY m.played_at) AS cumulative_points,
    SUM(CASE WHEN mp.rank = 1 THEN 1 ELSE 0 END) OVER (ORDER BY m.played_at) AS cumulative_wins,
    COUNT(*) OVER (ORDER BY m.played_at) AS cumulative_games,
    ROUND(
      (SUM(CASE WHEN mp.rank = 1 THEN 1 ELSE 0 END) OVER (ORDER BY m.played_at))::NUMERIC
      / GREATEST(COUNT(*) OVER (ORDER BY m.played_at), 1)::NUMERIC * 100,
      1
    ) AS running_win_rate
  FROM match_participants mp
  JOIN matches m ON m.id = mp.match_id
  WHERE mp.player_id = target_player
  ORDER BY m.played_at;
END;
$$ LANGUAGE plpgsql STABLE;
