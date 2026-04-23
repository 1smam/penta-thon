"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Player } from "@/types";

export function HeadToHeadForm({
  players,
  selectedA,
  selectedB,
}: {
  players: Player[];
  selectedA?: string;
  selectedB?: string;
}) {
  const router = useRouter();
  const [a, setA] = useState(selectedA ?? "");
  const [b, setB] = useState(selectedB ?? "");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!a || !b || a === b) return;
    router.push(`/leaderboard/head-to-head?a=${a}&b=${b}`);
  };

  return (
    <form onSubmit={submit} className="card p-5 space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div>
          <label className="label">Pemain A</label>
          <select
            value={a}
            onChange={(e) => setA(e.target.value)}
            className="input"
          >
            <option value="">Pilih pemain...</option>
            {players.map((p) => (
              <option key={p.id} value={p.id} disabled={p.id === b}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Pemain B</label>
          <select
            value={b}
            onChange={(e) => setB(e.target.value)}
            className="input"
          >
            <option value="">Pilih pemain...</option>
            {players.map((p) => (
              <option key={p.id} value={p.id} disabled={p.id === a}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={!a || !b || a === b}
          className="btn-primary"
        >
          Compare
        </button>
      </div>
    </form>
  );
}
