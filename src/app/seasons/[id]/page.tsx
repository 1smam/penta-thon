import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { formatDate, rankBadge } from "@/lib/utils";
import { ArrowLeft, Trophy, Calendar, Swords, MapPin } from "lucide-react";
import { ShareSeasonRecapButton } from "@/components/ShareSeasonRecapButton";
import type { LeaderboardEntry, Season } from "@/types";

export const dynamic = "force-dynamic";

export default async function SeasonDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  // Get season
  const { data: season } = await supabase
    .from("seasons")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  if (!season) notFound();

  // Leaderboard for this season
  const { data: leaderboardData } = await supabase.rpc(
    "leaderboard_by_season",
    { target_season: season.id }
  );

  const players = ((leaderboardData ?? []) as LeaderboardEntry[])
    .filter((p) => p.total_games > 0)
    .sort((a, b) => {
      if (b.total_points !== a.total_points)
        return b.total_points - a.total_points;
      return Number(b.total_score) - Number(a.total_score);
    });

    // Compute top scorer + most active for recap card
    const topScorer = [...players].sort(
    (a, b) => Number(b.total_score) - Number(a.total_score)
    )[0] ?? null;

    const mostActive = [...players].sort(
    (a, b) => b.total_games - a.total_games
    )[0] ?? null;

    const champion = players[0] ?? null;

  // Matches for this season
  const { data: matchesData } = await supabase
    .from("matches")
    .select(
      "id, played_at, location, match_participants(rank, final_score, players(id, name))"
    )
    .eq("season_id", season.id)
    .order("played_at", { ascending: false });

  const matches = (matchesData ?? []) as any[];

  return (
    <div className="space-y-6">
      <Link
        href="/seasons"
        className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Seasons
      </Link>

      {/* Header */}
      <div className="card p-5 md:p-6">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{season.name}</h1>
            <p className="text-sm text-neutral-400 mt-1 flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {formatDate(season.started_at)}
              {season.ended_at && ` — ${formatDate(season.ended_at)}`}
            </p>
            </div>
            <div className="flex items-center gap-2">
                {champion && matches.length > 0 && (
                <ShareSeasonRecapButton
                    seasonName={season.name}
                    startedAt={season.started_at}
                    endedAt={season.ended_at}
                    totalMatches={matches.length}
                    champion={champion ? { name: champion.name, total_points: champion.total_points } : null}
                    topScorer={topScorer ? { name: topScorer.name, total_score: Number(topScorer.total_score) } : null}
                    mostActive={mostActive ? { name: mostActive.name, total_games: mostActive.total_games } : null}
                />
                )}
          {season.is_active ? (
            <span className="inline-block px-2 py-0.5 text-xs bg-green-900/30 text-green-400 rounded-md border border-green-900/50">
              Active
            </span>
          ) : (
            <span className="inline-block px-2 py-0.5 text-xs bg-neutral-800 text-neutral-400 rounded-md border border-border">
              Archived
            </span>
          )}
        </div>
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-bg-elevated rounded-lg p-3 text-center">
            <p className="text-xs text-neutral-400">Total Matches</p>
            <p className="text-xl font-bold mt-1">{matches.length}</p>
          </div>
          <div className="bg-bg-elevated rounded-lg p-3 text-center">
            <p className="text-xs text-neutral-400">Champion</p>
            <p className="text-lg font-bold mt-1 truncate">
              {players[0] ? `🏆 ${players[0].name}` : "—"}
            </p>
          </div>
          <div className="bg-bg-elevated rounded-lg p-3 text-center">
            <p className="text-xs text-neutral-400">Top Points</p>
            <p className="text-xl font-bold text-accent mt-1">
              {players[0]?.total_points ?? 0}
            </p>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="font-semibold flex items-center gap-2">
            <Trophy className="w-4 h-4 text-accent" />
            Final Standings
          </h2>
        </div>

        {players.length === 0 ? (
          <p className="p-6 text-center text-sm text-neutral-500">
            Belum ada pemain di season ini.
          </p>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-bg-elevated border-b border-border">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-semibold">Rank</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold">Name</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold">Points</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold">Score</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold">Games</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold">R1</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold">R2</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold">R3</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold">R4</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map((p, i) => (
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
                      <td className="px-4 py-3">{p.total_rank_1}</td>
                      <td className="px-4 py-3">{p.total_rank_2}</td>
                      <td className="px-4 py-3">{p.total_rank_3}</td>
                      <td className="px-4 py-3">{p.total_rank_4}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile */}
            <div className="md:hidden divide-y divide-border-subtle">
              {players.map((p, i) => (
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
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Matches list */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="font-semibold flex items-center gap-2">
            <Swords className="w-4 h-4 text-accent" />
            All Matches ({matches.length})
          </h2>
        </div>

        {matches.length === 0 ? (
          <p className="p-6 text-center text-sm text-neutral-500">
            Belum ada match di season ini.
          </p>
        ) : (
          <div className="divide-y divide-border-subtle">
            {matches.map((match: any) => {
              const sorted = [...match.match_participants].sort(
                (a: any, b: any) => a.rank - b.rank
              );
              const winner = sorted[0];

              return (
                <Link
                  key={match.id}
                  href={`/matches/${match.id}`}
                  className="block p-4 hover:bg-bg-elevated transition-colors"
                >
                  <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                    <div>
                      <p className="text-sm text-neutral-400">
                        {formatDate(match.played_at)}
                      </p>
                      {match.location && (
                        <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          {match.location}
                        </p>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-accent">
                      🏆 {winner?.players.name ?? "—"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {sorted.map((mp: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-1 text-xs bg-bg-elevated px-2 py-1 rounded-md"
                      >
                        <span>{rankBadge(mp.rank)}</span>
                        <span className="font-medium">{mp.players.name}</span>
                        <span className="text-neutral-500">
                          {Number(mp.final_score).toFixed(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}