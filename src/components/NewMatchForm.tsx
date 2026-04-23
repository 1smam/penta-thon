"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Player } from "@/types";
import { computePoints } from "@/types";
import { Avatar } from "@/components/Avatar";
import { Check, ChevronDown, ChevronUp, MapPin, Calendar, StickyNote } from "lucide-react";

type Participant = {
  player_id: string;
  rank: number;
  final_score: number;
};

export function NewMatchForm({ players }: { players: Player[] }) {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [playedAt, setPlayedAt] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playersMap = useMemo(
    () => new Map(players.map((p) => [p.id, p])),
    [players]
  );

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const goToStep2 = () => {
    if (selectedIds.length < 2) {
      setError("Pilih minimal 2 pemain");
      return;
    }
    setError(null);
    setParticipants(
      selectedIds.map((id, i) => ({
        player_id: id,
        rank: i + 1,
        final_score: 0,
      }))
    );
    setStep(2);
  };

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

  const goToStep3 = () => {
    const dup = new Set(participants.map((p) => p.rank));
    if (dup.size !== participants.length) {
      setError("Rank tidak boleh duplikat");
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);

    const { data: match, error: mErr } = await supabase
      .from("matches")
      .insert({
        played_at: new Date(playedAt).toISOString(),
        location: location.trim() || null,
        notes: notes.trim() || null,
      })
      .select()
      .single();

    if (mErr || !match) {
      setError(mErr?.message ?? "Gagal bikin match");
      setSubmitting(false);
      return;
    }

    const { error: pErr } = await supabase.from("match_participants").insert(
      participants.map((p) => ({
        match_id: match.id,
        player_id: p.player_id,
        rank: p.rank,
        final_score: p.final_score,
      }))
    );

    if (pErr) {
      setError(pErr.message);
      setSubmitting(false);
      return;
    }

    router.push(`/matches/${match.id}`);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex items-center flex-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step >= n
                  ? "bg-accent text-black"
                  : "bg-bg-elevated text-neutral-400"
              }`}
            >
              {step > n ? <Check className="w-4 h-4" /> : n}
            </div>
            {n < 3 && (
              <div
                className={`flex-1 h-0.5 mx-2 ${
                  step > n ? "bg-accent" : "bg-bg-elevated"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* STEP 1: pilih pemain */}
      {step === 1 && (
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Step 1 — Pilih pemain ({selectedIds.length})</h2>

          {players.length === 0 ? (
            <p className="text-sm text-neutral-500 py-4 text-center">
              Belum ada pemain. Tambahin dulu di halaman Players.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {players.map((p) => {
                const selected = selectedIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggle(p.id)}
                    className={`flex items-center gap-2 p-3 rounded-lg border transition-colors text-left ${
                      selected
                        ? "bg-accent/10 border-accent text-white"
                        : "bg-bg-elevated border-border hover:border-neutral-600"
                    }`}
                  >
                    <Avatar name={p.name} avatarUrl={p.avatar_url} size="sm" />
                    <span className="text-sm font-medium truncate flex-1">
                      {p.name}
                    </span>
                    {selected && <Check className="w-4 h-4 text-accent" />}
                  </button>
                );
              })}
            </div>
          )}

          {error && (
            <div className="text-sm text-red-400">{error}</div>
          )}

          <button onClick={goToStep2} className="btn-primary w-full">
            Lanjut
          </button>
        </div>
      )}

      {/* STEP 2: input rank + score */}
      {step === 2 && (
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Step 2 — Rank & Score</h2>
          <p className="text-xs text-neutral-400">
            Atur urutan rank (1 = juara). Geser dengan panah, lalu input score tiap pemain.
          </p>

          <div className="space-y-2">
            {participants.map((p, i) => {
              const player = playersMap.get(p.player_id);
              if (!player) return null;
              return (
                <div
                  key={p.player_id}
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
                    placeholder="0"
                  />
                </div>
              );
            })}
          </div>

          {error && (
            <div className="text-sm text-red-400">{error}</div>
          )}

          <div className="flex gap-2">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1">
              Kembali
            </button>
            <button onClick={goToStep3} className="btn-primary flex-1">
              Lanjut
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: info + konfirmasi */}
      {step === 3 && (
        <div className="card p-5 space-y-4">
          <h2 className="font-semibold">Step 3 — Info & Konfirmasi</h2>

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
                <MapPin className="w-3.5 h-3.5" /> Lokasi (opsional)
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input"
                placeholder="Contoh: Kosan Falih"
              />
            </div>
            <div>
              <label className="label flex items-center gap-1.5">
                <StickyNote className="w-3.5 h-3.5" /> Catatan (opsional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input min-h-[60px]"
                placeholder="Catatan match..."
              />
            </div>
          </div>

          <div className="border-t border-border-subtle pt-4">
            <p className="text-sm font-semibold mb-2">Review Participants</p>
            <div className="space-y-1 text-sm">
              {participants.map((p) => {
                const player = playersMap.get(p.player_id);
                return (
                  <div key={p.player_id} className="flex items-center gap-2">
                    <span className="w-8 text-center">#{p.rank}</span>
                    <span className="flex-1">{player?.name}</span>
                    <span className="text-neutral-400">
                      {Number(p.final_score).toFixed(1)} (+{computePoints(p.rank)} pts)
                    </span>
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
            <button onClick={() => setStep(2)} className="btn-secondary flex-1">
              Kembali
            </button>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex-1"
            >
              {submitting ? "Menyimpan..." : "Simpan Match"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
