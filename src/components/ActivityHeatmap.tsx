"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

type HeatmapData = {
  day_of_week: number; // 0=Sun, 1=Mon, ..., 6=Sat
  hour_of_day: number;
  match_count: number;
};

const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const DAY_FULL = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

// Hours to display: morning (6) to night (23)
const HOURS_START = 6;
const HOURS_END = 23;
const HOURS = Array.from(
  { length: HOURS_END - HOURS_START + 1 },
  (_, i) => HOURS_START + i
);

export function ActivityHeatmap({ data }: { data: HeatmapData[] }) {
  const [hovered, setHovered] = useState<{
    day: number;
    hour: number;
    count: number;
  } | null>(null);

  // Build a lookup map
  const map = new Map<string, number>();
  let maxCount = 0;
  for (const d of data) {
    const key = `${d.day_of_week}-${d.hour_of_day}`;
    map.set(key, d.match_count);
    if (d.match_count > maxCount) maxCount = d.match_count;
  }

  const totalMatches = data.reduce((sum, d) => sum + d.match_count, 0);

  if (totalMatches === 0) {
    return (
      <div className="glass-card p-5 md:p-6">
        <h2 className="text-lg font-semibold flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-blue-400" />
          When Do We Play?
        </h2>
        <p className="text-sm text-neutral-500 text-center py-6">
          Belum ada match yang tercatat di season ini.
        </p>
      </div>
    );
  }

  const intensity = (count: number) => {
    if (count === 0) return 0;
    if (maxCount === 0) return 0;
    return Math.min(1, count / maxCount);
  };

  const cellColor = (count: number) => {
    if (count === 0) return "rgba(255,255,255,0.025)";
    const i = intensity(count);
    // Gradient from dim orange/yellow to bright accent
    const opacity = 0.15 + i * 0.7;
    return `rgba(245,158,11,${opacity})`;
  };

  return (
    <div className="glass-card p-5 md:p-6 relative">
      <div className="mb-4 relative z-10">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-400" />
          When Do We Play?
        </h2>
        <p className="text-xs text-neutral-500 mt-0.5">
          Aktivitas match per hari × jam (WIB)
        </p>
      </div>

      <div className="overflow-x-auto relative z-10">
        <div className="min-w-[500px]">
          {/* Hour labels (top) */}
          <div className="flex gap-0.5 mb-1 pl-9">
            {HOURS.map((h) => (
              <div
                key={h}
                className="flex-1 text-center text-[9px] text-neutral-500"
              >
                {h % 3 === 0 ? `${h}` : ""}
              </div>
            ))}
          </div>

          {/* Day rows */}
          {DAYS.map((day, dayIdx) => (
            <div key={day} className="flex items-center gap-0.5 mb-0.5">
              <div className="w-8 text-[10px] text-neutral-500 text-right pr-1">
                {day}
              </div>
              {HOURS.map((hour) => {
                const count = map.get(`${dayIdx}-${hour}`) ?? 0;
                const isHovered =
                  hovered?.day === dayIdx && hovered?.hour === hour;
                return (
                  <div
                    key={hour}
                    onMouseEnter={() =>
                      setHovered({ day: dayIdx, hour, count })
                    }
                    onMouseLeave={() => setHovered(null)}
                    className={cn(
                      "flex-1 aspect-square rounded-sm transition-all cursor-pointer",
                      isHovered && "ring-1 ring-accent scale-110"
                    )}
                    style={{
                      background: cellColor(count),
                      minWidth: "16px",
                    }}
                    title={`${DAY_FULL[dayIdx]} jam ${hour}:00 — ${count} match`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Hovered info */}
      <div className="mt-3 flex items-center justify-between text-xs text-neutral-400 relative z-10">
        <div>
          {hovered ? (
            <span>
              <b className="text-white">
                {DAY_FULL[hovered.day]} {hovered.hour}:00
              </b>{" "}
              — {hovered.count} match
            </span>
          ) : (
            <span>Hover cell untuk detail</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-neutral-500">Less</span>
          {[0.15, 0.3, 0.5, 0.7, 0.85].map((op) => (
            <span
              key={op}
              className="w-2.5 h-2.5 rounded-sm"
              style={{ background: `rgba(245,158,11,${op})` }}
            />
          ))}
          <span className="text-[10px] text-neutral-500">More</span>
        </div>
      </div>
    </div>
  );
}