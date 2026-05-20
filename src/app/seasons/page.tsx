import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/EmptyState";
import { Archive, Trophy, Calendar, Swords } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { Season } from "@/types";

export const dynamic = "force-dynamic";

export default async function SeasonsPage() {
  const supabase = createClient();

  // Get all seasons with their stats
  const { data: seasonsData } = await supabase
    .from("seasons")
    .select("*")
    .order("started_at", { ascending: false });

  const seasons = (seasonsData ?? []) as Season[];

  // For each season, get champion + match count
  const seasonsWithStats = await Promise.all(
    seasons.map(async (season) => {
      // Match count for this season
      const { count: matchCount } = await supabase
        .from("matches")
        .select("id", { count: "exact", head: true })
        .eq("season_id", season.id);

      // Champion (top point getter)
      const { data: leaderboardData } = await supabase.rpc(
        "leaderboard_by_season",
        { target_season: season.id }
      );

      const board = ((leaderboardData ?? []) as any[])
        .filter((p) => p.total_games > 0)
        .sort((a, b) => {
          if (b.total_points !== a.total_points)
            return b.total_points - a.total_points;
          return Number(b.total_score) - Number(a.total_score);
        });

      const champion = board[0] ?? null;

      return {
        ...season,
        matchCount: matchCount ?? 0,
        champion,
      };
    })
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Seasons</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Arsip lengkap semua season
        </p>
      </div>

      {seasonsWithStats.length === 0 ? (
        <EmptyState
          icon={<Archive className="w-12 h-12" />}
          title="Belum ada season"
          description="Season pertama otomatis dibuat saat lo bikin match pertama."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {seasonsWithStats.map((season) => (
            <Link
              key={season.id}
              href={`/seasons/${season.id}`}
              className="card p-5 hover:border-accent/40 transition-colors block"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-lg font-bold">{season.name}</h2>
                  <p className="text-xs text-neutral-500 mt-0.5 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(season.started_at)}
                    {season.ended_at && ` — ${formatDate(season.ended_at)}`}
                  </p>
                </div>
                {season.is_active ? (
                  <span className="inline-block px-2 py-0.5 text-xs bg-green-900/30 text-green-400 rounded-md border border-green-900/50 flex-shrink-0">
                    Active
                  </span>
                ) : (
                  <span className="inline-block px-2 py-0.5 text-xs bg-neutral-800 text-neutral-400 rounded-md border border-border flex-shrink-0">
                    Archived
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="bg-bg-elevated rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
                    <Swords className="w-3.5 h-3.5" />
                    <span className="text-xs">Matches</span>
                  </div>
                  <p className="font-bold text-lg">{season.matchCount}</p>
                </div>
                <div className="bg-bg-elevated rounded-lg p-3">
                  <div className="flex items-center gap-1.5 text-neutral-400 mb-1">
                    <Trophy className="w-3.5 h-3.5" />
                    <span className="text-xs">Champion</span>
                  </div>
                  <p className="font-bold text-lg truncate">
                    {season.champion?.name ?? "—"}
                  </p>
                  {season.champion && (
                    <p className="text-xs text-accent">
                      {season.champion.total_points} pts
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}