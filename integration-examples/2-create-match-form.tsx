// ============================================================
// INTEGRATION EXAMPLE: Form Create Match (Step Baru)
// File target: src/app/matches/new/page.tsx (atau wherever form create kamu)
//
// Ini contoh minimal — sesuaikan dengan state management form existing kamu.
// ============================================================

"use client";

import { useState } from "react";
import { PostCreateMatchPhotos } from "@/components/PostCreateMatchPhotos";
import { useRouter } from "next/navigation";

type Step = "pick-players" | "input-scores" | "confirm" | "photos";

export default function CreateMatchPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("pick-players");
  const [createdMatchId, setCreatedMatchId] = useState<string | null>(null);

  // ... state existing kamu (selectedPlayers, scores, dll) ...

  // Di step "confirm", setelah match berhasil di-insert:
  const handleConfirm = async () => {
    // ... existing logic insert match + participants ...
    // const { data: newMatch } = await supabase.from("matches").insert({...}).select().single();
    // await supabase.from("match_participants").insert([...]);

    const newMatchId = "xxx"; // ganti dengan newMatch.id dari response

    setCreatedMatchId(newMatchId);
    setStep("photos"); // 🎯 lompat ke step foto
  };

  // Step: Photos (step baru)
  if (step === "photos" && createdMatchId) {
    return (
      <div className="container max-w-xl mx-auto p-4">
        <h1 className="text-2xl font-bold mb-4">Foto Dokumentasi</h1>
        <PostCreateMatchPhotos
          matchId={createdMatchId}
          onDone={() => router.push(`/matches/${createdMatchId}`)}
        />
      </div>
    );
  }

  // ... render step existing kamu (pick-players, input-scores, confirm) ...
  return <div>Form create match existing...</div>;
}
