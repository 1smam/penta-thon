-- ============================================================
-- Migration 003: Match Photos
-- Run di Supabase SQL Editor SETELAH migration_002
-- ============================================================

-- 1. Tabel match_photos
CREATE TABLE IF NOT EXISTS match_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  caption TEXT,
  uploader_name TEXT,
  uploader_ip TEXT,
  file_size_bytes INT NOT NULL,
  width INT,
  height INT,
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  uploaded_by UUID REFERENCES auth.users(id)
);

CREATE INDEX IF NOT EXISTS idx_match_photos_match ON match_photos(match_id);
CREATE INDEX IF NOT EXISTS idx_match_photos_uploaded_at ON match_photos(uploaded_at DESC);
CREATE INDEX IF NOT EXISTS idx_match_photos_ip_time ON match_photos(uploader_ip, uploaded_at DESC);

-- 2. Trigger: max 10 foto per match
CREATE OR REPLACE FUNCTION check_photo_limit()
RETURNS TRIGGER AS $$
DECLARE
  photo_count INT;
BEGIN
  SELECT COUNT(*) INTO photo_count FROM match_photos WHERE match_id = NEW.match_id;
  IF photo_count >= 10 THEN
    RAISE EXCEPTION 'Max 10 foto per match (sudah ada % foto)', photo_count;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_photo_limit ON match_photos;
CREATE TRIGGER trg_photo_limit
  BEFORE INSERT ON match_photos
  FOR EACH ROW EXECUTE FUNCTION check_photo_limit();

-- 3. Rate limit function: dipanggil dari API route
CREATE OR REPLACE FUNCTION check_upload_rate_limit(p_ip TEXT)
RETURNS TABLE(allowed BOOLEAN, count_last_hour INT, retry_after_seconds INT) AS $$
DECLARE
  v_count INT;
  v_oldest TIMESTAMPTZ;
BEGIN
  SELECT COUNT(*), MIN(uploaded_at)
  INTO v_count, v_oldest
  FROM match_photos
  WHERE uploader_ip = p_ip
    AND uploaded_at > NOW() - INTERVAL '1 hour';

  IF v_count >= 5 THEN
    RETURN QUERY SELECT
      FALSE,
      v_count,
      EXTRACT(EPOCH FROM (v_oldest + INTERVAL '1 hour' - NOW()))::INT;
  ELSE
    RETURN QUERY SELECT TRUE, v_count, 0;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION check_upload_rate_limit(TEXT) TO anon, authenticated;

-- 4. RLS Policies
ALTER TABLE match_photos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Photos readable by everyone" ON match_photos;
CREATE POLICY "Photos readable by everyone" ON match_photos
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Anyone can insert photos" ON match_photos;
CREATE POLICY "Anyone can insert photos" ON match_photos
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Only admins can delete photos" ON match_photos;
CREATE POLICY "Only admins can delete photos" ON match_photos
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Only admins can update photos" ON match_photos;
CREATE POLICY "Only admins can update photos" ON match_photos
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
    )
  );

-- ============================================================
-- 5. Storage Bucket
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'match-photos',
  'match-photos',
  TRUE,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Storage policies
DROP POLICY IF EXISTS "Photos publicly accessible" ON storage.objects;
CREATE POLICY "Photos publicly accessible" ON storage.objects
  FOR SELECT USING (bucket_id = 'match-photos');

DROP POLICY IF EXISTS "Anyone can upload photos" ON storage.objects;
CREATE POLICY "Anyone can upload photos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'match-photos');

DROP POLICY IF EXISTS "Only admins can delete photos from storage" ON storage.objects;
CREATE POLICY "Only admins can delete photos from storage" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'match-photos' AND
    EXISTS (
      SELECT 1 FROM admins
      WHERE email = (SELECT email FROM auth.users WHERE id = auth.uid())
    )
  );
