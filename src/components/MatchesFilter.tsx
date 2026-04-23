"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { SlidersHorizontal, X } from "lucide-react";
import type { Player } from "@/types";

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "closest", label: "Paling Ketat" },
];

export function MatchesFilter({
  players,
  currentSort,
  currentPlayer,
  currentWinner,
}: {
  players: Player[];
  currentSort: string;
  currentPlayer?: string;
  currentWinner?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const update = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null || value === "") params.delete(key);
    else params.set(key, value);
    router.push(`/matches?${params.toString()}`);
  };

  const clearAll = () => {
    router.push("/matches");
  };

  const hasFilters = !!currentPlayer || !!currentWinner || currentSort !== "newest";

  return (
    <div className="space-y-3">
      <div className="flex gap-2 items-center">
        <button
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "btn-secondary text-sm",
            hasFilters && "border-accent text-accent"
          )}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filter
          {hasFilters && (
            <span className="ml-1 w-1.5 h-1.5 bg-accent rounded-full" />
          )}
        </button>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>

      {open && (
        <div className="card p-4 space-y-3">
          <div>
            <label className="label">Sort</label>
            <div className="flex flex-wrap gap-1">
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update("sort", opt.value === "newest" ? null : opt.value)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs",
                    currentSort === opt.value
                      ? "bg-accent text-black"
                      : "bg-bg-elevated hover:bg-border text-neutral-300"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Pemain terlibat</label>
            <select
              value={currentPlayer ?? ""}
              onChange={(e) => update("player", e.target.value || null)}
              className="input text-sm"
            >
              <option value="">Semua pemain</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Pemenang</label>
            <select
              value={currentWinner ?? ""}
              onChange={(e) => update("winner", e.target.value || null)}
              className="input text-sm"
            >
              <option value="">Semua pemenang</option>
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
