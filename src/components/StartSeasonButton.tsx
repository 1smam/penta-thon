"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Plus, X, Sparkles } from "lucide-react";

export function StartSeasonButton() {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = async () => {
    if (!name.trim()) return;
    
    setLoading(true);
    setError(null);

    const { error } = await supabase.rpc("start_new_season", {
      new_season_name: name.trim(),
    });

    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }

    setOpen(false);
    setName("");
    router.refresh();
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-primary text-sm">
        <Sparkles className="w-4 h-4" />
        Start New Season
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => !loading && setOpen(false)}
        >
          <div
            className="card p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                <h2 className="font-semibold">Start New Season</h2>
              </div>
              <button onClick={() => setOpen(false)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-neutral-300">
              <p>
                Mulai season baru. Semua match yang di-input setelah ini bakal
                masuk ke season ini.
              </p>

              <div className="pt-2">
                <label className="label">Nama season baru</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input"
                  placeholder="Contoh: Pentagon S2"
                  autoFocus
                />
              </div>

              {error && (
                <div className="p-2 bg-red-900/20 border border-red-900/50 rounded-lg text-xs text-red-300">
                  {error}
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={() => setOpen(false)}
                className="btn-secondary flex-1"
              >
                Batal
              </button>
              <button
                onClick={handleStart}
                disabled={!name.trim() || loading}
                className="btn-primary flex-1"
              >
                {loading ? "Starting..." : "Start Season"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}