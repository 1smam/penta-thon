"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { ShareCardModal } from "@/components/ShareCardModal";
import { SeasonRecapCard } from "@/components/ShareCards";

type Props = {
  seasonName: string;
  startedAt: string;
  endedAt: string | null;
  totalMatches: number;
  champion: { name: string; total_points: number } | null;
  topScorer: { name: string; total_score: number } | null;
  mostActive: { name: string; total_games: number } | null;
};

export function ShareSeasonRecapButton(props: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-secondary text-sm"
        title="Share Recap"
      >
        <Share2 className="w-4 h-4" />
        Recap
      </button>

      <ShareCardModal
        open={open}
        onClose={() => setOpen(false)}
        filename={`recap-${props.seasonName.toLowerCase().replace(/\s+/g, "-")}`}
        title={`Share Recap — ${props.seasonName}`}
      >
        <SeasonRecapCard {...props} />
      </ShareCardModal>
    </>
  );
}