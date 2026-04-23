-- =====================================================
-- SEED DATA (Dummy) — Run after schema.sql
-- =====================================================

-- IMPORTANT: Add your admin email here before running
INSERT INTO admins (email) VALUES ('mellyatha30@gmail.com'), ('falihmagnaagali@gmail.com')
ON CONFLICT (email) DO NOTHING;

-- Insert players
INSERT INTO players (id, name, nickname) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Falih', 'F'),
  ('22222222-2222-2222-2222-222222222222', 'Juan', 'J'),
  ('33333333-3333-3333-3333-333333333333', 'Atha', 'A'),
  ('44444444-4444-4444-4444-444444444444', 'Adam', 'A'),
  ('55555555-5555-5555-5555-555555555555', 'Alip', 'A'),
  ('66666666-6666-6666-6666-666666666666', 'Darryl', 'D'),
  ('77777777-7777-7777-7777-777777777777', 'Dikul', 'D'),
  ('88888888-8888-8888-8888-888888888888', 'Azzam', 'A'),
  ('99999999-9999-9999-9999-999999999999', 'Carlo', 'C');

-- Match 1
WITH m AS (
  INSERT INTO matches (id, played_at, location, notes)
  VALUES ('aaaaaaaa-0001-0000-0000-000000000000', NOW() - INTERVAL '5 days', 'Kosan Falih', 'Game malam')
  RETURNING id
)
INSERT INTO match_participants (match_id, player_id, rank, final_score)
SELECT m.id, p.id, d.rank, d.score FROM m, (VALUES
  ('11111111-1111-1111-1111-111111111111'::uuid, 1, 18.5),
  ('22222222-2222-2222-2222-222222222222'::uuid, 2, 15.0),
  ('33333333-3333-3333-3333-333333333333'::uuid, 3, 12.0),
  ('44444444-4444-4444-4444-444444444444'::uuid, 4, 8.0)
) AS d(player_id, rank, score)
JOIN players p ON p.id = d.player_id;

-- Match 2
WITH m AS (
  INSERT INTO matches (id, played_at, location, notes)
  VALUES ('aaaaaaaa-0002-0000-0000-000000000000', NOW() - INTERVAL '4 days', 'Cafe', NULL)
  RETURNING id
)
INSERT INTO match_participants (match_id, player_id, rank, final_score)
SELECT m.id, p.id, d.rank, d.score FROM m, (VALUES
  ('22222222-2222-2222-2222-222222222222'::uuid, 1, 20.0),
  ('11111111-1111-1111-1111-111111111111'::uuid, 2, 16.0),
  ('55555555-5555-5555-5555-555555555555'::uuid, 3, 15.0),
  ('44444444-4444-4444-4444-444444444444'::uuid, 4, 10.0)
) AS d(player_id, rank, score)
JOIN players p ON p.id = d.player_id;

-- Match 3
WITH m AS (
  INSERT INTO matches (id, played_at, location)
  VALUES ('aaaaaaaa-0003-0000-0000-000000000000', NOW() - INTERVAL '3 days', 'Kosan Falih')
  RETURNING id
)
INSERT INTO match_participants (match_id, player_id, rank, final_score)
SELECT m.id, p.id, d.rank, d.score FROM m, (VALUES
  ('33333333-3333-3333-3333-333333333333'::uuid, 1, 19.0),
  ('11111111-1111-1111-1111-111111111111'::uuid, 2, 17.0),
  ('66666666-6666-6666-6666-666666666666'::uuid, 3, 13.5),
  ('44444444-4444-4444-4444-444444444444'::uuid, 4, 9.0)
) AS d(player_id, rank, score)
JOIN players p ON p.id = d.player_id;

-- Match 4
WITH m AS (
  INSERT INTO matches (id, played_at, location)
  VALUES ('aaaaaaaa-0004-0000-0000-000000000000', NOW() - INTERVAL '2 days', 'Kosan Juan')
  RETURNING id
)
INSERT INTO match_participants (match_id, player_id, rank, final_score)
SELECT m.id, p.id, d.rank, d.score FROM m, (VALUES
  ('11111111-1111-1111-1111-111111111111'::uuid, 1, 21.0),
  ('33333333-3333-3333-3333-333333333333'::uuid, 2, 18.0),
  ('22222222-2222-2222-2222-222222222222'::uuid, 3, 14.0),
  ('77777777-7777-7777-7777-777777777777'::uuid, 4, 11.5)
) AS d(player_id, rank, score)
JOIN players p ON p.id = d.player_id;

-- Match 5
WITH m AS (
  INSERT INTO matches (id, played_at, location, notes)
  VALUES ('aaaaaaaa-0005-0000-0000-000000000000', NOW() - INTERVAL '1 day', 'Cafe', 'Turnamen mini')
  RETURNING id
)
INSERT INTO match_participants (match_id, player_id, rank, final_score)
SELECT m.id, p.id, d.rank, d.score FROM m, (VALUES
  ('33333333-3333-3333-3333-333333333333'::uuid, 1, 20.0),
  ('22222222-2222-2222-2222-222222222222'::uuid, 2, 17.0),
  ('55555555-5555-5555-5555-555555555555'::uuid, 3, 12.0),
  ('88888888-8888-8888-8888-888888888888'::uuid, 4, 8.0)
) AS d(player_id, rank, score)
JOIN players p ON p.id = d.player_id;

-- Match 6 (Azzam participates, variety)
WITH m AS (
  INSERT INTO matches (id, played_at, location)
  VALUES ('aaaaaaaa-0006-0000-0000-000000000000', NOW() - INTERVAL '6 days', 'Cafe')
  RETURNING id
)
INSERT INTO match_participants (match_id, player_id, rank, final_score)
SELECT m.id, p.id, d.rank, d.score FROM m, (VALUES
  ('88888888-8888-8888-8888-888888888888'::uuid, 4, 5.0),
  ('99999999-9999-9999-9999-999999999999'::uuid, 3, 7.0),
  ('11111111-1111-1111-1111-111111111111'::uuid, 1, 15.0),
  ('22222222-2222-2222-2222-222222222222'::uuid, 2, 13.0)
) AS d(player_id, rank, score)
JOIN players p ON p.id = d.player_id;
