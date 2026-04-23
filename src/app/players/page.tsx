import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/Avatar";
import { EmptyState } from "@/components/EmptyState";
import { AddPlayerButton } from "@/components/AddPlayerButton";
import { Users } from "lucide-react";
import { formatDate } from "@/lib/utils";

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Players</h1>
          <p className="text-sm text-neutral-400 mt-1">
            Semua pemain yang terdaftar
          </p>
        </div>
        {isAdmin && <AddPlayerButton />}
      </div>

      {!players || players.length === 0 ? (
        <EmptyState
          icon={<Users className="w-12 h-12" />}
          title="Belum ada pemain"
          description="Tambahkan pemain pertamamu untuk mulai mencatat match."
          action={isAdmin ? <AddPlayerButton /> : null}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {players.map((player) => (
            <Link
              key={player.id}
              href={`/players/${player.id}`}
              className="card p-4 hover:border-accent/40 transition-colors flex items-center gap-3"
            >
              <Avatar name={player.name} avatarUrl={player.avatar_url} size="lg" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{player.name}</p>
                {player.nickname && (
                  <p className="text-xs text-neutral-400">@{player.nickname}</p>
                )}
                <p className="text-xs text-neutral-500 mt-1">
                  Joined {formatDate(player.created_at)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
