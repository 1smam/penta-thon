import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/Avatar";
import { formatDate, rankBadge } from "@/lib/utils";
import { Trophy, Users, Swords, TrendingUp, Plus, Archive } from "lucide-react";
import { WhatsNewModal } from "@/components/WhatsNewModal";
import type { LeaderboardEntry, Season } from "@/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = createClient();

  // Get active season
  const { data: activeSeasonData } = await supabase
    .from("seasons")
    .select("*")
    .eq("is_active", true)
    .maybeSingle();

  const activeSeason = activeSeasonData as Season | null;

  // Count season-scoped data
  const [playersRes, matchesRes, allSeasonsRes] = await Promise.all([
    supabase.from("players").select("id", { count: "exact", head: true }),
    activeSeason
      ? supabase
          .from("matches")
          .select("id", { count: "exact", head: true })
          .eq("season_id", activeSeason.id)
      : Promise.resolve({ count: 0 }),
    supabase.from("seasons").select("id", { count: "exact", head: true }),
  ]);

  // Leaderboard for active season
  const { data: leaderboardData } = activeSeason
    ? await supabase.rpc("leaderboard_by_season", {
        target_season: activeSeason.id,
      })
    : { data: [] };

  let topPlayers = ((leaderboardData ?? []) as LeaderboardEntry[])
    .filter((p) => p.total_games > 0)
    .sort((a, b) => {
      if (b.total_points !== a.total_points) return b.total_points - a.total_points;
      return Number(b.total_score) - Number(a.total_score);
    })
    .slice(0, 5);

  // Recent match in active season
  const { data: recentMatchData } = activeSeason
    ? await supabase
        .from("matches")
        .select(
          "id, played_at, location, match_participants(player_id, rank, final_score, players(name, nickname))"
        )
        .eq("season_id", activeSeason.id)
        .order("played_at", { ascending: false })
        .limit(1)
        .maybeSingle()
    : { data: null };

  const recentMatch = recentMatchData as any;

  const totalPlayers = playersRes.count ?? 0;
  const totalMatches = matchesRes.count ?? 0;
  const totalSeasons = allSeasonsRes.count ?? 0;

  return (
    <>
      <WhatsNewModal />
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
            <p className="text-sm text-neutral-400 mt-1">
              {activeSeason ? (
                <>
                  Lagi berjalan:{" "}
                  <span className="font-semibold text-white">
                    {activeSeason.name}
                  </span>
                  <span className="ml-2 inline-block px-2 py-0.5 text-xs bg-green-900/30 text-green-400 rounded-md border border-green-900/50">
                    Active
                  </span>
                </>
              ) : (
                "Belum ada season aktif"
              )}
            </p>
          </div>
          <Link href="/matches/new" className="btn-primary text-sm hidden sm:inline-flex">
            <Plus className="w-4 h-4" />
            New Match
          </Link>
        </div>
        

        {/* Stats cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <StatCard
            icon={<Users className="w-5 h-5" />}
            label="Total Players"
            value={totalPlayers.toString()}
          />
          <StatCard
            icon={<Swords className="w-5 h-5" />}
            label={activeSeason ? "Matches this season" : "Matches"}
            value={totalMatches.toString()}
          />
          <StatCard
            icon={<Trophy className="w-5 h-5" />}
            label="Current Leader"
            value={topPlayers[0]?.name ?? "—"}
          />
          <StatCard
            icon={<Archive className="w-5 h-5" />}
            label="Total Seasons"
            value={totalSeasons.toString()}
          />
        </div>

        {/* Top 5 */}
        <div className="card p-5 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">Top 5 Players</h2>
              {activeSeason && (
                <p className="text-xs text-neutral-500">{activeSeason.name}</p>
              )}
            </div>
            <Link
              href="/leaderboard"
              className="text-sm text-accent hover:text-accent-hover"
            >
              View all →
            </Link>
          </div>

          {topPlayers.length === 0 ? (
            <p className="text-sm text-neutral-500 py-6 text-center">
              {activeSeason
                ? `${activeSeason.name} belum ada match. Tambahin match pertama yuk.`
                : "Belum ada season aktif."}
            </p>
          ) : (
            <div className="space-y-2">
              {topPlayers.map((player, idx) => (
                <Link
                  key={player.id}
                  href={`/players/${player.id}`}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-bg-elevated transition-colors"
                >
                  <span className="w-8 text-center font-bold text-neutral-400">
                    {idx === 0 ? "🏆" : `#${idx + 1}`}
                  </span>
                  <Avatar name={player.name} avatarUrl={player.avatar_url} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{player.name}</p>
                    <p className="text-xs text-neutral-500">
                      {player.total_games} games • {player.total_wins} wins
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-accent">{player.total_points} pts</p>
                    <p className="text-xs text-neutral-500">
                      score: {Number(player.total_score).toFixed(1)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent match */}
        {recentMatch && (
          <div className="card p-5 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Match Terakhir</h2>
              <Link
                href={`/matches/${recentMatch.id}`}
                className="text-sm text-accent hover:text-accent-hover"
              >
                Detail →
              </Link>
            </div>

            <p className="text-xs text-neutral-500 mb-3">
              {formatDate(recentMatch.played_at)}
              {recentMatch.location && ` • ${recentMatch.location}`}
            </p>

            <div className="space-y-1.5">
              {[...recentMatch.match_participants]
                .sort((a: any, b: any) => a.rank - b.rank)
                .map((mp: any, i: number) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 text-sm py-1.5"
                  >
                    <span className="w-8 text-center">{rankBadge(mp.rank)}</span>
                    <span className="flex-1">{mp.players.name}</span>
                    <span className="text-neutral-400">
                      {Number(mp.final_score).toFixed(1)}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Mobile CTA */}
        <Link href="/matches/new" className="btn-primary w-full sm:hidden">
          <Plus className="w-4 h-4" />
          New Match
        </Link>
      </div>
    </>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 text-neutral-400 mb-2">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className="text-xl md:text-2xl font-bold truncate">{value}</p>
    </div>
  );
}