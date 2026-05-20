"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { Season } from "@/types";

export function SeasonSelector({
  seasons,
  currentSeasonId,
}: {
  seasons: Season[];
  currentSeasonId: string | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const current = seasons.find((s) => s.id === currentSeasonId);

  const handleChange = (id: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("season", id);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="relative inline-block">
      <select
        value={currentSeasonId ?? ""}
        onChange={(e) => handleChange(e.target.value)}
        className="appearance-none bg-bg-elevated border border-border rounded-lg pl-3 pr-9 py-2 text-sm font-medium hover:border-neutral-600 cursor-pointer"
      >
        {seasons.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
            {s.is_active ? " (active)" : ""}
          </option>
        ))}
      </select>
      <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none" />
    </div>
  );
}