import { ArrowUp, ArrowDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  icon: React.ReactNode;
  label: string;
  value: string;
  current?: number;
  previous?: number;
  unit?: string;
};

export function TrendStatCard({
  icon,
  label,
  value,
  current,
  previous,
  unit,
}: Props) {
  // Determine trend
  let trend: "up" | "down" | "flat" | null = null;
  let diff = 0;
  let percentChange: number | null = null;

  if (current !== undefined && previous !== undefined) {
    diff = current - previous;
    if (diff > 0) trend = "up";
    else if (diff < 0) trend = "down";
    else trend = "flat";

    if (previous > 0) {
      percentChange = (diff / previous) * 100;
    }
  }

  return (
    <div className="glass-card p-4 relative">
      <div className="flex items-center gap-2 text-neutral-400 mb-2 relative z-10">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <div className="flex items-end justify-between gap-2 relative z-10">
        <p className="text-xl md:text-2xl font-bold truncate">{value}</p>
        {trend && (
          <div
            className={cn(
              "flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md flex-shrink-0",
              trend === "up" && "text-green-400 bg-green-900/20",
              trend === "down" && "text-red-400 bg-red-900/20",
              trend === "flat" && "text-neutral-500 bg-neutral-800/40"
            )}
          >
            {trend === "up" && <ArrowUp className="w-3 h-3" />}
            {trend === "down" && <ArrowDown className="w-3 h-3" />}
            {trend === "flat" && <Minus className="w-3 h-3" />}
            <span>
              {trend === "flat"
                ? "—"
                : `${diff > 0 ? "+" : ""}${diff}${unit ?? ""}`}
            </span>
          </div>
        )}
      </div>
      {trend && previous !== undefined && (
        <p className="text-[10px] text-neutral-500 mt-1 relative z-10">
          {trend === "flat"
            ? `Sama dengan minggu lalu`
            : `${previous}${unit ?? ""} minggu lalu`}
        </p>
      )}
    </div>
  );
}