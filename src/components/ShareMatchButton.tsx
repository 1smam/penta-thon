"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { ShareCardModal } from "@/components/ShareCardModal";
import { MatchResultCard } from "@/components/ShareCards";

type Props = {
  match: {
    played_at: string;
    location: string | null;
    notes: string | null;
    participants: {
      rank: number;
      final_score: number;
      points: number;
      player_name: string;
    }[];
  };
  seasonName?: string;
};

export function ShareMatchButton({ match, seasonName }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-ghost text-neutral-300"
        title="Share Match"
      >
        <Share2 className="w-4 h-4" />
      </button>

      <ShareCardModal
        open={open}
        onClose={() => setOpen(false)}
        filename={`match-${match.played_at.slice(0, 10)}`}
        title="Share Match Result"
      >
        <MatchResultCard match={match} seasonName={seasonName} />
      </ShareCardModal>
    </>
  );
}