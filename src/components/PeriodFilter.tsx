"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const PERIODS = [
  { value: "all", label: "All Time" },
  { value: "month", label: "Bulan Ini" },
  { value: "30d", label: "30 Hari" },
  { value: "7d", label: "7 Hari" },
];

export function PeriodFilter({ current }: { current: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const setPeriod = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") params.delete("period");
    else params.set("period", value);
    router.push(`/leaderboard?${params.toString()}`);
  };

  return (
    <div className="flex gap-1 p-1 bg-bg-subtle border border-border rounded-lg w-fit mx-auto">
      {PERIODS.map((p) => (
        <button
          key={p.value}
          onClick={() => setPeriod(p.value)}
          className={cn(
            "px-3 py-1.5 text-xs sm:text-sm rounded-md transition-colors font-medium",
            current === p.value
              ? "bg-accent text-black"
              : "text-neutral-400 hover:text-white"
          )}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}
