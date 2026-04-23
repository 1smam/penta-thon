import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/Avatar";
import { PerformanceChart } from "@/components/PerformanceChart";
import { formatDate, rankBadge } from "@/lib/utils";
import { ArrowLeft, Trophy, Target, TrendingUp, Hash } from "lucide-react";
import { DeletePlayerButton } from "@/components/DeletePlayerButton";

export const dynamic = "force-dynamic";

export default async function PlayerProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const { data: player } = await supabase
    .from("players")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  if (!player) notFound();

  const { data: leaderboardEntry } = await supabase
    .from("leaderboard")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  const { data: participations } = await supabase
    .from("match_participants")
    .select(
      "rank, final_score, points, matches(id, played_at, location)"
    )
    .eq("player_id", params.id)
    .order("matches(played_at)", { ascending: false });

  // Performance timeline for chart (may fail if migration not run)
  const { data: timeline } = await supabase.rpc("player_performance_timeline", {
    target_player: params.id,
  });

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

  const stats = leaderboardEntry as any;
  const avgScore =
    stats && stats.total_games > 0
      ? Number(stats.total_score) / stats.total_games
      : 0;

  return (
    <div className="space-y-6">
      <Link
        href="/players"
        className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Players
      </Link>

      {/* Header */}
      <div className="card p-5 md:p-6">
        <div className="flex items-center gap-4">
          <Avatar name={player.name} avatarUrl={player.avatar_url} size="lg" />
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold truncate">{player.name}</h1>
            {player.nickname && (
              <p className="text-sm text-neutral-400">@{player.nickname}</p>
            )}
            <p className="text-xs text-neutral-500 mt-1">
              Joined {formatDate(player.created_at)}
            </p>
          </div>
          {isAdmin && <DeletePlayerButton playerId={player.id} playerName={player.name} />}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          icon={<Hash className="w-4 h-4" />}
          label="Total Points"
          value={stats?.total_points?.toString() ?? "0"}
          accent
        />
        <StatCard
          icon={<Target className="w-4 h-4" />}
          label="Total Score"
          value={Number(stats?.total_score ?? 0).toFixed(1)}
        />
        <StatCard
          icon={<Trophy className="w-4 h-4" />}
          label="Wins (Rank 1)"
          value={stats?.total_wins?.toString() ?? "0"}
        />
        <StatCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="Win Rate"
          value={`${Number(stats?.win_rate ?? 0).toFixed(1)}%`}
        />
      </div>

      {/* Secondary stats */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold text-neutral-400 mb-3">
          Rank Distribution
        </h2>
        <div className="grid grid-cols-5 gap-3 text-center">
          <div>
            <p className="text-xs text-neutral-500">Games</p>
            <p className="text-xl font-bold">{stats?.total_games ?? 0}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Rank 1</p>
            <p className="text-xl font-bold text-yellow-500">
              {stats?.total_rank_1 ?? 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Rank 2</p>
            <p className="text-xl font-bold text-slate-300">
              {stats?.total_rank_2 ?? 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Rank 3</p>
            <p className="text-xl font-bold text-amber-700">
              {stats?.total_rank_3 ?? 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500">Rank 4</p>
            <p className="text-xl font-bold text-neutral-500">
              {stats?.total_rank_4 ?? 0}
            </p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-border-subtle text-xs text-neutral-400">
          Rata-rata score per game: <b className="text-white">{avgScore.toFixed(2)}</b>
        </div>
      </div>

      {/* Performance Chart */}
      {timeline && (
        <PerformanceChart data={timeline as any} />
      )}

      {/* Match history */}
      <div className="card p-5">
        <h2 className="text-lg font-semibold mb-4">Match History</h2>
        {!participations || participations.length === 0 ? (
          <p className="text-sm text-neutral-500 text-center py-6">
            Belum pernah ikut match.
          </p>
        ) : (
          <div className="space-y-1">
            {participations.map((p: any, i: number) => (
              <Link
                key={i}
                href={`/matches/${p.matches.id}`}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-bg-elevated transition-colors"
              >
                <span className="w-10 text-center font-bold">
                  {rankBadge(p.rank)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    {formatDate(p.matches.played_at)}
                    {p.matches.location && (
                      <span className="text-neutral-500"> • {p.matches.location}</span>
                    )}
                  </p>
                  <p className="text-xs text-neutral-500">
                    Score: {Number(p.final_score).toFixed(1)} • Points: +{p.points}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="card p-4">
      <div className="flex items-center gap-1.5 text-neutral-400 mb-1.5">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className={`text-xl md:text-2xl font-bold ${accent ? "text-accent" : ""}`}>
        {value}
      </p>
    </div>
  );
}
