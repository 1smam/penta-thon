import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EditMatchForm } from "@/components/EditMatchForm";
import type { Player } from "@/types";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EditMatchPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: adminRow } = await supabase
    .from("admins")
    .select("email")
    .eq("email", user.email!)
    .maybeSingle();

  if (!adminRow) {
    return (
      <div className="card p-8 text-center">
        <h1 className="text-lg font-semibold mb-2">Akses Ditolak</h1>
        <p className="text-sm text-neutral-400">
          Email kamu belum terdaftar sebagai admin.
        </p>
      </div>
    );
  }

  const [matchRes, playersRes] = await Promise.all([
    supabase
      .from("matches")
      .select(
        "*, match_participants(id, player_id, rank, final_score, points)"
      )
      .eq("id", params.id)
      .maybeSingle(),
    supabase.from("players").select("*").order("name"),
  ]);

  if (!matchRes.data) notFound();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href={`/matches/${params.id}`}
        className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Match Detail
      </Link>

      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Edit Match</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Update rank, score, lokasi, atau catatan.
        </p>
      </div>

      <EditMatchForm
        matchId={params.id}
        initialMatch={matchRes.data as any}
        players={(playersRes.data ?? []) as Player[]}
      />
    </div>
  );
}
