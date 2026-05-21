import { createClient } from "@/lib/supabase/server";
import { PlayersPageContent } from "@/components/PlayersPageContent";
import type { Player } from "@/types";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const supabase = createClient();

  const { data: players } = await supabase
    .from("players")
    .select("*")
    .order("name");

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

  return (
    <PlayersPageContent
      players={(players ?? []) as Player[]}
      isAdmin={isAdmin}
    />
  );
}