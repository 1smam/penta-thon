# PENTA-THON Tracker — Leaderboard Monitor

Web app untuk mencatat & memantau permainan kartu custom offline. Bukan buat main online — ini "buku catatan digital" yang menyimpan data pemain, hasil match, dan statistik historis.

## Features

### 🏆 Leaderboard & Ranking
- **Real-time leaderboard** — ranking otomatis berdasarkan akumulasi poin dari semua match
- **Period filter** — All Time / Bulan Ini / 30 Hari Terakhir / 7 Hari Terakhir
- **Sortable columns** — total poin, win rate, jumlah match, total kemenangan

### ⚔️ Head-to-Head
- Compare 2 pemain yang pernah main bareng
- Win/loss record antar keduanya
- Selisih skor rata-rata, match terakhir, riwayat pertemuan

### 👥 Player Profiles
- Stats lengkap: total match, kemenangan, win rate, rata-rata skor, longest streak
- **Performance chart** — grafik kumulatif poin per match (custom SVG, zero dependency)
- **Rank distribution** — breakdown berapa kali finish di rank 1, 2, 3, dst
- Riwayat match pemain (filterable)

### 📝 Match Management (admin)
- **Multi-step form** — pilih pemain → input skor → konfirmasi (didesain biar selesai <1 menit di HP)
- Edit match dengan konfirmasi (karena memengaruhi statistik)
- Delete match dengan konfirmasi ganda
- Field opsional: lokasi, catatan match

### 🔍 Match History
- List semua match dengan **filter**: pemain terlibat, pemenang
- **Sort options**: terbaru, terlama, paling ketat (selisih skor tipis)
- Detail match: breakdown skor per pemain, ranking, catatan, timestamp

### 📊 Dashboard
- Ringkasan: total match tercatat, pemain teraktif minggu ini, match terakhir
- Current leader card
- Quick action: "Buat Match Baru"

### 🔐 Auth & Access Control
- **Public read-only** — siapa saja bisa lihat leaderboard, profile, match history
- **Admin-only editing** — email whitelist via tabel `admins`
- Row Level Security di database level (bukan cuma di app)

### 🎨 UX
- **Mobile-first** — input cepat dari HP setelah selesai main offline
- **Dark mode** by default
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
- **Database + Auth**: Supabase (PostgreSQL + Row Level Security)
- **Icons**: lucide-react
- **Charts**: Custom SVG (no chart library dependency)
- **Deployment**: Vercel

## Setup Lokal

### 1. Install

```bash
npm install
```

### 2. Setup Supabase

1. Bikin project baru di https://supabase.com
2. Jalankan SQL berikut **berurutan** di SQL Editor:
   - `supabase/schema.sql` — tabel + RLS + trigger + view
   - `supabase/migration_002.sql` — function untuk period filter, H2H, dan timeline
   - `supabase/seed.sql` — dummy data (edit email admin dulu!)
3. Edit `supabase/seed.sql` sebelum run: ganti `'admin@example.com'` dengan email kamu
4. Di Supabase: **Authentication → Users → Add User** → bikin user dengan email yang sama dengan admin, set password

### 3. Environment variables

```bash
cp .env.example .env.local
```

Isi dari Supabase dashboard (**Project Settings → API**):

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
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
│   ├── page.tsx                        # Dashboard
│   ├── leaderboard/
│   │   ├── page.tsx                    # Leaderboard with period filter
│   │   └── head-to-head/page.tsx       # H2H comparison
│   ├── players/
│   │   ├── page.tsx                    # Player list
│   │   └── [id]/page.tsx               # Player profile + chart
│   ├── matches/
│   │   ├── page.tsx                    # Match list with filter/sort
│   │   ├── new/page.tsx                # Create (admin)
│   │   └── [id]/
│   │       ├── page.tsx                # Detail
│   │       └── edit/page.tsx           # Edit (admin)
│   ├── login/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── Navbar.tsx
│   ├── Avatar.tsx
│   ├── EmptyState.tsx
│   ├── PeriodFilter.tsx
│   ├── MatchesFilter.tsx
│   ├── HeadToHeadForm.tsx
│   ├── NewMatchForm.tsx                # Multi-step form
│   ├── EditMatchForm.tsx
│   ├── PerformanceChart.tsx            # Custom SVG chart
│   ├── AddPlayerButton.tsx
│   ├── DeletePlayerButton.tsx
│   └── DeleteMatchButton.tsx
├── lib/
│   ├── supabase/{client,server}.ts
│   └── utils.ts
├── types/index.ts
└── middleware.ts

supabase/
├── schema.sql                          # Core: tables, RLS, trigger, view
├── migration_002.sql                   # Functions: period, H2H, timeline
└── seed.sql                            # Dummy data
```

## Database

**Tables:**
- `players` — id, name, nickname, avatar_url, created_at
- `matches` — id, played_at, location, notes, created_by
- `match_participants` — rank, final_score, **points (auto-computed via trigger)**
- `admins` — email whitelist

**View:**
- `leaderboard` — aggregated all-time stats

**Functions:**
- `leaderboard_by_period(from, to)` — filtered leaderboard
- `head_to_head(player_a, player_b)` — H2H stats
- `player_performance_timeline(player)` — cumulative stats per match untuk chart

**Security:**
- RLS on all tables
- Public `SELECT`
- `INSERT/UPDATE/DELETE` gated by `is_admin()` (checks email in `admins` table)

## Admin Management

Nambahin admin baru:

```sql
INSERT INTO admins (email) VALUES ('new-admin@example.com');
```

Lalu bikin user dengan email yang sama lewat Supabase Authentication panel.

## Roadmap

- [ ] Export data ke CSV
- [ ] Achievement/badge system ("First Win", "10 Match Streak")
- [ ] Round-based scoring (input skor per ronde)
- [ ] ELO-like rating system
- [ ] PWA with offline draft

## License

MIT