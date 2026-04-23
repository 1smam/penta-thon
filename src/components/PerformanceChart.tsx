"use client";

import { useState } from "react";
import { cn, formatDate } from "@/lib/utils";

type DataPoint = {
  played_at: string;
  cumulative_points: number;
  running_win_rate: number;
  cumulative_wins: number;
  cumulative_games: number;
  rank: number;
};

type Metric = "points" | "winrate";

export function PerformanceChart({ data }: { data: DataPoint[] }) {
  const [metric, setMetric] = useState<Metric>("points");

  if (!data || data.length === 0) {
    return (
      <div className="card p-5">
        <h2 className="font-semibold mb-2">Performance Over Time</h2>
        <p className="text-sm text-neutral-500 text-center py-8">
          Perlu minimal 1 match untuk melihat grafik.
        </p>
      </div>
    );
  }

  const values = data.map((d) =>
    metric === "points" ? Number(d.cumulative_points) : Number(d.running_win_rate)
  );

  const width = 600;
  const height = 220;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxVal = Math.max(...values, metric === "winrate" ? 100 : 1);
  const minVal = 0;

  const xStep = data.length > 1 ? chartW / (data.length - 1) : 0;

  const points = data.map((d, i) => {
    const val = metric === "points" ? Number(d.cumulative_points) : Number(d.running_win_rate);
    const x = padding.left + i * xStep;
    const y =
      padding.top + chartH - ((val - minVal) / (maxVal - minVal || 1)) * chartH;
    return { x, y, val, raw: d };
  });

  // SVG path
  const linePath = points
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(" ");

  // Area fill
  const areaPath =
    `${linePath} L ${points[points.length - 1].x} ${padding.top + chartH} ` +
    `L ${points[0].x} ${padding.top + chartH} Z`;

  // Y-axis ticks
  const yTicks = 4;
  const ticks = Array.from({ length: yTicks + 1 }, (_, i) => {
    const val = (maxVal / yTicks) * i;
    const y = padding.top + chartH - (i / yTicks) * chartH;
    return { val, y };
  });

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="font-semibold">Performance Over Time</h2>
        <div className="flex gap-1 p-0.5 bg-bg-elevated rounded-lg">
          <button
            onClick={() => setMetric("points")}
            className={cn(
              "px-3 py-1 rounded-md text-xs",
              metric === "points"
                ? "bg-accent text-black"
                : "text-neutral-400 hover:text-white"
            )}
          >
            Cumulative Points
          </button>
          <button
            onClick={() => setMetric("winrate")}
            className={cn(
              "px-3 py-1 rounded-md text-xs",
              metric === "winrate"
                ? "bg-accent text-black"
                : "text-neutral-400 hover:text-white"
            )}
          >
            Win Rate %
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[500px]"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal grid + Y labels */}
          {ticks.map((t, i) => (
            <g key={i}>
              <line
                x1={padding.left}
                y1={t.y}
                x2={width - padding.right}
                y2={t.y}
                stroke="#27272a"
                strokeDasharray="2 3"
              />
              <text
                x={padding.left - 8}
                y={t.y + 3}
                fontSize="10"
                fill="#71717a"
                textAnchor="end"
              >
                {metric === "winrate" ? `${t.val.toFixed(0)}%` : t.val.toFixed(0)}
              </text>
            </g>
          ))}

          {/* Area */}
          <path d={areaPath} fill="url(#areaGradient)" />

          {/* Line */}
          <path d={linePath} fill="none" stroke="#f59e0b" strokeWidth="2" />

          {/* Points */}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="3" fill="#f59e0b" />
              <circle
                cx={p.x}
                cy={p.y}
                r="8"
                fill="transparent"
                className="hover:fill-accent/20 cursor-pointer"
              >
                <title>
                  {formatDate(p.raw.played_at)} — Rank #{p.raw.rank} —{" "}
                  {metric === "points"
                    ? `${p.val} pts total`
                    : `${p.val.toFixed(1)}% WR (${p.raw.cumulative_wins}/${p.raw.cumulative_games})`}
                </title>
              </circle>
            </g>
          ))}

          {/* X-axis: first & last date */}
          <text
            x={padding.left}
            y={height - 8}
            fontSize="10"
            fill="#71717a"
            textAnchor="start"
          >
            {formatDate(data[0].played_at)}
          </text>
          {data.length > 1 && (
            <text
              x={width - padding.right}
              y={height - 8}
              fontSize="10"
              fill="#71717a"
              textAnchor="end"
            >
              {formatDate(data[data.length - 1].played_at)}
            </text>
          )}
        </svg>
      </div>

      <p className="text-xs text-neutral-500 text-center mt-2">
        Hover point untuk detail • {data.length} match
      </p>
    </div>
  );
}
