"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AlertTriangle, X } from "lucide-react";

export function EndSeasonButton({ activeSeasonName }: { activeSeasonName: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isConfirmed = confirmText === activeSeasonName;

  const handleEnd = async () => {
    if (!isConfirmed || !newName.trim()) return;
    
    setLoading(true);
    setError(null);

    const { error } = await supabase.rpc("end_season_and_start_new", {
      new_season_name: newName.trim(),
    });

    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }

    setOpen(false);
    setConfirmText("");
    setNewName("");
    router.refresh();
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-danger text-sm">
        <AlertTriangle className="w-4 h-4" />
        End Season & Start New
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => !loading && setOpen(false)}
        >
          <div
            className="card p-6 w-full max-w-md border-red-900/50"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <h2 className="font-semibold">End Current Season?</h2>
              </div>
              <button onClick={() => setOpen(false)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-neutral-300">
              <p>
                Lo bakal <b>mengakhiri "{activeSeasonName}"</b> dan mulai season baru.
              </p>
              <ul className="text-xs text-neutral-400 list-disc pl-5 space-y-1">
                <li>Leaderboard bakal reset ke 0</li>
                <li>Semua match "{activeSeasonName}" jadi arsip</li>
                <li>Match baru otomatis masuk ke season baru</li>
                <li>Aksi ini <b>tidak bisa di-undo</b> tanpa SQL manual</li>
              </ul>

              <div className="pt-2">
                <label className="label">
                  Nama season baru
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Contoh: Pentagon S3"
                  className="input"
                />
              </div>

              <div>
                <label className="label">
                  Ketik <b className="text-red-400">{activeSeasonName}</b> untuk konfirmasi
                </label>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  className="input"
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
                onClick={handleEnd}
                disabled={!isConfirmed || !newName.trim() || loading}
                className="btn-danger flex-1"
              >
                {loading ? "Processing..." : "End & Start New"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}