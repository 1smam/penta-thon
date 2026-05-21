"use client";

import { useState } from "react";
import { NewMatchForm } from "@/components/NewMatchForm";
import { BulkMatchForm } from "@/components/BulkMatchForm";
import type { Player } from "@/types";
import { cn } from "@/lib/utils";

type Mode = "single" | "bulk";

export function NewMatchPageContent({ players }: { players: Player[] }) {
  const [mode, setMode] = useState<Mode>("single");

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">New Match</h1>
        <p className="text-sm text-neutral-400 mt-1">
          {mode === "single"
            ? "Input 1 match (multi-step form)"
            : "Input beberapa match sekaligus (multi-tab)"}
        </p>
      </div>

      {/* Mode toggle */}
      <div className="flex gap-1 p-1 bg-bg-subtle border border-border rounded-lg w-fit">
        <button
          onClick={() => setMode("single")}
          className={cn(
            "px-4 py-1.5 text-sm rounded-md font-medium transition-colors",
            mode === "single"
              ? "bg-accent text-black"
              : "text-neutral-400 hover:text-white"
          )}
        >
          Single Match
        </button>
        <button
          onClick={() => setMode("bulk")}
          className={cn(
            "px-4 py-1.5 text-sm rounded-md font-medium transition-colors",
            mode === "bulk"
              ? "bg-accent text-black"
              : "text-neutral-400 hover:text-white"
          )}
        >
          Bulk Mode
        </button>
      </div>

      {/* Bantuan singkat */}
      <div className="card p-3 text-xs text-neutral-400">
        {mode === "single" ? (
          <p>
            <b className="text-white">Single mode:</b> Form 3 langkah — pilih pemain →
            atur rank & score → konfirmasi.
          </p>
        ) : (
          <p>
            <b className="text-white">Bulk mode:</b> Input beberapa match dengan
            tab navigation. Cocok buat catet beberapa game malam sekaligus.
            Klik <b>Duplicate</b> kalo pemain match selanjutnya sama, tinggal
            ubah skor & rank.
          </p>
        )}
      </div>

      {mode === "single" ? (
        <NewMatchForm players={players} />
      ) : (
        <BulkMatchForm players={players} />
      )}
    </div>
  );
}