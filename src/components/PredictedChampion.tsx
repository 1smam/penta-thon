import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { Crown, TrendingUp } from "lucide-react";

type Prediction = {
  player_id: string;
  player_name: string;
  current_points: number;
  current_games: number;
  recent_form_points: number;
  strength_score: number;
  probability: number;
};

export function PredictedChampion({
  predictions,
  seasonName,
}: {
  predictions: Prediction[];
  seasonName: string;
}) {
  if (!predictions || predictions.length === 0) {
    return null;
  }

  // Avoid showing if only 1 player has data
  if (predictions.length < 2) return null;

  return (
    <div className="glass-card p-5 md:p-6 relative">
      <div className="mb-4 relative z-10">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-purple-400" />
          Predicted Champion
        </h2>
        <p className="text-xs text-neutral-500 mt-0.5">
          Berdasar current points (60%) + recent form (40%)
        </p>
      </div>

      <div className="space-y-3 relative z-10">
        {predictions.map((p, idx) => {
          const percent = Math.round(Number(p.probability) * 100);
          const isLeader = idx === 0;

          return (
            <Link
              key={p.player_id}
              href={`/players/${p.player_id}`}
              className="block group"
            >
              <div className="flex items-center gap-3 mb-1.5">
                <span
                  className={`w-6 text-center font-bold flex-shrink-0 ${
                    isLeader ? "text-purple-400" : "text-neutral-500"
                  }`}
                >
                  {isLeader ? <Crown className="w-4 h-4 mx-auto" /> : `#${idx + 1}`}
                </span>
                <Avatar name={p.player_name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-sm font-medium truncate ${
                      isLeader ? "text-white" : "text-neutral-300"
                    } group-hover:text-accent transition-colors`}
                  >
                    {p.player_name}
                  </p>
                </div>
                <span
                  className={`font-bold text-base flex-shrink-0 ${
                    isLeader ? "text-purple-300" : "text-neutral-400"
                  }`}
                >
                  {percent}%
                </span>
              </div>

              {/* Confidence bar */}
              <div
                className="ml-9 h-1.5 rounded-full overflow-hidden"
                style={{ background: "rgba(255,255,255,0.05)" }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${percent}%`,
                    background: isLeader
                      ? "linear-gradient(90deg, rgb(168,85,247), rgb(192,132,252))"
                      : "linear-gradient(90deg, rgba(168,85,247,0.5), rgba(168,85,247,0.3))",
                    boxShadow: isLeader
                      ? "0 0 10px rgba(168,85,247,0.4)"
                      : "none",
                  }}
                />
              </div>

              <div className="ml-9 mt-1 flex items-center gap-3 text-[10px] text-neutral-500">
                <span>{p.current_points} pts current</span>
                <span>·</span>
                <span>+{p.recent_form_points} last 5</span>
                <span>·</span>
                <span>{p.current_games} games</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}