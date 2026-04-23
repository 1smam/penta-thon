import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NewMatchForm } from "@/components/NewMatchForm";
import type { Player } from "@/types";

export const dynamic = "force-dynamic";

export default async function NewMatchPage() {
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

  const { data: players } = await supabase
    .from("players")
    .select("*")
    .order("name");

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">New Match</h1>
        <p className="text-sm text-neutral-400 mt-1">
          Pilih pemain, input rank & score, selesai.
        </p>
      </div>

      <NewMatchForm players={(players ?? []) as Player[]} />
    </div>
  );
}
