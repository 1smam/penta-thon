"use client";

import { formatDate, rankBadge } from "@/lib/utils";

// ==================================================
// Common wrapper styles
// ==================================================
function CardFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background:
          "linear-gradient(135deg, #1a1b1e 0%, #0f0f10 60%, #1a1b1e 100%)",
        border: "1px solid #2c2e33",
        borderRadius: "16px",
        padding: "24px",
        color: "white",
        fontFamily: "Inter, system-ui, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-48px",
          right: "-48px",
          width: "128px",
          height: "128px",
          borderRadius: "9999px",
          background:
            "radial-gradient(circle, rgba(245,158,11,0.18), transparent 70%)",
        }}
      />
      <div style={{ position: "relative", zIndex: 10 }}>{children}</div>
      <div
        style={{
          position: "relative",
          zIndex: 10,
          marginTop: "16px",
          paddingTop: "12px",
          borderTop: "1px solid #27272a",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "10px",
          color: "#71717a",
          lineHeight: "1",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          <span style={{ color: "#f59e0b" }}>🏆</span>
          <b style={{ color: "#d4d4d8" }}>Pentathon</b>
        </span>
        <span>pentathon.app</span>
      </div>
    </div>
  );
}

// ==================================================
// 1. Match Result Card
// ==================================================
export function MatchResultCard({
  match,
  seasonName,
}: {
  match: {
    played_at: string;
    location: string | null;
    notes: string | null;
    participants: {
      rank: number;
      final_score: number;
      points: number;
      player_name: string;
    }[];
  };
  seasonName?: string;
}) {
  const sorted = [...match.participants].sort((a, b) => a.rank - b.rank);
  const winner = sorted[0];

  return (
    <CardFrame>
      <div style={{ marginBottom: "16px" }}>
        <p
          style={{
            fontSize: "11px",
            color: "#a3a3a3",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            margin: 0,
            lineHeight: "1.4",
          }}
        >
          Match Result
        </p>
        <p
          style={{
            fontSize: "10px",
            color: "#71717a",
            marginTop: "4px",
            margin: 0,
            lineHeight: "1.4",
          }}
        >
          {formatDate(match.played_at)}
          {match.location && ` • ${match.location}`}
          {seasonName && ` • ${seasonName}`}
        </p>
      </div>

      {/* Winner */}
      <div
        style={{
          marginBottom: "16px",
          padding: "16px",
          borderRadius: "12px",
          textAlign: "center",
          background:
            "linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.05))",
          border: "1px solid rgba(245,158,11,0.3)",
        }}
      >
        <p style={{ fontSize: "24px", margin: 0, lineHeight: "1" }}>🏆</p>
        <p
          style={{
            fontSize: "22px",
            fontWeight: 700,
            marginTop: "6px",
            color: "#fbbf24",
            margin: 0,
            lineHeight: "1.2",
            padding: "6px 0 0 0",
          }}
        >
          {winner.player_name}
        </p>
        <p
          style={{
            fontSize: "11px",
            color: "#a3a3a3",
            marginTop: "4px",
            margin: 0,
            lineHeight: "1.4",
            paddingTop: "4px",
          }}
        >
          Winner • {Number(winner.final_score).toFixed(1)} pts
        </p>
      </div>

      {/* Other participants */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {sorted.slice(1).map((p, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "8px 12px",
              borderRadius: "8px",
              background: "rgba(255,255,255,0.03)",
            }}
          >
            <span
              style={{
                width: "24px",
                textAlign: "center",
                fontSize: "13px",
                lineHeight: "1.4",
              }}
            >
              {rankBadge(p.rank)}
            </span>
            <span
              style={{
                flex: 1,
                fontSize: "14px",
                fontWeight: 500,
                lineHeight: "1.4",
              }}
            >
              {p.player_name}
            </span>
            <span
              style={{
                fontSize: "12px",
                color: "#a3a3a3",
                lineHeight: "1.4",
              }}
            >
              {Number(p.final_score).toFixed(1)}
            </span>
          </div>
        ))}
      </div>

      {match.notes && (
        <p
          style={{
            fontSize: "11px",
            color: "#71717a",
            fontStyle: "italic",
            marginTop: "12px",
            textAlign: "center",
            margin: 0,
            paddingTop: "12px",
            lineHeight: "1.4",
          }}
        >
          &ldquo;{match.notes}&rdquo;
        </p>
      )}
    </CardFrame>
  );
}

// ==================================================
// 2. Leaderboard Card
// ==================================================
export function LeaderboardCard({
  seasonName,
  topPlayers,
}: {
  seasonName: string;
  topPlayers: {
    name: string;
    total_points: number;
    total_score: number;
    total_games: number;
  }[];
}) {
  return (
    <CardFrame>
      <div style={{ marginBottom: "16px" }}>
        <p
          style={{
            fontSize: "11px",
            color: "#a3a3a3",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            margin: 0,
            lineHeight: "1.4",
          }}
        >
          Leaderboard
        </p>
        <p
          style={{
            fontSize: "20px",
            fontWeight: 700,
            marginTop: "4px",
            margin: 0,
            lineHeight: "1.4",
            paddingTop: "2px",
          }}
        >
          {seasonName}
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {topPlayers.slice(0, 10).map((p, i) => {
          const isFirst = i === 0;
          const isPodium = i < 3;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "14px 12px",
                minHeight: "52px",
                borderRadius: "8px",
                background: isFirst
                  ? "linear-gradient(90deg, rgba(245,158,11,0.15), rgba(245,158,11,0.03))"
                  : "rgba(255,255,255,0.03)",
                border: isFirst
                  ? "1px solid rgba(245,158,11,0.3)"
                  : "1px solid transparent",
              }}
            >
              <span
                style={{
                  width: "32px",
                  textAlign: "center",
                  fontWeight: 700,
                  fontSize: "13px",
                  lineHeight: "1.4",
                  color: isFirst
                    ? "#fbbf24"
                    : isPodium
                    ? "#d4d4d8"
                    : "#71717a",
                  flexShrink: 0,
                }}
              >
                {i === 0 ? "🏆" : `#${i + 1}`}
              </span>
              <span
                style={{
                  flex: 1,
                  fontSize: "15px",
                  fontWeight: 600,
                  lineHeight: "24px",
                  paddingTop: "2px",
                  paddingBottom: "2px",
                  color: isFirst ? "#fff" : "#e5e5e5",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                }}
              >
                {p.name}
              </span>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <p
                  style={{
                    fontWeight: 700,
                    fontSize: "14px",
                    lineHeight: "1.4",
                    margin: 0,
                    color: isFirst ? "#fbbf24" : "#e5e5e5",
                  }}
                >
                  {p.total_points} pts
                </p>
                <p
                  style={{
                    fontSize: "10px",
                    color: "#71717a",
                    lineHeight: "1.4",
                    margin: 0,
                    paddingTop: "2px",
                  }}
                >
                  {p.total_games} games
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </CardFrame>
  );
}

// ==================================================
// 3. Season Recap Card
// ==================================================
export function SeasonRecapCard({
  seasonName,
  startedAt,
  endedAt,
  totalMatches,
  champion,
  topScorer,
  mostActive,
}: {
  seasonName: string;
  startedAt: string;
  endedAt: string | null;
  totalMatches: number;
  champion: { name: string; total_points: number } | null;
  topScorer: { name: string; total_score: number } | null;
  mostActive: { name: string; total_games: number } | null;
}) {
  return (
    <CardFrame>
      <div style={{ textAlign: "center", marginBottom: "20px" }}>
        <p
          style={{
            fontSize: "11px",
            color: "#a3a3a3",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            margin: 0,
            lineHeight: "1.4",
          }}
        >
          Season Recap
        </p>
        <p
          style={{
            fontSize: "24px",
            fontWeight: 700,
            marginTop: "4px",
            margin: 0,
            lineHeight: "1.3",
            paddingTop: "4px",
          }}
        >
          {seasonName}
        </p>
        <p
          style={{
            fontSize: "10px",
            color: "#71717a",
            marginTop: "4px",
            margin: 0,
            lineHeight: "1.4",
            paddingTop: "4px",
          }}
        >
          {formatDate(startedAt)}
          {endedAt ? ` — ${formatDate(endedAt)}` : " — Ongoing"}
        </p>
      </div>

      {champion && (
        <div
          style={{
            marginBottom: "16px",
            padding: "20px",
            borderRadius: "12px",
            textAlign: "center",
            background:
              "linear-gradient(135deg, rgba(245,158,11,0.18), rgba(245,158,11,0.05))",
            border: "1px solid rgba(245,158,11,0.3)",
          }}
        >
          <p style={{ fontSize: "28px", margin: 0, lineHeight: "1" }}>👑</p>
          <p
            style={{
              fontSize: "11px",
              color: "#a3a3a3",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginTop: "8px",
              margin: 0,
              lineHeight: "1.4",
              paddingTop: "8px",
            }}
          >
            Champion
          </p>
          <p
            style={{
              fontSize: "22px",
              fontWeight: 700,
              marginTop: "4px",
              color: "#fbbf24",
              margin: 0,
              lineHeight: "1.3",
              paddingTop: "4px",
            }}
          >
            {champion.name}
          </p>
          <p
            style={{
              fontSize: "11px",
              color: "#a3a3a3",
              marginTop: "4px",
              margin: 0,
              lineHeight: "1.4",
              paddingTop: "2px",
            }}
          >
            {champion.total_points} points
          </p>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "8px",
        }}
      >
        {[
          {
            label: "Matches",
            value: String(totalMatches),
            sub: null,
          },
          {
            label: "Top Scorer",
            value: topScorer?.name ?? "—",
            sub: topScorer ? Number(topScorer.total_score).toFixed(0) : null,
          },
          {
            label: "Most Active",
            value: mostActive?.name ?? "—",
            sub: mostActive ? `${mostActive.total_games} games` : null,
          },
        ].map((stat, i) => (
          <div
            key={i}
            style={{
              padding: "12px",
              borderRadius: "8px",
              textAlign: "center",
              background: "rgba(255,255,255,0.03)",
            }}
          >
            <p
              style={{
                fontSize: "10px",
                color: "#71717a",
                textTransform: "uppercase",
                margin: 0,
                lineHeight: "1.4",
              }}
            >
              {stat.label}
            </p>
            <p
              style={{
                fontSize: "14px",
                fontWeight: 700,
                marginTop: "4px",
                margin: 0,
                lineHeight: "1.4",
                paddingTop: "4px",
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
              }}
            >
              {stat.value}
            </p>
            {stat.sub && (
              <p
                style={{
                  fontSize: "10px",
                  color: "#71717a",
                  margin: 0,
                  lineHeight: "1.4",
                  paddingTop: "2px",
                }}
              >
                {stat.sub}
              </p>
            )}
          </div>
        ))}
      </div>
    </CardFrame>
  );
}