import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { SeasonSelector } from "@/components/SeasonSelector";
import { EndSeasonButton } from "@/components/EndSeasonButton";
import { StartSeasonButton } from "@/components/StartSeasonButton";
import { Trophy, Users } from "lucide-react";
import { FormDots } from "@/components/FormDots";
import { ShareLeaderboardButton } from "@/components/ShareLeaderboardButton";
import type { LeaderboardEntry, Season } from "@/types";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: { season?: string };
}) {
  const supabase = createClient();

  // Get all seasons
  const { data: seasonsData } = await supabase
    .from("seasons")
    .select("*")
    .order("started_at", { ascending: false });

  const seasons = (seasonsData ?? []) as Season[];
  const activeSeason = seasons.find((s) => s.is_active);

  // Determine which season to show
  const selectedSeasonId = searchParams.season ?? activeSeason?.id ?? seasons[0]?.id ?? null;
  const selectedSeason = seasons.find((s) => s.id === selectedSeasonId);

  // Fetch leaderboard for selected season
  const { data: leaderboardData } = await supabase.rpc("leaderboard_by_season", {
    target_season: selectedSeasonId,
  });

  let formMap = new Map<string, number[]>();
  if (selectedSeasonId) {
    const { data: formData } = await supabase.rpc("player_form_by_season", {
      target_season: selectedSeasonId,
    });
    if (formData) {
      for (const row of formData as { p_id: string; recent_ranks: number[] }[]) {
        formMap.set(row.p_id, row.recent_ranks ?? []);
      }
    }
  }

  let players = ((leaderboardData ?? []) as LeaderboardEntry[]).map((p) => ({
    ...p,
    recent_ranks: formMap.get(p.id) ?? [],
  }));
  players.sort((a, b) => {
    if (b.total_points !== a.total_points) return b.total_points - a.total_points;
    return Number(b.total_score) - Number(a.total_score);
  });

  // Check if user is admin
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user?.email) {
    const { data } = await supabase
      .from("admins")
      .select("email")
      .eq("email", user.email)
      .maybeSingle();
    isAdmin = !!data;
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold">Pentagon</h1>
        <p className="text-sm text-neutral-400 mt-1">
          {selectedSeason?.name ?? "Klasemen lengkap"}
          {selectedSeason?.is_active && (
            <span className="ml-2 inline-block px-2 py-0.5 text-xs bg-green-900/30 text-green-400 rounded-md border border-green-900/50">
              Active
            </span>
          )}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
        <SeasonSelector seasons={seasons} currentSeasonId={selectedSeasonId} />
        <div className="flex gap-2">
          {selectedSeason && players.filter((p) => p.total_games > 0).length > 0 && (
            <ShareLeaderboardButton
              seasonName={selectedSeason.name}
              topPlayers={players
                .filter((p) => p.total_games > 0)
                .slice(0, 10)
                .map((p) => ({
                  name: p.name,
                  total_points: p.total_points,
                  total_score: Number(p.total_score),
                  total_games: p.total_games,
                }))}
            />
          )}
          <Link
            href="/leaderboard/head-to-head"
            className="btn-secondary text-sm"
          >
            <Users className="w-4 h-4" />
            Head-to-Head
          </Link>
          {isAdmin && selectedSeason?.is_active && (
            <EndSeasonButton activeSeasonName={selectedSeason.name} />
          )}
          {isAdmin && !activeSeason && (
            <StartSeasonButton />
          )}
        </div>
      </div>

      {players.length === 0 || players.every((p) => p.total_games === 0) ? (
        <EmptyState
          icon={<Trophy className="w-12 h-12" />}
          title={
            selectedSeason?.is_active
              ? `${selectedSeason.name} baru dimulai`
              : "Belum ada match di season ini"
          }
          description={
            selectedSeason?.is_active
              ? "Catat match pertama untuk season ini buat ngisi leaderboard."
              : "Pilih season lain dari dropdown di atas."
          }
          action={
            isAdmin && selectedSeason?.is_active ? (
              <Link href="/matches/new" className="btn-primary">
                Buat Match Pertama
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="card overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-bg-elevated border-b border-border">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Name</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Points</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Score</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Total Game</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Last 5</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank 1</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank 2</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank 3</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank 4</th>
                </tr>
              </thead>
              <tbody>
                {players.filter((p) => p.total_games > 0).map((p, i) => (
                  <tr
                    key={p.id}
                    className="border-b border-border-subtle hover:bg-bg-elevated transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-bold">
                        {i + 1}
                        {i === 0 && " 🏆"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/players/${p.id}`}
                        className="flex items-center gap-3 hover:text-accent"
                      >
                        <Avatar name={p.name} avatarUrl={p.avatar_url} />
                        <span>{p.name}</span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-bold text-accent">
                      {p.total_points}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {Number(p.total_score).toFixed(1)}
                    </td>
                    <td className="px-4 py-3">{p.total_games}</td>
                    <td className="px-4 py-3">
                      <FormDots ranks={p.recent_ranks ?? []} />
                    </td>
                    <td className="px-4 py-3">{p.total_rank_1}</td>
                    <td className="px-4 py-3">{p.total_rank_2}</td>
                    <td className="px-4 py-3">{p.total_rank_3}</td>
                    <td className="px-4 py-3">{p.total_rank_4}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="md:hidden divide-y divide-border-subtle">
            {players.filter((p) => p.total_games > 0).map((p, i) => (
              <Link
                key={p.id}
                href={`/players/${p.id}`}
                className="block p-4 hover:bg-bg-elevated transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 text-center font-bold">
                    {i === 0 ? "🏆" : `#${i + 1}`}
                  </span>
                  <Avatar name={p.name} avatarUrl={p.avatar_url} />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{p.name}</p>
                    <p className="text-xs text-neutral-500">
                      {p.total_games} games • {p.total_wins} wins
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-accent">{p.total_points}</p>
                    <p className="text-xs text-neutral-500">
                      {Number(p.total_score).toFixed(1)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-4 mt-3 pl-11 text-xs text-neutral-400">
                  <span>R1: <b className="text-white">{p.total_rank_1}</b></span>
                  <span>R2: <b className="text-white">{p.total_rank_2}</b></span>
                  <span>R3: <b className="text-white">{p.total_rank_3}</b></span>
                  <span>R4: <b className="text-white">{p.total_rank_4}</b></span>
                </div>
                <div className="flex items-center gap-2 mt-2 pl-11">
                  <span className="text-xs text-neutral-500">Form:</span>
                  <FormDots ranks={p.recent_ranks ?? []} size="sm" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="card p-4 text-xs text-neutral-400">
        <p className="font-semibold text-white mb-1">Sistem Scoring</p>
        <p>
          Rank 1 = 5 poin • Rank 2 = 3 poin • Rank 3 = 2 poin • Rank 4+ = 0 poin.
          <br />
          Kolom <b>Score</b> = akumulasi raw score dari setiap game.
        </p>
        </div>
        <div className="pt-2 border-t border-border-subtle">
            <p className="font-semibold text-white mb-1">Form Indicator</p>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500" /> Win (R1)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> Mid (R2-R3)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Lose (R4)
              </span>
              <span className="text-neutral-500">• Urutan: terlama → terbaru</span>
            </div>
          </div>
    </div>
  );
}