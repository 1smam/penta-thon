"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/Avatar";
import { SeasonSelector } from "@/components/SeasonSelector";
import { EmptyState } from "@/components/EmptyState";
import { formatDate, cn } from "@/lib/utils";
import { Trophy, Flame, AlertTriangle, Star, Award, ChevronDown, ChevronUp } from "lucide-react";
import type {
  Season,
  HighScoreEntry,
  StreakEntry,
  CenturyEntry,
  VeteranEntry,
} from "@/types";

type Props = {
  scope: string;
  seasons: Season[];
  selectedSeasonId: string | null;
  data: {
    highScore: HighScoreEntry[];
    negativeSquad: HighScoreEntry[];
    winStreaks: StreakEntry[];
    bottomStreaks: StreakEntry[];
    centuryClub: CenturyEntry[];
    veterans: VeteranEntry[];
  };
};

export function AchievementContent({
  scope,
  seasons,
  selectedSeasonId,
  data,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const setScope = (newScope: "season" | "alltime") => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("scope", newScope);
    if (newScope === "alltime") params.delete("season");
    router.push(`/achievements?${params.toString()}`);
  };

  // Group "per-match" achievements by player
  const groupByPlayer = (entries: HighScoreEntry[]) => {
    const map = new Map<string, { name: string; entries: HighScoreEntry[] }>();
    for (const e of entries) {
      const existing = map.get(e.player_id);
      if (existing) {
        existing.entries.push(e);
      } else {
        map.set(e.player_id, { name: e.player_name, entries: [e] });
      }
    }
    return Array.from(map.entries())
      .map(([player_id, { name, entries }]) => ({
        player_id,
        name,
        count: entries.length,
        entries,
      }))
      .sort((a, b) => b.count - a.count);
  };

  const highScoreByPlayer = groupByPlayer(data.highScore);
  const negativeByPlayer = groupByPlayer(data.negativeSquad);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Trophy className="w-7 h-7 text-accent" />
          Hall of Fame
        </h1>
        <p className="text-sm text-neutral-400 mt-1">
          Achievement & milestone semua pemain
        </p>
      </div>

      {/* Scope toggle */}
      <div className="flex flex-col sm:flex-row justify-between gap-3 items-start sm:items-center">
        <div className="flex gap-1 p-1 bg-bg-subtle border border-border rounded-lg w-fit">
          <button
            onClick={() => setScope("season")}
            className={cn(
              "px-4 py-1.5 text-sm rounded-md font-medium transition-colors",
              scope === "season"
                ? "bg-accent text-black"
                : "text-neutral-400 hover:text-white"
            )}
          >
            By Season
          </button>
          <button
            onClick={() => setScope("alltime")}
            className={cn(
              "px-4 py-1.5 text-sm rounded-md font-medium transition-colors",
              scope === "alltime"
                ? "bg-accent text-black"
                : "text-neutral-400 hover:text-white"
            )}
          >
            All-Time
          </button>
        </div>

        {scope === "season" && (
          <SeasonSelector seasons={seasons} currentSeasonId={selectedSeasonId} />
        )}
      </div>

      {/* Achievement cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 30+ Point Club */}
        <AchievementCard
          icon={<Flame className="w-5 h-5 text-orange-500" />}
          title="30+ Point Club"
          description="Pemain yang berhasil cetak 30+ poin dalam single match"
          accentColor="orange"
          isEmpty={highScoreByPlayer.length === 0}
        >
          {highScoreByPlayer.map((player) => (
            <ExpandableEntry
              key={player.player_id}
              playerId={player.player_id}
              playerName={player.name}
              count={player.count}
              countLabel="kali"
            >
              {player.entries.map((e, i) => (
                <Link
                  key={i}
                  href={`/matches/${e.match_id}`}
                  className="flex items-center justify-between text-xs py-1.5 px-2 rounded hover:bg-bg-elevated"
                >
                  <span className="text-neutral-400">
                    {formatDate(e.played_at)}
                    {e.season_name && (
                      <span className="text-neutral-600">
                        {" "}
                        • {e.season_name}
                      </span>
                    )}
                  </span>
                  <span className="font-bold text-orange-400">
                    {Number(e.final_score).toFixed(1)}
                  </span>
                </Link>
              ))}
            </ExpandableEntry>
          ))}
        </AchievementCard>

        {/* Negative Squad */}
        <AchievementCard
          icon={<AlertTriangle className="w-5 h-5 text-red-500" />}
          title="Negative Squad"
          description="Pemain yang pernah dapet score ≤ 0 dalam single match"
          accentColor="red"
          isAnti
          isEmpty={negativeByPlayer.length === 0}
        >
          {negativeByPlayer.map((player) => (
            <ExpandableEntry
              key={player.player_id}
              playerId={player.player_id}
              playerName={player.name}
              count={player.count}
              countLabel="kali"
            >
              {player.entries.map((e, i) => (
                <Link
                  key={i}
                  href={`/matches/${e.match_id}`}
                  className="flex items-center justify-between text-xs py-1.5 px-2 rounded hover:bg-bg-elevated"
                >
                  <span className="text-neutral-400">
                    {formatDate(e.played_at)}
                    {e.season_name && (
                      <span className="text-neutral-600">
                        {" "}
                        • {e.season_name}
                      </span>
                    )}
                  </span>
                  <span className="font-bold text-red-400">
                    {Number(e.final_score).toFixed(1)}
                  </span>
                </Link>
              ))}
            </ExpandableEntry>
          ))}
        </AchievementCard>

        {/* Win Streak */}
        <AchievementCard
          icon={<Flame className="w-5 h-5 text-green-500" />}
          title="Win Streak"
          description="Menang (Rank 1) 3+ match berturut-turut"
          accentColor="green"
          isEmpty={data.winStreaks.length === 0}
        >
          {data.winStreaks.map((s, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-2 rounded hover:bg-bg-elevated"
            >
              <Avatar name={s.player_name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  <Link
                    href={`/players/${s.player_id}`}
                    className="hover:text-accent"
                  >
                    {s.player_name}
                  </Link>
                </p>
                <p className="text-xs text-neutral-500">
                  {formatDate(s.start_date)} → {formatDate(s.end_date)}
                </p>
              </div>
              <span className="text-lg font-bold text-green-400">
                🔥 {s.streak_length}
              </span>
            </div>
          ))}
        </AchievementCard>

        {/* Bottom Feeder */}
        <AchievementCard
          icon={<AlertTriangle className="w-5 h-5 text-red-500" />}
          title="Bottom Feeder"
          description="Rank 4 berturut-turut 3+ match (anti-achievement)"
          accentColor="red"
          isAnti
          isEmpty={data.bottomStreaks.length === 0}
        >
          {data.bottomStreaks.map((s, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-2 rounded hover:bg-bg-elevated"
            >
              <Avatar name={s.player_name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  <Link
                    href={`/players/${s.player_id}`}
                    className="hover:text-accent"
                  >
                    {s.player_name}
                  </Link>
                </p>
                <p className="text-xs text-neutral-500">
                  {formatDate(s.start_date)} → {formatDate(s.end_date)}
                </p>
              </div>
              <span className="text-lg font-bold text-red-400">
                💀 {s.streak_length}
              </span>
            </div>
          ))}
        </AchievementCard>

        {/* Century Club */}
        <AchievementCard
          icon={<Star className="w-5 h-5 text-yellow-500" />}
          title="Century Club"
          description="100+ total points dalam 1 season"
          accentColor="yellow"
          isEmpty={data.centuryClub.length === 0}
        >
          {data.centuryClub.map((c, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-2 rounded hover:bg-bg-elevated"
            >
              <Avatar name={c.player_name} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  <Link
                    href={`/players/${c.player_id}`}
                    className="hover:text-accent"
                  >
                    {c.player_name}
                  </Link>
                </p>
                <p className="text-xs text-neutral-500">
                  {c.season_name} • {c.total_games} games
                </p>
              </div>
              <span className="text-lg font-bold text-yellow-400">
                {c.total_points} pts
              </span>
            </div>
          ))}
        </AchievementCard>

        {/* Veteran */}
        <AchievementCard
          icon={<Award className="w-5 h-5 text-purple-400" />}
          title="Veteran"
          description="25+ Bronze • 50+ Silver • 100+ Gold games"
          accentColor="purple"
          isEmpty={data.veterans.length === 0}
        >
          {data.veterans.map((v, i) => {
            const tierEmoji =
              v.tier === "Gold" ? "🥇" : v.tier === "Silver" ? "🥈" : "🥉";
            const tierColor =
              v.tier === "Gold"
                ? "text-yellow-400"
                : v.tier === "Silver"
                ? "text-slate-300"
                : "text-amber-600";
            return (
              <div
                key={i}
                className="flex items-center gap-3 p-2 rounded hover:bg-bg-elevated"
              >
                <Avatar name={v.player_name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    <Link
                      href={`/players/${v.player_id}`}
                      className="hover:text-accent"
                    >
                      {v.player_name}
                    </Link>
                  </p>
                  <p className="text-xs text-neutral-500">
                    {v.total_games} games played
                  </p>
                </div>
                <span className={cn("text-lg font-bold", tierColor)}>
                  {tierEmoji} {v.tier}
                </span>
              </div>
            );
          })}
        </AchievementCard>
      </div>
    </div>
  );
}

// ===== Sub-components =====

function AchievementCard({
  icon,
  title,
  description,
  accentColor,
  isAnti,
  isEmpty,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  accentColor: string;
  isAnti?: boolean;
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-5 flex flex-col">
      <div className="flex items-start gap-3 mb-1">
        <div className="flex-shrink-0">{icon}</div>
        <div className="flex-1">
          <h3 className="font-bold">
            {title}
            {isAnti && (
              <span className="ml-2 text-[10px] uppercase tracking-wider text-red-500/70 bg-red-950/40 px-1.5 py-0.5 rounded">
                anti
              </span>
            )}
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">{description}</p>
        </div>
      </div>

      <div className="mt-3 flex-1">
        {isEmpty ? (
          <p className="text-xs text-neutral-600 text-center py-4 italic">
            Belum ada yang achieve.
          </p>
        ) : (
          <div className="space-y-1">{children}</div>
        )}
      </div>
    </div>
  );
}

function ExpandableEntry({
  playerId,
  playerName,
  count,
  countLabel,
  children,
}: {
  playerId: string;
  playerName: string;
  count: number;
  countLabel: string;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg overflow-hidden border border-border-subtle">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-3 p-2 hover:bg-bg-elevated text-left"
      >
        <Avatar name={playerName} size="sm" />
        <Link
          href={`/players/${playerId}`}
          className="flex-1 text-sm font-medium truncate hover:text-accent"
          onClick={(e) => e.stopPropagation()}
        >
          {playerName}
        </Link>
        <span className="text-xs text-neutral-400">
          {count}× {countLabel}
        </span>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-neutral-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-neutral-400" />
        )}
      </button>
      {expanded && (
        <div className="border-t border-border-subtle p-2 bg-bg-subtle">
          {children}
        </div>
      )}
    </div>
  );
}