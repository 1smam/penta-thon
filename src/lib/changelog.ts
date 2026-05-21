export type ChangelogEntry = {
  version: string;
  date: string;
  title: string;
  items: {
    emoji: string;
    title: string;
    description: string;
  }[];
};

// CARA UPDATE: bump versi, tambahin entry baru di paling atas array.
// User yang udah liat versi lama bakal otomatis liat popup versi baru.
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.1.0",
    date: "2026-05-21",
    title: "Pentathon v1.1! 🚀",
    items: [
      {
        emoji: "📈",
        title: "Form Indicator",
        description:
          "Di leaderboard sekarang ada kolom Form — 5 dot berwarna yang nampilin performa 5 match terakhir. 🟢 win (R1), 🟡 mid (R2-R3), 🔴 lose (R4). Urutan terlama → terbaru.",
      },
      {
        emoji: "⚡",
        title: "Bulk Match Input",
        description:
          "Habis main banyak game malam ini? Sekarang bisa input beberapa match sekaligus di /matches/new (toggle ke Bulk Mode). Ada fitur Duplicate buat copy roster cepet.",
      },
      {
        emoji: "📤",
        title: "Share Cards",
        description:
          "Generate gambar shareable buat di-post ke WA grup! Ada 3 jenis: Match Result (di match detail), Leaderboard snapshot (di /leaderboard), dan Season Recap (di /seasons/[id]). Bisa download atau copy ke clipboard.",
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-05-21",
    title: "Pentathon v1.0 — First Release! 🎉",
    items: [
      {
        emoji: "🏆",
        title: "Season System",
        description:
          "Leaderboard sekarang per season. Setiap season punya arsip lengkap (leaderboard final + semua match-nya). Admin bisa end season & start new kapan pun siap.",
      },
      {
        emoji: "⚔️",
        title: "Head-to-Head",
        description:
          "Bandingin 2 pemain yang pernah main bareng. Liat win count, rata-rata rank, dan rata-rata score head-to-head mereka.",
      },
      {
        emoji: "📊",
        title: "Performance Chart",
        description:
          "Di profile pemain, ada grafik perkembangan points & win rate dari match ke match. Hover point buat detail.",
      },
      {
        emoji: "🗓",
        title: "Period Filter",
        description:
          "Filter leaderboard by All Time / Bulan Ini / 30 Hari / 7 Hari biar liat performa periode tertentu.",
      },
      {
        emoji: "✏️",
        title: "Edit & Delete Match",
        description:
          "Salah input? Edit match anytime — ubah rank, score, lokasi, atau participants. Bisa hapus juga kalo perlu.",
      },
      {
        emoji: "🔍",
        title: "Filter & Sort Matches",
        description:
          "Search match by pemain yang ikut, by winner, atau sort by terbaru/terlama/paling ketat (selisih skor tipis).",
      },
      {
        emoji: "📱",
        title: "Mobile-First Design",
        description:
          "Input match dari HP setelah game offline jadi gampang. Multi-step form yang smooth + responsive di layar kecil.",
      },
    ],
  },
];

// Helper: get latest version
export function getLatestChangelog(): ChangelogEntry {
  return CHANGELOG[0];
}