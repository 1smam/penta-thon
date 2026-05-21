"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { ShareCardModal } from "@/components/ShareCardModal";
import { LeaderboardCard } from "@/components/ShareCards";

type Props = {
  seasonName: string;
  topPlayers: {
    name: string;
    total_points: number;
    total_score: number;
    total_games: number;
  }[];
};

export function ShareLeaderboardButton({ seasonName, topPlayers }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="btn-secondary text-sm"
        title="Share Leaderboard"
      >
        <Share2 className="w-4 h-4" />
        Share
      </button>

      <ShareCardModal
        open={open}
        onClose={() => setOpen(false)}
        filename={`leaderboard-${seasonName.toLowerCase().replace(/\s+/g, "-")}`}
        title={`Share Leaderboard — ${seasonName}`}
      >
        <LeaderboardCard seasonName={seasonName} topPlayers={topPlayers} />
      </ShareCardModal>
    </>
  );
}