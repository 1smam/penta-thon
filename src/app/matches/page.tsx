import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/EmptyState";
import { MatchesFilter } from "@/components/MatchesFilter";
import { Swords, Plus, MapPin } from "lucide-react";
import { formatDate, rankBadge } from "@/lib/utils";
import type { Player } from "@/types";

export const dynamic = "force-dynamic";

export default async function MatchesPage({
  searchParams,
}: {
  searchParams: { sort?: string; player?: string; winner?: string };
}) {
  const supabase = createClient();
  const sort = searchParams.sort ?? "newest";

  // Get all players for filter UI
  const { data: players } = await supabase
    .from("players")
    .select("*")
    .order("name");

  // Base query
  let matchIdsFilter: string[] | null = null;

  // Filter: specific player participated
  if (searchParams.player) {
    const { data } = await supabase
      .from("match_participants")
      .select("match_id")
      .eq("player_id", searchParams.player);
    matchIdsFilter = (data ?? []).map((r) => r.match_id);
  }

  // Filter: specific winner (rank=1)
  if (searchParams.winner) {
    const { data } = await supabase
      .from("match_participants")
      .select("match_id")
      .eq("player_id", searchParams.winner)
      .eq("rank", 1);
    const winnerMatchIds = (data ?? []).map((r) => r.match_id);
    matchIdsFilter =
      matchIdsFilter === null
        ? winnerMatchIds
        : matchIdsFilter.filter((id) => winnerMatchIds.includes(id));
  }

  let query = supabase
    .from("matches")
    .select(
      "id, played_at, location, notes, match_participants(rank, final_score, players(id, name))"
    );

  if (matchIdsFilter !== null) {
    if (matchIdsFilter.length === 0) {
      // No matches satisfy filter → early empty state
      query = query.eq("id", "00000000-0000-0000-0000-000000000000");
    } else {
      query = query.in("id", matchIdsFilter);
    }
  }

  query = query.order("played_at", { ascending: sort === "oldest" });

  const { data: matchesRaw } = await query;
  let matches = (matchesRaw ?? []) as any[];

  // Client-side sort for "closest" (ketat)
  if (sort === "closest") {
    matches = matches
      .map((m) => {
        const sorted = [...m.match_participants].sort(
          (a: any, b: any) => a.rank - b.rank
        );
        const top = sorted[0]?.final_score ?? 0;
        const second = sorted[1]?.final_score ?? 0;
        return { ...m, _diff: Math.abs(top - second) };
      })
      .sort((a, b) => a._diff - b._diff);
  }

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Matches</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Riwayat semua match
          </p>
        </div>
        {isAdmin && (
          <Link href="/matches/new" className="btn-primary text-sm">
            <Plus className="w-4 h-4" />
            New Match
          </Link>
        )}
      </div>

      <MatchesFilter
        players={(players ?? []) as Player[]}
        currentSort={sort}
        currentPlayer={searchParams.player}
        currentWinner={searchParams.winner}
      />

      {matches.length === 0 ? (
        <EmptyState
          icon={<Swords className="w-12 h-12" />}
          title={
            searchParams.player || searchParams.winner
              ? "Gak ada match yang cocok"
              : "Belum ada match"
          }
          description={
            searchParams.player || searchParams.winner
              ? "Coba ubah filter-nya."
              : "Catat match pertamamu untuk mulai mengisi leaderboard."
          }
          action={
            isAdmin && !searchParams.player && !searchParams.winner ? (
              <Link href="/matches/new" className="btn-primary">
                <Plus className="w-4 h-4" />
                Buat Match
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="space-y-3">
          {matches.map((match: any) => {
            const sorted = [...match.match_participants].sort(
              (a: any, b: any) => a.rank - b.rank
            );
            const winner = sorted[0];
            const top = sorted[0]?.final_score ?? 0;
            const second = sorted[1]?.final_score ?? 0;
            const diff = Math.abs(top - second);

            return (
              <Link
                key={match.id}
                href={`/matches/${match.id}`}
                className="card p-4 md:p-5 hover:border-accent/40 transition-colors block"
              >
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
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
                  <div className="text-right">
                    <p className="text-xs text-neutral-500">Winner</p>
                    <p className="font-semibold text-accent">
                      🏆 {winner?.players.name ?? "—"}
                    </p>
                    {sort === "closest" && (
                      <p className="text-[10px] text-neutral-500 mt-0.5">
                        Gap: {diff.toFixed(1)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {sorted.map((mp: any, i: number) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 text-xs bg-bg-elevated px-2 py-1 rounded-md"
                    >
                      <span>{rankBadge(mp.rank)}</span>
                      <span className="font-medium">{mp.players.name}</span>
                      <span className="text-neutral-500">
                        {Number(mp.final_score).toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>

                {match.notes && (
                  <p className="text-xs text-neutral-500 mt-3 italic">
                    &quot;{match.notes}&quot;
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
