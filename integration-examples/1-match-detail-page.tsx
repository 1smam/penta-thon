// ============================================================
// INTEGRATION EXAMPLE: Match Detail Page
// File target: src/app/matches/[id]/page.tsx
//
// TAMBAHIN blok-blok ini ke page existing kamu, gak perlu rewrite semua.
// Bagian yang perlu ditambah ditandai "// [+] ADD THIS".
// ============================================================

import { createClient } from "@/lib/supabase/server";
import { MatchPhotosSection } from "@/components/MatchPhotosSection"; // [+] ADD THIS
// ... import existing lainnya

export default async function MatchDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  // ... query match existing kamu (participants, rounds, dll) ...

  // [+] ADD THIS — Fetch foto untuk match ini
  const { data: photos } = await supabase
    .from("match_photos")
    .select("id, storage_path, caption, uploader_name, uploaded_at, width, height")
    .eq("match_id", params.id)
    .order("uploaded_at", { ascending: false });

  // [+] ADD THIS — Cek apakah user sekarang admin (buat show/hide tombol delete)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  if (user?.email) {
    const { data: adminCheck } = await supabase
      .from("admins")
      .select("email")
      .eq("email", user.email)
      .maybeSingle();
    isAdmin = !!adminCheck;
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* ... header match existing ... */}
      {/* ... participants table existing ... */}
      {/* ... rounds breakdown existing ... */}

      {/* [+] ADD THIS — Section foto */}
      <MatchPhotosSection
        matchId={params.id}
        initialPhotos={photos || []}
        isAdmin={isAdmin}
      />
    </div>
  );
}
