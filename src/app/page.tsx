import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ChampionSpotlight } from "@/components/ChampionSpotlight";
import { TrendStatCard } from "@/components/TrendStatCard";
import { Top5GradientList } from "@/components/Top5GradientList";
import { FormLeadersWidget } from "@/components/FormLeadersWidget";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { PredictedChampion } from "@/components/PredictedChampion";
import { formatDate, rankBadge } from "@/lib/utils";
import {
  Trophy,
  Users,
  Swords,
  Archive,
  Plus,
  Activity,
} from "lucide-react";
import type { LeaderboardEntry, Season } from "@/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = createClient();

  const { data: activeSeasonData } = await supabase
    .from("seasons")
    .select("*")
    .eq("is_active", true)
    .maybeSingle();

  const activeSeason = activeSeasonData as Season | null;

  // Parallel fetch
  const [
    playersRes,
    matchesRes,
    allSeasonsRes,
    trendsRes,
    formLeadersRes,
    heatmapRes,
    predictionsRes,
  ] = await Promise.all([
    supabase.from("players").select("id", { count: "exact", head: true }),
    activeSeason
      ? supabase
          .from("matches")
          .select("id", { count: "exact", head: true })
          .eq("season_id", activeSeason.id)
      : Promise.resolve({ count: 0 }),
    supabase.from("seasons").select("id", { count: "exact", head: true }),
    activeSeason
      ? supabase.rpc("dashboard_trends", { target_season: activeSeason.id })
      : Promise.resolve({ data: null }),
    activeSeason
      ? supabase.rpc("form_leaders", {
          target_season: activeSeason.id,
          top_n: 5,
        })
      : Promise.resolve({ data: null }),
    activeSeason
      ? supabase.rpc("activity_heatmap", { target_season: activeSeason.id })
      : Promise.resolve({ data: null }),
    activeSeason
      ? supabase.rpc("predicted_champion", { target_season: activeSeason.id })
      : Promise.resolve({ data: null }),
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
      if (b.total_points !== a.total_points)
        return b.total_points - a.total_points;
      return Number(b.total_score) - Number(a.total_score);
    });

  // Champion form data (last 5 ranks)
  let championFormRanks: number[] = [];
  if (activeSeason && topPlayers[0]) {
    const { data: formData } = await supabase.rpc("player_form_by_season", {
      target_season: activeSeason.id,
    });
    const row = (formData as { p_id: string; recent_ranks: number[] }[] | null)?.find(
      (r) => r.p_id === topPlayers[0].id
    );
    if (row?.recent_ranks) championFormRanks = row.recent_ranks;
  }

  const topFive = topPlayers.slice(0, 5);
  const champion = topPlayers[0];

  // Recent match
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

  const trends = (trendsRes as any)?.data?.[0] ?? {
    matches_this_week: 0,
    matches_last_week: 0,
    unique_players_this_week: 0,
    unique_players_last_week: 0,
  };

  const formLeaders = ((formLeadersRes as any)?.data ?? []) as any[];
  const heatmapData = ((heatmapRes as any)?.data ?? []) as any[];
  const predictions = ((predictionsRes as any)?.data ?? []) as any[];

  return (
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
        <Link
          href="/matches/new"
          className="btn-primary text-sm hidden sm:inline-flex"
        >
          <Plus className="w-4 h-4" />
          New Match
        </Link>
      </div>

      {/* Champion Spotlight */}
      {champion && activeSeason && (
        <ChampionSpotlight
          champion={champion}
          seasonName={activeSeason.name}
          formRanks={championFormRanks}
        />
      )}

      {/* Stats cards with trends */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <TrendStatCard
          icon={<Users className="w-5 h-5" />}
          label="Total Players"
          value={totalPlayers.toString()}
        />
        <TrendStatCard
          icon={<Swords className="w-5 h-5" />}
          label="Matches (week)"
          value={trends.matches_this_week.toString()}
          current={trends.matches_this_week}
          previous={trends.matches_last_week}
        />
        <TrendStatCard
          icon={<Activity className="w-5 h-5" />}
          label="Active Players (week)"
          value={trends.unique_players_this_week.toString()}
          current={trends.unique_players_this_week}
          previous={trends.unique_players_last_week}
        />
        <TrendStatCard
          icon={<Archive className="w-5 h-5" />}
          label="Total Seasons"
          value={totalSeasons.toString()}
        />
      </div>

      {/* Top 5 + Predicted Champion (side by side on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-5 md:p-6 relative">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <div>
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Trophy className="w-4 h-4 text-accent" />
                Top 5 Players
              </h2>
              {activeSeason && (
                <p className="text-xs text-neutral-500 mt-0.5">
                  {activeSeason.name}
                </p>
              )}
            </div>
            <Link
              href="/leaderboard"
              className="text-sm text-accent hover:text-accent-hover"
            >
              View all →
            </Link>
          </div>
          <div className="relative z-10">
            <Top5GradientList players={topFive} />
          </div>
        </div>

        {activeSeason && predictions.length >= 2 && (
          <PredictedChampion
            predictions={predictions}
            seasonName={activeSeason.name}
          />
        )}
      </div>

      {/* Form Leaders + Activity Heatmap (side by side on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <FormLeadersWidget leaders={formLeaders} />
        <ActivityHeatmap data={heatmapData} />
      </div>

      {/* Recent match */}
      {recentMatch && (
        <div className="glass-card p-5 md:p-6 relative">
          <div className="flex items-center justify-between mb-4 relative z-10">
            <h2 className="text-lg font-semibold">Match Terakhir</h2>
            <Link
              href={`/matches/${recentMatch.id}`}
              className="text-sm text-accent hover:text-accent-hover"
            >
              Detail →
            </Link>
          </div>

          <p className="text-xs text-neutral-500 mb-3 relative z-10">
            {formatDate(recentMatch.played_at)}
            {recentMatch.location && ` • ${recentMatch.location}`}
          </p>

          <div className="space-y-1.5 relative z-10">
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
  );
}