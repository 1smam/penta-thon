"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

export function DeletePlayerButton({
  playerId,
  playerName,
}: {
  playerId: string;
  playerName: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const { error } = await supabase.from("players").delete().eq("id", playerId);
    setLoading(false);
    if (error) {
      alert("Gagal hapus: " + error.message);
      return;
    }
    router.push("/players");
    router.refresh();
  };

  if (confirming) {
    return (
      <div className="flex flex-col sm:flex-row gap-2 items-end">
        <p className="text-xs text-red-300 sm:max-w-[180px]">
          Hapus <b>{playerName}</b>? Semua match participation juga kehapus.
        </p>
        <div className="flex gap-1">
          <button
            onClick={() => setConfirming(false)}
            className="btn-secondary text-xs px-2 py-1"
          >
            Batal
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="btn-danger text-xs px-2 py-1"
          >
            {loading ? "..." : "Ya, hapus"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="btn-ghost text-red-400 hover:bg-red-900/20"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
