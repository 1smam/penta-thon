import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { FormDots } from "@/components/FormDots";
import { Flame } from "lucide-react";

type FormLeader = {
  player_id: string;
  player_name: string;
  recent_ranks: number[];
  form_score: number;
  games_counted: number;
};

export function FormLeadersWidget({ leaders }: { leaders: FormLeader[] }) {
  if (!leaders || leaders.length === 0) {
    return (
      <div className="glass-card p-5 md:p-6">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <Flame className="w-4 h-4 text-orange-500" />
          Hottest Players
        </h2>
        <p className="text-sm text-neutral-500 text-center py-6">
          Butuh minimal 3 match per pemain untuk muncul di sini.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-5 md:p-6 relative">
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            Hottest Players
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">
            Pemain dengan performa terbaik 5 match terakhir
          </p>
        </div>
      </div>

      <div className="space-y-2 relative z-10">
        {leaders.map((leader, idx) => (
          <Link
            key={leader.player_id}
            href={`/players/${leader.player_id}`}
            className="flex items-center gap-3 p-3 rounded-lg transition-all"
            style={{
              background:
                idx === 0
                  ? "linear-gradient(90deg, rgba(249,115,22,0.15), rgba(249,115,22,0.02))"
                  : "rgba(255,255,255,0.025)",
              border:
                idx === 0
                  ? "1px solid rgba(249,115,22,0.3)"
                  : "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <span
              className={`w-7 text-center font-bold ${
                idx === 0 ? "text-orange-400 text-lg" : "text-neutral-500"
              }`}
            >
              {idx === 0 ? "🔥" : `#${idx + 1}`}
            </span>
            <Avatar name={leader.player_name} />
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{leader.player_name}</p>
              <div className="flex items-center gap-2 mt-1">
                <FormDots ranks={leader.recent_ranks ?? []} size="sm" />
                <span className="text-xs text-neutral-500">
                  ({leader.games_counted} games)
                </span>
              </div>
            </div>
            <div className="text-right">
              <p
                className={`font-bold ${
                  idx === 0 ? "text-orange-400" : "text-accent"
                }`}
              >
                {leader.form_score}
              </p>
              <p className="text-[10px] text-neutral-500">form pts</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}