import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MatchPhotosSection } from "@/components/MatchPhotosSection";
import { Avatar } from "@/components/Avatar";
import { DeleteMatchButton } from "@/components/DeleteMatchButton";
import { formatDateTime, rankBadge } from "@/lib/utils";
import { ArrowLeft, MapPin, Calendar, StickyNote, Pencil } from "lucide-react";
import { ShareMatchButton } from "@/components/ShareMatchButton";

export const dynamic = "force-dynamic";

export default async function MatchDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  // Fetch match + participants
  const { data: match } = await supabase
    .from("matches")
    .select(
      "*, match_participants(id, rank, final_score, points, players(id, name, nickname, avatar_url)), seasons(name)"
    )
    .eq("id", params.id)
    .maybeSingle();

  if (!match) notFound();

  // Fetch photos untuk match ini
  const { data: photos } = await supabase
    .from("match_photos")
    .select("id, storage_path, caption, uploader_name, uploaded_at, width, height")
    .eq("match_id", params.id)
    .order("uploaded_at", { ascending: false });

  // Cek admin status (buat show/hide edit & delete photo)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user?.email) {
    const { data } = await supabase
      .from("admins")
      .select("email")
      .eq("email", user.email)
      .maybeSingle();
    isAdmin = !!data;
  }

  const participants = [...(match.match_participants ?? [])].sort(
    (a: any, b: any) => a.rank - b.rank
  );

  return (
    <div className="space-y-6">
      <Link
        href="/matches"
        className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Matches
      </Link>

      {/* Match info + results */}
      <div className="card p-5 md:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Match Detail</h1>
            <div className="flex flex-wrap gap-3 text-sm text-neutral-400 mt-2">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {formatDateTime(match.played_at)}
              </span>
              {match.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {match.location}
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-1 items-center">
            <ShareMatchButton
              match={{
                played_at: match.played_at,
                location: match.location,
                notes: match.notes,
                participants: participants.map((p: any) => ({
                  rank: p.rank,
                  final_score: p.final_score,
                  points: p.points,
                  player_name: p.players.name,
                })),
              }}
              seasonName={(match as any).seasons?.name}
            />
            {isAdmin && (
              <>
                <Link
                  href={`/matches/${match.id}/edit`}
                  className="btn-ghost text-neutral-300"
                >
                  <Pencil className="w-4 h-4" />
                </Link>
                <DeleteMatchButton matchId={match.id} />
              </>
            )}
          </div>
        </div>

        {match.notes && (
          <div className="p-3 bg-bg-elevated rounded-lg text-sm flex gap-2 mb-4">
            <StickyNote className="w-4 h-4 text-neutral-500 flex-shrink-0 mt-0.5" />
            <p className="text-neutral-300 italic">{match.notes}</p>
          </div>
        )}

        <h2 className="font-semibold mb-3">Results</h2>
        <div className="space-y-2">
          {participants.map((p: any) => (
            <Link
              key={p.id}
              href={`/players/${p.players.id}`}
              className="flex items-center gap-3 p-3 bg-bg-elevated hover:bg-border-subtle rounded-lg transition-colors"
            >
              <span className="w-10 text-center text-lg">
                {rankBadge(p.rank)}
              </span>
              <Avatar name={p.players.name} avatarUrl={p.players.avatar_url} />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{p.players.name}</p>
                {p.players.nickname && (
                  <p className="text-xs text-neutral-500">@{p.players.nickname}</p>
                )}
              </div>
              <div className="text-right">
                <p className="font-bold">{Number(p.final_score).toFixed(1)}</p>
                <p className="text-xs text-accent">+{p.points} pts</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Photos section */}
      <MatchPhotosSection
        matchId={match.id}
        initialPhotos={photos ?? []}
        isAdmin={isAdmin}
      />
    </div>
  );
}
