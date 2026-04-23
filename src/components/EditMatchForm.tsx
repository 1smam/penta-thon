"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Player } from "@/types";
import { computePoints } from "@/types";
import { Avatar } from "@/components/Avatar";
import { ChevronDown, ChevronUp, MapPin, Calendar, StickyNote, Plus, X } from "lucide-react";

type Participant = {
  id?: string;
  player_id: string;
  rank: number;
  final_score: number;
};

type InitialMatch = {
  id: string;
  played_at: string;
  location: string | null;
  notes: string | null;
  match_participants: Participant[];
};

export function EditMatchForm({
  matchId,
  initialMatch,
  players,
}: {
  matchId: string;
  initialMatch: InitialMatch;
  players: Player[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const [playedAt, setPlayedAt] = useState(() => {
    const d = new Date(initialMatch.played_at);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [location, setLocation] = useState(initialMatch.location ?? "");
  const [notes, setNotes] = useState(initialMatch.notes ?? "");
  const [participants, setParticipants] = useState<Participant[]>(() =>
    [...initialMatch.match_participants].sort((a, b) => a.rank - b.rank)
  );
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playersMap = useMemo(
    () => new Map(players.map((p) => [p.id, p])),
    [players]
  );

  const usedIds = useMemo(
    () => new Set(participants.map((p) => p.player_id)),
    [participants]
  );

  const availablePlayers = players.filter((p) => !usedIds.has(p.id));

  const updateParticipant = (idx: number, patch: Partial<Participant>) => {
    setParticipants((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, ...patch } : p))
    );
  };

  const moveRank = (idx: number, dir: "up" | "down") => {
    setParticipants((prev) => {
      const next = [...prev];
      const swap = dir === "up" ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next.map((p, i) => ({ ...p, rank: i + 1 }));
    });
  };

  const addPlayer = (playerId: string) => {
    setParticipants((prev) => [
      ...prev,
      { player_id: playerId, rank: prev.length + 1, final_score: 0 },
    ]);
    setShowAddPlayer(false);
  };

  const removeParticipant = (idx: number) => {
    setParticipants((prev) =>
      prev.filter((_, i) => i !== idx).map((p, i) => ({ ...p, rank: i + 1 }))
    );
  };

  const handleSubmit = async () => {
    if (participants.length < 2) {
      setError("Minimal 2 pemain");
      return;
    }

    setSubmitting(true);
    setError(null);

    // Update match metadata
    const { error: mErr } = await supabase
      .from("matches")
      .update({
        played_at: new Date(playedAt).toISOString(),
        location: location.trim() || null,
        notes: notes.trim() || null,
      })
      .eq("id", matchId);

    if (mErr) {
      setError(mErr.message);
      setSubmitting(false);
      return;
    }

    // Strategy: delete all existing participants, re-insert fresh
    // This is safer than trying to diff and handles reordering cleanly
    const { error: dErr } = await supabase
      .from("match_participants")
      .delete()
      .eq("match_id", matchId);

    if (dErr) {
      setError(dErr.message);
      setSubmitting(false);
      return;
    }

    const { error: iErr } = await supabase.from("match_participants").insert(
      participants.map((p) => ({
        match_id: matchId,
        player_id: p.player_id,
        rank: p.rank,
        final_score: p.final_score,
      }))
    );

    if (iErr) {
      setError(iErr.message);
      setSubmitting(false);
      return;
    }

    router.push(`/matches/${matchId}`);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <div className="card p-5 space-y-4">
        <h2 className="font-semibold">Info Match</h2>
        <div className="space-y-3">
          <div>
            <label className="label flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Tanggal & Waktu
            </label>
            <input
              type="datetime-local"
              value={playedAt}
              onChange={(e) => setPlayedAt(e.target.value)}
              className="input"
            />
          </div>
          <div>
            <label className="label flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Lokasi
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input"
              placeholder="Opsional"
            />
          </div>
          <div>
            <label className="label flex items-center gap-1.5">
              <StickyNote className="w-3.5 h-3.5" /> Catatan
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input min-h-[60px]"
              placeholder="Opsional"
            />
          </div>
        </div>
      </div>

      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Participants ({participants.length})</h2>
          {availablePlayers.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAddPlayer((v) => !v)}
              className="btn-secondary text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          )}
        </div>

        {showAddPlayer && (
          <div className="p-3 bg-bg-elevated rounded-lg space-y-2">
            <p className="text-xs text-neutral-400">Pilih pemain untuk ditambahkan:</p>
            <div className="flex flex-wrap gap-2">
              {availablePlayers.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addPlayer(p.id)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-bg-subtle hover:bg-border rounded-lg text-sm"
                >
                  <Avatar name={p.name} avatarUrl={p.avatar_url} size="sm" />
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          {participants.map((p, i) => {
            const player = playersMap.get(p.player_id);
            if (!player) return null;
            return (
              <div
                key={`${p.player_id}-${i}`}
                className="flex items-center gap-2 p-3 bg-bg-elevated rounded-lg"
              >
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => moveRank(i, "up")}
                    disabled={i === 0}
                    className="text-neutral-400 hover:text-white disabled:opacity-30"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveRank(i, "down")}
                    disabled={i === participants.length - 1}
                    className="text-neutral-400 hover:text-white disabled:opacity-30"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>
                <div className="w-8 text-center font-bold text-accent">
                  #{p.rank}
                </div>
                <Avatar name={player.name} avatarUrl={player.avatar_url} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{player.name}</p>
                  <p className="text-[10px] text-neutral-500">
                    +{computePoints(p.rank)} pts
                  </p>
                </div>
                <input
                  type="number"
                  step="0.1"
                  value={p.final_score}
                  onChange={(e) =>
                    updateParticipant(i, {
                      final_score: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="input w-20 text-right"
                />
                <button
                  type="button"
                  onClick={() => removeParticipant(i)}
                  className="text-neutral-500 hover:text-red-400 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => router.push(`/matches/${matchId}`)}
          className="btn-secondary flex-1"
        >
          Batal
        </button>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="btn-primary flex-1"
        >
          {submitting ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </div>
  );
}
