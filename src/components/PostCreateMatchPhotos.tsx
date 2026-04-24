"use client";

import { useState } from "react";
import { PhotoUploader } from "./PhotoUploader";
import { PhotoGallery, type MatchPhoto } from "./PhotoGallery";
import { createClient } from "@/lib/supabase/client";
import { Camera, Check, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Props {
  matchId: string;
  onDone?: () => void;
}

/**
 * Dipake di step terakhir form Create Match (setelah match berhasil di-insert).
 * User bisa upload foto langsung atau skip dan balik ke match list.
 */
export function PostCreateMatchPhotos({ matchId, onDone }: Props) {
  const [photos, setPhotos] = useState<MatchPhoto[]>([]);

  const refreshPhotos = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("match_photos")
      .select("id, storage_path, caption, uploader_name, uploaded_at, width, height")
      .eq("match_id", matchId)
      .order("uploaded_at", { ascending: false });

    if (data) setPhotos(data);
  };

  return (
    <div className="space-y-4">
      {/* Success banner */}
      <div className="card p-4 flex items-start gap-3 bg-green-900/10 border-green-900/40">
        <div className="bg-green-900/40 rounded-full p-1.5 mt-0.5">
          <Check className="w-4 h-4 text-green-400" />
        </div>
        <div className="flex-1">
          <p className="font-semibold text-sm text-green-200">Match berhasil dibuat!</p>
          <p className="text-xs text-green-300/70 mt-0.5">
            Mau tambahin foto dokumentasi sekalian? Atau skip, bisa upload nanti di halaman detail.
          </p>
        </div>
      </div>

      {/* Uploaded photos preview */}
      {photos.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-neutral-400 flex items-center gap-1">
            <Camera className="w-3 h-3" />
            {photos.length} foto di-upload
          </p>
          <PhotoGallery photos={photos} isAdmin={false} />
        </div>
      )}

      {/* Uploader */}
      <PhotoUploader
        matchId={matchId}
        currentPhotoCount={photos.length}
        onUploadComplete={refreshPhotos}
      />

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-2 pt-2">
        <Link
          href={`/matches/${matchId}`}
          className="btn-primary flex-1 flex items-center justify-center gap-2"
        >
          Lihat Match
          <ArrowRight className="w-4 h-4" />
        </Link>
        <button onClick={onDone} className="btn-secondary flex-1">
          {photos.length > 0 ? "Selesai" : "Skip foto"}
        </button>
      </div>
    </div>
  );
}
