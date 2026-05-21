import { createClient } from "@/lib/supabase/server";
import { AchievementContent } from "@/components/AchievementContent";
import type { Season } from "@/types";

export const dynamic = "force-dynamic";

export default async function AchievementsPage({
  searchParams,
}: {
  searchParams: { scope?: string; season?: string };
}) {
  const supabase = createClient();

  // Get all seasons
  const { data: seasonsData } = await supabase
    .from("seasons")
    .select("*")
    .order("started_at", { ascending: false });

  const seasons = (seasonsData ?? []) as Season[];
  const activeSeason = seasons.find((s) => s.is_active);

  const scope = searchParams.scope ?? "season";
  const selectedSeasonId =
    scope === "season"
      ? searchParams.season ?? activeSeason?.id ?? seasons[0]?.id ?? null
      : null;

  // Fetch all achievements in parallel
  const [
    highScore30,
    negativeSquad,
    winStreaks,
    bottomStreaks,
    centuryClub,
    veterans,
  ] = await Promise.all([
    supabase.rpc("ach_high_score_club", {
      min_score: 30,
      target_season: selectedSeasonId,
    }),
    supabase.rpc("ach_negative_squad", { target_season: selectedSeasonId }),
    supabase.rpc("ach_streak", {
      min_streak: 3,
      is_win: true,
      target_season: selectedSeasonId,
    }),
    supabase.rpc("ach_streak", {
      min_streak: 3,
      is_win: false,
      target_season: selectedSeasonId,
    }),
    supabase.rpc("ach_century_club", {
      min_points: 100,
      target_season: selectedSeasonId,
    }),
    supabase.rpc("ach_veteran", { target_season: selectedSeasonId }),
  ]);

  return (
    <AchievementContent
      scope={scope}
      seasons={seasons}
      selectedSeasonId={selectedSeasonId}
      data={{
        highScore: (highScore30.data ?? []) as any,
        negativeSquad: (negativeSquad.data ?? []) as any,
        winStreaks: (winStreaks.data ?? []) as any,
        bottomStreaks: (bottomStreaks.data ?? []) as any,
        centuryClub: (centuryClub.data ?? []) as any,
        veterans: (veterans.data ?? []) as any,
      }}
    />
  );
}