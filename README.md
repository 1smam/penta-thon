# PENTA-THON Tracker — Leaderboard Monitor

Web app untuk mencatat & memantau permainan kartu custom offline. Bukan buat main online — ini "buku catatan digital" yang menyimpan data pemain, hasil match, season, dan statistik historis.

## Features

### 📅 Season System
- Leaderboard, match, dan achievement dikelompokkan **per season**
- Setiap season punya arsip lengkap di `/seasons/[id]` (leaderboard final + semua match-nya)
- Admin bisa **end season** & **start season baru** kapan pun siap
- Season selector di leaderboard, match history, dan achievements

### 📊 Dashboard
- Leaderboard season aktif + **Champion Spotlight** untuk pemimpin sementara
- **Trend stat cards** — perbandingan statistik season berjalan
- **Form Leaders** — pemain dengan performa terbaik di match-match terakhir
- **Activity heatmap** — kapan (hari & jam) paling sering main
- **Predicted Champion** — proyeksi juara season
- Quick action: "Buat Match Baru"

### 🏆 Leaderboard & Ranking
- Ranking otomatis per season berdasarkan akumulasi poin
- **Form indicator** — 5 dot performa 5 match terakhir (🟢 R1, 🟡 R2–R3, 🔴 R4)
- Urutan: total poin, lalu total score sebagai tie-breaker
- Share leaderboard snapshot sebagai gambar

### ⚔️ Head-to-Head
- Compare 2 pemain yang pernah main bareng
- Win count, rata-rata rank, dan rata-rata skor antar keduanya

### 👥 Player Profiles
- Stats lengkap: total match, kemenangan, win rate, rata-rata skor per game
- **Performance chart** — grafik points & win rate per match (custom SVG, zero dependency)
- **Rank distribution** — breakdown berapa kali finish di rank 1, 2, 3, dst
- Riwayat match pemain

### 🏅 Achievements
Hall of Fame di `/achievements`, bisa filter per season atau all-time:
- **30+ Point Club** — cetak 30+ poin dalam satu match
- **Win Streak** — menang (rank 1) 3+ match berturut-turut
- **Century Club** — 100+ total points dalam satu season
- **Veteran Tiers** — 25+ (Bronze), 50+ (Silver), 100+ (Gold) games
- **Anti-achievements** — Negative Squad (score ≤ 0) dan Bottom Feeder (3+ rank 4 beruntun)

### 📝 Match Management (admin)
- **Multi-step form** — pilih pemain → input skor → konfirmasi (didesain biar selesai <1 menit di HP)
- **Bulk mode** — input beberapa match sekaligus, dengan tombol Duplicate buat copy roster
- Edit match dengan konfirmasi (karena memengaruhi statistik)
- Delete match dengan konfirmasi ganda
- Field opsional: lokasi, catatan match

### 🔍 Match History
- List match per season dengan **filter**: pemain terlibat, pemenang
- **Sort options**: terbaru, terlama, paling ketat (selisih skor tipis)
- Detail match: breakdown skor per pemain, ranking, catatan, timestamp, foto

### 📸 Match Photos
- Siapa saja bisa upload foto ke match (JPEG/PNG/WebP, maks 5 MB)
- Maks **10 foto per match** (dijaga trigger DB)
- Rate limit **5 upload/jam per IP** lewat `POST /api/photos/rate-check` (IP di-hash, bukan disimpan mentah)
- Gallery + lightbox; hanya admin yang bisa hapus foto

### 📤 Share Cards
- Generate gambar shareable (via `html2canvas`) buat di-post ke grup WA
- 3 jenis: **Match Result**, **Leaderboard snapshot**, **Season Recap**
- Download atau copy ke clipboard

### 🔐 Auth & Access Control
- **Public read-only** — siapa saja bisa lihat leaderboard, profile, match history
- **Admin-only editing** — email whitelist via tabel `admins`
- Row Level Security di database level (bukan cuma di app)

### 🎨 UX
- **Mobile-first** — input cepat dari HP setelah selesai main offline
- **Dark mode** by default
- Splash screen + popup **"What's New"** otomatis tiap versi baru (lihat `src/lib/changelog.ts`)
- **Empty states** informatif — onboarding kalau belum ada data

## Scoring System

| Rank | Points |
|------|--------|
| 1    | 5      |
| 2    | 3      |
| 3    | 2      |
| 4+   | 0      |

Raw `final_score` per game juga di-track untuk akumulasi total score. Points di-compute otomatis via DB trigger, jadi gak bisa desync.

## Tech Stack

- **Framework**: Next.js 14 (App Router) + TypeScript
- **Styling**: Tailwind CSS (no component library, pure utility classes)
- **Database + Auth + Storage**: Supabase (PostgreSQL + Row Level Security + Storage)
- **Icons**: lucide-react
- **Charts**: Custom SVG (no chart library dependency)
- **Share images**: html2canvas
- **Deployment**: Vercel

## Setup Lokal

### 1. Install

```bash
npm install
```

### 2. Setup Supabase

1. Bikin project baru di https://supabase.com
2. Edit `supabase/seed.sql` dulu: ganti `'admin@example.com'` dengan email kamu
3. Jalankan SQL berikut **berurutan** di SQL Editor:
   - `supabase/schema.sql` — tabel + RLS + trigger + view
   - `supabase/migration_002.sql` — function H2H dan timeline
   - `supabase/migration_003_photos.sql` — tabel `match_photos`, rate limit, storage bucket `match-photos`
   - `supabase/seed.sql` — dummy data
4. Di Supabase: **Authentication → Users → Add User** → bikin user dengan email yang sama dengan admin, set password

> ⚠️ **SQL di repo belum lengkap.** Fitur season, dashboard, form, dan achievements memanggil objek database yang **belum ada** di folder `supabase/` (lihat [Database](#database) → *Belum ada di repo*). Kemungkinan dibuat langsung di Supabase dashboard. Database baru yang disetup murni dari file di repo akan error di halaman Dashboard, Leaderboard, Seasons, dan Achievements sampai SQL-nya ditambahkan sebagai migrasi.

### 3. Environment variables

Bikin file `.env.local` di root project, isi dari Supabase dashboard (**Project Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...

# Opsional: salt untuk hash IP di rate limit upload foto
IP_HASH_SALT=ganti-dengan-string-acak
```

### 4. Run dev server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Struktur Folder

```
src/
├── app/
│   ├── page.tsx                        # Dashboard (season aktif)
│   ├── leaderboard/
│   │   ├── page.tsx                    # Leaderboard per season + form
│   │   └── head-to-head/page.tsx       # H2H comparison
│   ├── players/
│   │   ├── page.tsx                    # Player list
│   │   └── [id]/page.tsx               # Player profile + chart
│   ├── matches/
│   │   ├── page.tsx                    # Match list with filter/sort
│   │   ├── new/page.tsx                # Create, single/bulk (admin)
│   │   └── [id]/
│   │       ├── page.tsx                # Detail + photos + share
│   │       └── edit/page.tsx           # Edit (admin)
│   ├── seasons/
│   │   ├── page.tsx                    # Daftar season
│   │   └── [id]/page.tsx               # Arsip season + recap
│   ├── achievements/page.tsx           # Hall of Fame
│   ├── api/photos/rate-check/route.ts  # Rate limit upload foto
│   ├── login/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── Navbar.tsx, SplashScreen.tsx, WhatsNewModal.tsx
│   ├── Avatar.tsx, EmptyState.tsx, FormDots.tsx
│   ├── ChampionSpotlight.tsx, TrendStatCard.tsx, FormLeadersWidget.tsx
│   ├── ActivityHeatmap.tsx, PredictedChampion.tsx, Top5GradientList.tsx
│   ├── SeasonSelector.tsx, StartSeasonButton.tsx, EndSeasonButton.tsx
│   ├── MatchesFilter.tsx, HeadToHeadForm.tsx
│   ├── NewMatchPageContent.tsx, NewMatchForm.tsx, BulkMatchForm.tsx, EditMatchForm.tsx
│   ├── PerformanceChart.tsx            # Custom SVG chart
│   ├── AchievementContent.tsx
│   ├── MatchPhotosSection.tsx, PhotoGallery.tsx, PhotoUploader.tsx, PostCreateMatchPhotos.tsx
│   ├── ShareCards.tsx, ShareCardModal.tsx
│   ├── ShareMatchButton.tsx, ShareLeaderboardButton.tsx, ShareSeasonRecapButton.tsx
│   ├── AddPlayerButton.tsx, DeletePlayerButton.tsx, DeleteMatchButton.tsx
│   └── PeriodFilter.tsx                # (tidak dipakai lagi, diganti SeasonSelector)
├── lib/
│   ├── supabase/{client,server}.ts
│   ├── changelog.ts                    # Data popup "What's New"
│   ├── image-utils.ts
│   └── utils.ts
├── types/index.ts
└── middleware.ts                       # Refresh session Supabase

supabase/
├── schema.sql                          # Core: tables, RLS, trigger, view
├── migration_002.sql                   # Functions: period, H2H, timeline
├── migration_003_photos.sql            # Match photos + storage + rate limit
└── seed.sql                            # Dummy data
```

## Database

**Tables:**
- `players` — id, name, nickname, avatar_url, created_at
- `matches` — id, played_at, location, notes, created_by
- `match_participants` — rank, final_score, **points (auto-computed via trigger)**
- `match_photos` — foto per match (maks 10, via trigger `check_photo_limit`)
- `seasons` — season, dengan `is_active` dan `ended_at`
- `admins` — email whitelist

**View:**
- `leaderboard` — aggregated all-time stats

**Functions yang dipakai app:**

| Function | Dipanggil dari | Ada di repo? |
|---|---|---|
| `head_to_head(player_a, player_b)` | `/leaderboard/head-to-head` | ✅ `migration_002.sql` |
| `player_performance_timeline(player)` | `/players/[id]` | ✅ `migration_002.sql` |
| `check_upload_rate_limit(p_ip)` | `/api/photos/rate-check` | ✅ `migration_003_photos.sql` |
| `leaderboard_by_season(target_season)` | Dashboard, `/leaderboard` | ❌ |
| `player_form_by_season(target_season)` | Dashboard, `/leaderboard` | ❌ |
| `dashboard_trends`, `form_leaders`, `activity_heatmap`, `predicted_champion` | Dashboard | ❌ |
| `start_new_season`, `end_active_season` | Tombol season (admin) | ❌ |
| `ach_century_club`, `ach_high_score_club`, `ach_streak`, `ach_veteran`, `ach_negative_squad` | `/achievements` | ❌ |

*Belum ada di repo:* tabel `seasons` dan semua function bertanda ❌ di atas. `leaderboard_by_period(from, to)` masih ada di `migration_002.sql` tapi sudah tidak dipanggil app (diganti `leaderboard_by_season`).

**Security:**
- RLS on all tables
- Public `SELECT`
- `INSERT/UPDATE/DELETE` gated by `is_admin()` (checks email in `admins` table)
- Pengecualian: `match_photos` & storage bucket `match-photos` boleh di-insert siapa saja; hapus/update tetap admin-only

## Admin Management

Nambahin admin baru:

```sql
INSERT INTO admins (email) VALUES ('new-admin@example.com');
```

Lalu bikin user dengan email yang sama lewat Supabase Authentication panel.

## Roadmap

- [x] Season system
- [x] Achievement/badge system
- [x] Bulk match input
- [x] Share cards
- [x] Match photos
- [ ] Commit SQL untuk season, dashboard, dan achievements ke `supabase/`
- [ ] Export data ke CSV
- [ ] Round-based scoring (input skor per ronde)
- [ ] ELO-like rating system
- [ ] PWA with offline draft

## License

MIT
