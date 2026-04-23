import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { HeadToHeadForm } from "@/components/HeadToHeadForm";
import { ArrowLeft } from "lucide-react";
import type { Player } from "@/types";

export const dynamic = "force-dynamic";

export default async function HeadToHeadPage({
  searchParams,
}: {
  searchParams: { a?: string; b?: string };
}) {
  const supabase = createClient();

  const { data: players } = await supabase
    .from("players")
    .select("*")
    .order("name");

  let stats = null;
  let playerA: Player | null = null;
  let playerB: Player | null = null;

  if (searchParams.a && searchParams.b && searchParams.a !== searchParams.b) {
    const { data } = await supabase.rpc("head_to_head", {
      player_a: searchParams.a,
      player_b: searchParams.b,
    });
    stats = data?.[0] ?? null;
    playerA = (players ?? []).find((p) => p.id === searchParams.a) ?? null;
    playerB = (players ?? []).find((p) => p.id === searchParams.b) ?? null;
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <Link
        href="/leaderboard"
        className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Leaderboard
      </Link>

      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Head-to-Head</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Bandingkan performa 2 pemain yang pernah main bareng
        </p>
      </div>

      <HeadToHeadForm
        players={(players ?? []) as Player[]}
        selectedA={searchParams.a}
        selectedB={searchParams.b}
      />

      {stats && playerA && playerB && (
        <H2HStats stats={stats} playerA={playerA} playerB={playerB} />
      )}
    </div>
  );
}

function H2HStats({
  stats,
  playerA,
  playerB,
}: {
  stats: any;
  playerA: Player;
  playerB: Player;
}) {
  const shared = Number(stats.shared_matches);

  if (shared === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="font-semibold">
          {playerA.name} dan {playerB.name} belum pernah main bareng.
        </p>
        <p className="text-sm text-neutral-400 mt-2">
          Butuh minimal 1 match bareng untuk melihat perbandingan.
        </p>
      </div>
    );
  }

  const aWins = Number(stats.a_wins_over_b);
  const bWins = Number(stats.b_wins_over_a);
  const ties = Number(stats.ties);
  const aPercent = (aWins / shared) * 100;
  const bPercent = (bWins / shared) * 100;

  return (
    <div className="space-y-4">
      <div className="card p-5">
        <p className="text-xs text-center text-neutral-400 mb-3">
          {shared} match bareng
        </p>

        <div className="grid grid-cols-3 gap-3 items-center text-center mb-4">
          <div>
            <p className="font-semibold truncate">{playerA.name}</p>
            <p className="text-3xl md:text-4xl font-bold text-accent mt-1">
              {aWins}
            </p>
            <p className="text-xs text-neutral-500">wins over</p>
          </div>
          <div className="text-neutral-500 font-bold text-lg">VS</div>
          <div>
            <p className="font-semibold truncate">{playerB.name}</p>
            <p className="text-3xl md:text-4xl font-bold text-accent mt-1">
              {bWins}
            </p>
            <p className="text-xs text-neutral-500">wins over</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex h-2 rounded-full overflow-hidden bg-bg-elevated">
          <div
            className="bg-accent"
            style={{ width: `${aPercent}%` }}
            title={`${playerA.name}: ${aPercent.toFixed(1)}%`}
          />
          <div
            className="bg-neutral-500"
            style={{ width: `${(ties / shared) * 100}%` }}
            title={`Tie: ${ties}`}
          />
          <div
            className="bg-red-500"
            style={{ width: `${bPercent}%` }}
            title={`${playerB.name}: ${bPercent.toFixed(1)}%`}
          />
        </div>
        {ties > 0 && (
          <p className="text-xs text-center text-neutral-500 mt-2">
            {ties} tie
          </p>
        )}
      </div>

      {/* Comparison stats */}
      <div className="card p-5">
        <h3 className="font-semibold mb-3">Stats Detail</h3>
        <div className="space-y-3">
          <ComparisonRow
            label="Rata-rata Rank"
            aValue={Number(stats.a_avg_rank).toFixed(2)}
            bValue={Number(stats.b_avg_rank).toFixed(2)}
            aBetter={Number(stats.a_avg_rank) < Number(stats.b_avg_rank)}
          />
          <ComparisonRow
            label="Rata-rata Score"
            aValue={Number(stats.a_avg_score).toFixed(2)}
            bValue={Number(stats.b_avg_score).toFixed(2)}
            aBetter={Number(stats.a_avg_score) > Number(stats.b_avg_score)}
          />
          <ComparisonRow
            label="Total Points (dari match bareng)"
            aValue={String(stats.a_total_points)}
            bValue={String(stats.b_total_points)}
            aBetter={Number(stats.a_total_points) > Number(stats.b_total_points)}
          />
        </div>
      </div>
    </div>
  );
}

function ComparisonRow({
  label,
  aValue,
  bValue,
  aBetter,
}: {
  label: string;
  aValue: string;
  bValue: string;
  aBetter: boolean;
}) {
  return (
    <div className="grid grid-cols-3 items-center gap-3 text-sm">
      <div className={`text-right ${aBetter ? "font-bold text-accent" : "text-neutral-300"}`}>
        {aValue}
      </div>
      <div className="text-center text-xs text-neutral-500">{label}</div>
      <div className={`${!aBetter ? "font-bold text-accent" : "text-neutral-300"}`}>
        {bValue}
      </div>
    </div>
  );
}
