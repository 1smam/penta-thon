import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import type { LeaderboardEntry } from "@/types";

type Props = {
  players: LeaderboardEntry[];
};

const rankStyles = [
  {
    // Rank 1
    bg: "linear-gradient(90deg, rgba(245,158,11,0.18), rgba(245,158,11,0.02))",
    border: "rgba(245,158,11,0.4)",
    glow: "0 0 20px -5px rgba(245,158,11,0.4)",
    badge: "🏆",
    badgeColor: "text-yellow-400",
  },
  {
    // Rank 2 - Silver
    bg: "linear-gradient(90deg, rgba(203,213,225,0.12), rgba(203,213,225,0.01))",
    border: "rgba(203,213,225,0.3)",
    glow: "0 0 15px -5px rgba(203,213,225,0.25)",
    badge: "🥈",
    badgeColor: "text-slate-300",
  },
  {
    // Rank 3 - Bronze
    bg: "linear-gradient(90deg, rgba(180,83,9,0.15), rgba(180,83,9,0.02))",
    border: "rgba(180,83,9,0.3)",
    glow: "0 0 15px -5px rgba(180,83,9,0.25)",
    badge: "🥉",
    badgeColor: "text-amber-600",
  },
];

export function Top5GradientList({ players }: Props) {
  if (players.length === 0) {
    return (
      <p className="text-sm text-neutral-500 py-6 text-center">
        Belum ada match yang tercatat.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {players.map((player, idx) => {
        const style = rankStyles[idx];
        const isPodium = idx < 3;

        return (
          <Link
            key={player.id}
            href={`/players/${player.id}`}
            className="block rounded-xl p-3 transition-all hover:scale-[1.01] hover:brightness-110"
            style={
              isPodium
                ? {
                    background: style.bg,
                    border: `1px solid ${style.border}`,
                    boxShadow: style.glow,
                  }
                : {
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }
            }
          >
            <div className="flex items-center gap-3">
              <span
                className={`w-8 text-center font-bold text-lg ${
                  isPodium ? style.badgeColor : "text-neutral-500"
                }`}
              >
                {isPodium ? style.badge : `#${idx + 1}`}
              </span>
              <Avatar name={player.name} avatarUrl={player.avatar_url} />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{player.name}</p>
                <p className="text-xs text-neutral-500">
                  {player.total_games} games • {player.total_wins} wins
                </p>
              </div>
              <div className="text-right">
                <p
                  className={`font-bold ${
                    idx === 0 ? "text-accent text-lg" : "text-accent"
                  }`}
                >
                  {player.total_points} pts
                </p>
                <p className="text-xs text-neutral-500">
                  score: {Number(player.total_score).toFixed(1)}
                </p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}