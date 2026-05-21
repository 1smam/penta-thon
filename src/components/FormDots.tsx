import { cn } from "@/lib/utils";

type Props = {
  ranks: number[];  // ordered oldest → newest (max 5)
  size?: "sm" | "md";
};

function rankColor(rank: number): string {
  if (rank === 1) return "bg-green-500";   // win
  if (rank === 4) return "bg-red-500";     // lose
  return "bg-yellow-500";                   // mid (rank 2 atau 3)
}

function rankLabel(rank: number): string {
  if (rank === 1) return "Win (Rank 1)";
  if (rank === 4) return "Lose (Rank 4)";
  return `Mid (Rank ${rank})`;
}

export function FormDots({ ranks, size = "md" }: Props) {
  const sizeClass = size === "sm" ? "w-2 h-2" : "w-2.5 h-2.5";

  if (!ranks || ranks.length === 0) {
    return <span className="text-xs text-neutral-600">—</span>;
  }

  return (
    <div className="flex items-center gap-1">
      {ranks.map((r, i) => (
        <span
          key={i}
          className={cn("rounded-full", sizeClass, rankColor(r))}
          title={rankLabel(r)}
        />
      ))}
    </div>
  );
}