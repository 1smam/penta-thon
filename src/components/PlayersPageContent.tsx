"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { AddPlayerButton } from "@/components/AddPlayerButton";
import { Users, Search, LayoutGrid, List, X } from "lucide-react";
import { formatDate, cn } from "@/lib/utils";
import type { Player } from "@/types";

type ViewMode = "grid" | "list";

export function PlayersPageContent({
  players,
  isAdmin,
}: {
  players: Player[];
  isAdmin: boolean;
}) {
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ViewMode>("grid");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return players;
    return players.filter((p) => {
      return (
        p.name.toLowerCase().includes(q) ||
        (p.nickname?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [players, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Players</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Semua pemain yang terdaftar
            {search && filtered.length !== players.length && (
              <span className="ml-2 text-neutral-500">
                ({filtered.length} dari {players.length})
              </span>
            )}
          </p>
        </div>
        {isAdmin && <AddPlayerButton />}
      </div>

      {/* Search + view toggle */}
      {players.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pemain (nama atau nickname)..."
              className="input pl-10 pr-10"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex gap-1 p-1 bg-bg-subtle border border-border rounded-lg">
            <button
              onClick={() => setView("grid")}
              className={cn(
                "px-3 py-1.5 rounded-md transition-colors text-sm flex items-center gap-1.5",
                view === "grid"
                  ? "bg-accent text-black"
                  : "text-neutral-400 hover:text-white"
              )}
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "px-3 py-1.5 rounded-md transition-colors text-sm flex items-center gap-1.5",
                view === "list"
                  ? "bg-accent text-black"
                  : "text-neutral-400 hover:text-white"
              )}
              title="List view"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>
        </div>
      )}

      {/* Empty states */}
      {players.length === 0 ? (
        <EmptyState
          icon={<Users className="w-12 h-12" />}
          title="Belum ada pemain"
          description="Tambahkan pemain pertamamu untuk mulai mencatat match."
          action={isAdmin ? <AddPlayerButton /> : null}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="w-12 h-12" />}
          title="Gak ada yang cocok"
          description={`Gak ada pemain yang match dengan "${search}".`}
          action={
            <button onClick={() => setSearch("")} className="btn-secondary">
              Clear search
            </button>
          }
        />
      ) : view === "grid" ? (
        <GridView players={filtered} />
      ) : (
        <ListView players={filtered} />
      )}
    </div>
  );
}

// ===== Grid View =====
function GridView({ players }: { players: Player[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
      {players.map((player) => (
        <Link
          key={player.id}
          href={`/players/${player.id}`}
          className="card p-4 transition-all duration-300 flex items-center gap-3 relative overflow-hidden group hover:border-accent/40 hover:scale-[1.02]"
        >
          {/* Hover gradient reveal */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            style={{
              background:
                "linear-gradient(135deg, rgba(245,158,11,0.08), transparent 60%)",
            }}
          />

          {/* Hover glow at top */}
          <div
            className="absolute -top-12 -right-12 w-24 h-24 rounded-full opacity-0 group-hover:opacity-60 transition-opacity duration-500 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle, rgba(245,158,11,0.4), transparent 70%)",
            }}
          />

          <Avatar name={player.name} avatarUrl={player.avatar_url} size="lg" />
          <div className="flex-1 min-w-0 relative z-10">
            <p className="font-semibold truncate group-hover:text-accent transition-colors">
              {player.name}
            </p>
            {player.nickname && (
              <p className="text-xs text-neutral-400 truncate">
                @{player.nickname}
              </p>
            )}
            <p className="text-xs text-neutral-500 mt-1">
              Joined {formatDate(player.created_at)}
            </p>
          </div>

          {/* Arrow on hover */}
          <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-2 transition-all duration-300 text-accent">
            →
          </div>
        </Link>
      ))}
    </div>
  );
}

// ===== List View =====
function ListView({ players }: { players: Player[] }) {
  return (
    <div className="card overflow-hidden divide-y divide-border-subtle">
      {players.map((player) => (
        <Link
          key={player.id}
          href={`/players/${player.id}`}
          className="flex items-center gap-3 px-4 py-3 hover:bg-bg-elevated transition-colors group"
        >
          <Avatar name={player.name} avatarUrl={player.avatar_url} />
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate group-hover:text-accent transition-colors">
              {player.name}
              {player.nickname && (
                <span className="ml-2 text-xs text-neutral-500">
                  @{player.nickname}
                </span>
              )}
            </p>
          </div>
          <span className="text-xs text-neutral-500">
            Joined {formatDate(player.created_at)}
          </span>
          <span className="text-neutral-500 group-hover:text-accent group-hover:translate-x-1 transition-all">
            →
          </span>
        </Link>
      ))}
    </div>
  );
}