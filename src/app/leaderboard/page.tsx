import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { PeriodFilter } from "@/components/PeriodFilter";
import { Trophy, Users } from "lucide-react";
import type { LeaderboardEntry } from "@/types";

export const dynamic = "force-dynamic";

function getDateRange(period: string): { from: string | null; to: string | null } {
  const now = new Date();
  if (period === "month") {
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    return { from: first.toISOString(), to: null };
  }
  if (period === "30d") {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return { from: d.toISOString(), to: null };
  }
  if (period === "7d") {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return { from: d.toISOString(), to: null };
  }
  return { from: null, to: null };
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const supabase = createClient();
  const period = searchParams.period ?? "all";
  const { from, to } = getDateRange(period);

  const { data, error } = await supabase.rpc("leaderboard_by_period", {
    from_date: from,
    to_date: to,
  });

  // Fallback to view if RPC not yet migrated
  let players: LeaderboardEntry[] = [];
  if (error) {
    const { data: fallback } = await supabase
      .from("leaderboard")
      .select("*")
      .order("total_points", { ascending: false })
      .order("total_score", { ascending: false });
    players = (fallback ?? []) as LeaderboardEntry[];
  } else {
    players = (data ?? []) as LeaderboardEntry[];
    players.sort((a, b) => {
      if (b.total_points !== a.total_points) return b.total_points - a.total_points;
      return Number(b.total_score) - Number(a.total_score);
    });
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold">Pentagon</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Klasemen lengkap semua pemain
        </p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
        <PeriodFilter current={period} />
        <Link
          href="/leaderboard/head-to-head"
          className="btn-secondary text-sm"
        >
          <Users className="w-4 h-4" />
          Head-to-Head
        </Link>
      </div>

      {players.length === 0 ? (
        <EmptyState
          icon={<Trophy className="w-12 h-12" />}
          title="Belum ada data"
          description={
            period === "all"
              ? "Tambahkan pemain dan match pertamamu untuk mulai melihat leaderboard."
              : "Belum ada match di periode ini."
          }
          action={
            period === "all" ? (
              <Link href="/players" className="btn-primary">
                Tambah Pemain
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
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank 1</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank 2</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank 3</th>
                  <th className="text-left px-4 py-3 text-sm font-semibold">Rank 4</th>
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
                        {i === 0 && p.total_games > 0 && " 🏆"}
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

          {/* Mobile card list */}
          <div className="md:hidden divide-y divide-border-subtle">
            {players.map((p, i) => (
              <Link
                key={p.id}
                href={`/players/${p.id}`}
                className="block p-4 hover:bg-bg-elevated transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-8 text-center font-bold">
                    {i === 0 && p.total_games > 0 ? "🏆" : `#${i + 1}`}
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
    </div>
  );
}
