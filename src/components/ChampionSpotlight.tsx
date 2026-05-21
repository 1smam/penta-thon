import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { Crown, Flame, Trophy, Target } from "lucide-react";
import type { LeaderboardEntry } from "@/types";

type Props = {
  champion: LeaderboardEntry;
  seasonName: string;
  formRanks?: number[];
};

export function ChampionSpotlight({ champion, seasonName, formRanks }: Props) {
  const winRate = Number(champion.win_rate);

  return (
    <Link
      href={`/players/${champion.id}`}
      className="block relative overflow-hidden rounded-2xl group"
      style={{
        background:
          "linear-gradient(135deg, rgba(245,158,11,0.18) 0%, rgba(245,158,11,0.05) 40%, rgba(0,0,0,0) 100%)",
        border: "1px solid rgba(245,158,11,0.3)",
        boxShadow:
          "0 0 40px -10px rgba(245,158,11,0.4), 0 1px 0 0 rgba(255,255,255,0.05) inset",
      }}
    >
      {/* Decorative gradient orbs */}
      <div
        className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-40 group-hover:opacity-60 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(circle, rgba(245,158,11,0.4), transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(251,191,36,0.5), transparent 70%)",
        }}
      />

      <div className="relative z-10 p-5 md:p-6">
        {/* Top badge */}
        <div className="flex items-center gap-2 mb-3">
          <Crown className="w-4 h-4 text-accent" />
          <span className="text-xs uppercase tracking-wider text-accent font-semibold">
            Current Champion · {seasonName}
          </span>
        </div>

        {/* Main row: avatar + name + stats */}
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <div
              className="absolute inset-0 rounded-full blur-xl opacity-50"
              style={{ background: "rgba(245,158,11,0.4)" }}
            />
            <div className="relative">
              <Avatar
                name={champion.name}
                avatarUrl={champion.avatar_url}
                size="lg"
              />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-2xl md:text-3xl font-bold truncate">
              {champion.name}
            </h2>
            {champion.nickname && (
              <p className="text-xs text-neutral-400 truncate">
                @{champion.nickname}
              </p>
            )}
            <p className="mt-1.5 flex items-center gap-1.5 text-accent text-3xl md:text-4xl font-extrabold">
              {champion.total_points}
              <span className="text-sm font-medium text-neutral-400">pts</span>
            </p>
          </div>
        </div>

        {/* Bottom stats grid */}
        <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-accent/20">
          <StatPill
            icon={<Trophy className="w-3.5 h-3.5" />}
            label="Wins"
            value={champion.total_wins.toString()}
          />
          <StatPill
            icon={<Target className="w-3.5 h-3.5" />}
            label="Win Rate"
            value={`${winRate.toFixed(0)}%`}
          />
          <StatPill
            icon={<Flame className="w-3.5 h-3.5" />}
            label="Games"
            value={champion.total_games.toString()}
          />
        </div>

        {/* Form indicator if available */}
        {formRanks && formRanks.length > 0 && (
          <div className="mt-4 flex items-center gap-2">
            <span className="text-xs text-neutral-500">Recent form:</span>
            <div className="flex gap-1">
              {formRanks.map((r, i) => {
                const color =
                  r === 1
                    ? "bg-green-500"
                    : r === 4
                    ? "bg-red-500"
                    : "bg-yellow-500";
                return (
                  <span
                    key={i}
                    className={`w-2.5 h-2.5 rounded-full ${color}`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}

function StatPill({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-1 text-neutral-400 mb-1">
        {icon}
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-lg font-bold">{value}</p>
    </div>
  );
}