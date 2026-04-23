# TrackScore — Leaderboard Monitor

Web app untuk mencatat & memantau permainan kartu custom offline. Bukan buat main online — ini "buku catatan digital" yang menyimpan data pemain, hasil match, dan statistik historis.

## Features

- 🏆 **Leaderboard real-time** — ranking otomatis berdasarkan akumulasi poin
- 📅 **Period filter** — All Time / Bulan Ini / 30 hari / 7 hari
- ⚔️ **Head-to-Head** — compare 2 pemain yang pernah main bareng
- 👥 **Player profiles** — win rate, rank distribution, **performance chart**, match history
- 📝 **Match CRUD** — create, edit, delete match dengan form multi-step
- 🔍 **Filter & sort matches** — by player, winner, closest gap
- 🔐 **Admin-only editing** — public read-only, admin (email whitelist) bisa CRUD
- 📱 **Mobile-first** — input cepat dari HP setelah main offline
- 🌓 **Dark mode** by default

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

### 1. Clone & install

```bash
git clone <repo-url>
cd trackscore
npm install
```

### 2. Setup Supabase

1. Bikin project baru di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** → run ketiganya **secara berurutan**:
   - `supabase/schema.sql` — tabel + RLS + trigger + view
   - `supabase/migration_002.sql` — function untuk period filter, H2H, dan timeline
   - `supabase/seed.sql` — dummy data (edit email admin dulu!)
3. Edit `supabase/seed.sql` sebelum run:
   - Ganti `'admin@example.com'` dengan email kamu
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
- `match_participants` — rank, final_score, **points (auto-computed)**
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

## Deploy ke Vercel

1. Push repo ke GitHub
2. Import ke [vercel.com](https://vercel.com)
3. Set env vars (sama kayak `.env.local`)
4. Deploy

## Roadmap

- [ ] Export data ke CSV
- [ ] Achievement/badge system ("First Win", "10 Match Streak")
- [ ] Round-based scoring (input skor per ronde)
- [ ] ELO-like rating system
- [ ] PWA with offline draft

## License

MIT
