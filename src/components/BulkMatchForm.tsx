"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Player } from "@/types";
import { computePoints } from "@/types";
import { Avatar } from "@/components/Avatar";
import { toDatetimeLocalValue, fromDatetimeLocalValue } from "@/lib/utils";
import {
  ChevronDown,
  ChevronUp,
  MapPin,
  Calendar,
  StickyNote,
  Plus,
  X,
  Trash2,
  Check,
} from "lucide-react";

type Participant = {
  player_id: string;
  rank: number;
  final_score: number;
};

type DraftMatch = {
  id: string; // local UUID buat React key
  played_at: string;
  location: string;
  notes: string;
  participants: Participant[];
};

function emptyMatch(now?: Date): DraftMatch {
  return {
    id: crypto.randomUUID(),
    played_at: toDatetimeLocalValue(now ?? new Date()),
    location: "",
    notes: "",
    participants: [],
  };
}

export function BulkMatchForm({ players }: { players: Player[] }) {
  const router = useRouter();
  const supabase = createClient();

  const [matches, setMatches] = useState<DraftMatch[]>([emptyMatch()]);
  const [activeTab, setActiveTab] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const playersMap = useMemo(
    () => new Map(players.map((p) => [p.id, p])),
    [players]
  );

  // ===== Match-level handlers =====
  const addMatch = () => {
    // Auto-increment time by 30 min from the last match
    const last = matches[matches.length - 1];
    const lastDate = new Date(fromDatetimeLocalValue(last.played_at));
    lastDate.setMinutes(lastDate.getMinutes() + 30);
    const newMatch = emptyMatch(lastDate);
    setMatches([...matches, newMatch]);
    setActiveTab(matches.length); // jump to new tab
  };

  const removeMatch = (idx: number) => {
    if (matches.length === 1) return;
    const next = matches.filter((_, i) => i !== idx);
    setMatches(next);
    setActiveTab(Math.max(0, Math.min(activeTab, next.length - 1)));
  };

  const updateMatch = (idx: number, patch: Partial<DraftMatch>) => {
    setMatches((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const duplicateMatch = (idx: number) => {
    const src = matches[idx];
    const srcDate = new Date(fromDatetimeLocalValue(src.played_at));
    srcDate.setMinutes(srcDate.getMinutes() + 30);
    const copy: DraftMatch = {
      ...src,
      id: crypto.randomUUID(),
      played_at: toDatetimeLocalValue(srcDate),
      participants: src.participants.map((p) => ({ ...p })),
    };
    const next = [...matches];
    next.splice(idx + 1, 0, copy);
    setMatches(next);
    setActiveTab(idx + 1);
  };

  // ===== Participant handlers (per match) =====
  const togglePlayer = (matchIdx: number, playerId: string) => {
    const m = matches[matchIdx];
    const exists = m.participants.find((p) => p.player_id === playerId);
    if (exists) {
      // remove + reindex ranks
      const next = m.participants
        .filter((p) => p.player_id !== playerId)
        .map((p, i) => ({ ...p, rank: i + 1 }));
      updateMatch(matchIdx, { participants: next });
    } else {
      // add at bottom
      const next = [
        ...m.participants,
        {
          player_id: playerId,
          rank: m.participants.length + 1,
          final_score: 0,
        },
      ];
      updateMatch(matchIdx, { participants: next });
    }
  };

  const moveRank = (matchIdx: number, partIdx: number, dir: "up" | "down") => {
    const m = matches[matchIdx];
    const next = [...m.participants];
    const swap = dir === "up" ? partIdx - 1 : partIdx + 1;
    if (swap < 0 || swap >= next.length) return;
    [next[partIdx], next[swap]] = [next[swap], next[partIdx]];
    const reranked = next.map((p, i) => ({ ...p, rank: i + 1 }));
    updateMatch(matchIdx, { participants: reranked });
  };

  const updateScore = (matchIdx: number, partIdx: number, score: number) => {
    const m = matches[matchIdx];
    const next = m.participants.map((p, i) =>
      i === partIdx ? { ...p, final_score: score } : p
    );
    updateMatch(matchIdx, { participants: next });
  };

  // ===== Validation =====
  const validateAll = (): string | null => {
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      if (m.participants.length < 2) {
        return `Match #${i + 1}: minimal 2 pemain`;
      }
      const ranks = new Set(m.participants.map((p) => p.rank));
      if (ranks.size !== m.participants.length) {
        return `Match #${i + 1}: rank duplikat`;
      }
    }
    return null;
  };

  // ===== Submit =====
  const handleSubmit = async () => {
    const errMsg = validateAll();
    if (errMsg) {
      setError(errMsg);
      return;
    }

    setSubmitting(true);
    setError(null);
    setProgress({ done: 0, total: matches.length });

    const createdMatchIds: string[] = [];

    try {
      for (let i = 0; i < matches.length; i++) {
        const m = matches[i];

        const { data: match, error: mErr } = await supabase
          .from("matches")
          .insert({
            played_at: fromDatetimeLocalValue(m.played_at),
            location: m.location.trim() || null,
            notes: m.notes.trim() || null,
          })
          .select()
          .single();

        if (mErr || !match) throw new Error(`Match #${i + 1}: ${mErr?.message}`);
        createdMatchIds.push(match.id);

        const { error: pErr } = await supabase.from("match_participants").insert(
          m.participants.map((p) => ({
            match_id: match.id,
            player_id: p.player_id,
            rank: p.rank,
            final_score: p.final_score,
          }))
        );

        if (pErr) throw new Error(`Match #${i + 1} participants: ${pErr.message}`);

        setProgress({ done: i + 1, total: matches.length });
      }

      // All good!
      router.push("/matches");
      router.refresh();
    } catch (e: any) {
      // Rollback: delete partially created matches
      if (createdMatchIds.length > 0) {
        await supabase.from("matches").delete().in("id", createdMatchIds);
      }
      setError(e.message);
      setSubmitting(false);
      setProgress(null);
    }
  };

  const currentMatch = matches[activeTab];
  const totalParticipants = matches.reduce((s, m) => s + m.participants.length, 0);

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="card p-3 flex items-center justify-between flex-wrap gap-2">
        <div className="text-sm">
          <span className="font-semibold">{matches.length} match</span>
          <span className="text-neutral-400"> • {totalParticipants} participations</span>
        </div>
        <button
          type="button"
          onClick={addMatch}
          disabled={submitting}
          className="btn-secondary text-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Match
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1">
        {matches.map((m, i) => {
          const isComplete = m.participants.length >= 2;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveTab(i)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                activeTab === i
                  ? "bg-accent text-black font-semibold"
                  : "bg-bg-elevated text-neutral-400 hover:text-white"
              }`}
            >
              {isComplete && activeTab !== i && (
                <Check className="w-3 h-3 text-green-500" />
              )}
              Match #{i + 1}
              {m.participants.length > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] ${
                    activeTab === i ? "bg-black/20" : "bg-bg"
                  }`}
                >
                  {m.participants.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Current match editor */}
      <div className="card p-5 space-y-4">
        {/* Match header actions */}
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Match #{activeTab + 1}</h2>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => duplicateMatch(activeTab)}
              disabled={submitting}
              className="btn-ghost text-xs"
              title="Duplicate"
            >
              Duplicate
            </button>
            {matches.length > 1 && (
              <button
                type="button"
                onClick={() => removeMatch(activeTab)}
                disabled={submitting}
                className="btn-ghost text-red-400 text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" /> Tanggal & Waktu
            </label>
            <input
              type="datetime-local"
              value={currentMatch.played_at}
              onChange={(e) => updateMatch(activeTab, { played_at: e.target.value })}
              disabled={submitting}
              className="input"
            />
          </div>
          <div>
            <label className="label flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Lokasi
            </label>
            <input
              type="text"
              value={currentMatch.location}
              onChange={(e) => updateMatch(activeTab, { location: e.target.value })}
              disabled={submitting}
              className="input"
              placeholder="Opsional"
            />
          </div>
        </div>

        <div>
          <label className="label flex items-center gap-1.5">
            <StickyNote className="w-3.5 h-3.5" /> Catatan
          </label>
          <input
            type="text"
            value={currentMatch.notes}
            onChange={(e) => updateMatch(activeTab, { notes: e.target.value })}
            disabled={submitting}
            className="input"
            placeholder="Opsional"
          />
        </div>

        {/* Player picker */}
        <div className="pt-2 border-t border-border-subtle">
          <p className="text-sm font-semibold mb-2">
            Pemain ({currentMatch.participants.length})
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {players.map((p) => {
              const selected = !!currentMatch.participants.find(
                (x) => x.player_id === p.id
              );
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePlayer(activeTab, p.id)}
                  disabled={submitting}
                  className={`flex items-center gap-2 p-2 rounded-lg border transition-colors text-left text-sm ${
                    selected
                      ? "bg-accent/10 border-accent text-white"
                      : "bg-bg-elevated border-border hover:border-neutral-600"
                  }`}
                >
                  <Avatar name={p.name} avatarUrl={p.avatar_url} size="sm" />
                  <span className="truncate flex-1">{p.name}</span>
                  {selected && <Check className="w-3.5 h-3.5 text-accent" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rank & score per participant */}
        {currentMatch.participants.length > 0 && (
          <div className="pt-2 border-t border-border-subtle space-y-2">
            <p className="text-sm font-semibold">Rank & Score</p>
            {currentMatch.participants.map((p, i) => {
              const player = playersMap.get(p.player_id);
              if (!player) return null;
              return (
                <div
                  key={p.player_id}
                  className="flex items-center gap-2 p-2 bg-bg-elevated rounded-lg"
                >
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => moveRank(activeTab, i, "up")}
                      disabled={i === 0 || submitting}
                      className="text-neutral-400 hover:text-white disabled:opacity-30"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveRank(activeTab, i, "down")}
                      disabled={i === currentMatch.participants.length - 1 || submitting}
                      className="text-neutral-400 hover:text-white disabled:opacity-30"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="w-8 text-center font-bold text-accent text-sm">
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
                      updateScore(activeTab, i, parseFloat(e.target.value) || 0)
                    }
                    disabled={submitting}
                    className="input w-20 text-right text-sm"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Progress & error */}
      {progress && (
        <div className="card p-3">
          <div className="flex items-center justify-between text-xs mb-2">
            <span>Menyimpan match...</span>
            <span className="font-mono">
              {progress.done}/{progress.total}
            </span>
          </div>
          <div className="h-1.5 bg-bg-elevated rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${(progress.done / progress.total) * 100}%` }}
            />
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-900/20 border border-red-900/50 rounded-lg text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Submit */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => router.push("/matches")}
          disabled={submitting}
          className="btn-secondary flex-1"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="btn-primary flex-[2]"
        >
          {submitting ? "Menyimpan..." : `Simpan Semua (${matches.length} match)`}
        </button>
      </div>
    </div>
  );
}