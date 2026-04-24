"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PhotoUploader } from "./PhotoUploader";
import { PhotoGallery, type MatchPhoto } from "./PhotoGallery";
import { Camera, ChevronDown } from "lucide-react";

interface Props {
  matchId: string;
  initialPhotos: MatchPhoto[];
  isAdmin: boolean;
}

export function MatchPhotosSection({ matchId, initialPhotos, isAdmin }: Props) {
  const [photos, setPhotos] = useState<MatchPhoto[]>(initialPhotos);
  const [showUploader, setShowUploader] = useState(initialPhotos.length === 0);

  const refreshPhotos = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("match_photos")
      .select("id, storage_path, caption, uploader_name, uploaded_at, width, height")
      .eq("match_id", matchId)
      .order("uploaded_at", { ascending: false });

    if (data) setPhotos(data);
  };

  const handlePhotoDeleted = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold flex items-center gap-2">
          <Camera className="w-4 h-4" />
          Foto Dokumentasi
          {photos.length > 0 && (
            <span className="text-xs text-neutral-500 font-normal">
              ({photos.length})
            </span>
          )}
        </h2>
        {!showUploader && photos.length < 10 && (
          <button
            onClick={() => setShowUploader(true)}
            className="text-xs text-accent hover:underline flex items-center gap-1"
          >
            + Tambah foto
          </button>
        )}
      </div>

      <PhotoGallery
        photos={photos}
        isAdmin={isAdmin}
        onPhotoDeleted={handlePhotoDeleted}
      />

      {showUploader && (
        <div className="pt-2">
          <PhotoUploader
            matchId={matchId}
            currentPhotoCount={photos.length}
            onUploadComplete={refreshPhotos}
          />
          {photos.length > 0 && (
            <button
              onClick={() => setShowUploader(false)}
              className="btn-ghost text-xs w-full mt-2 flex items-center justify-center gap-1"
            >
              <ChevronDown className="w-3 h-3" />
              Tutup uploader
            </button>
          )}
        </div>
      )}
    </section>
  );
}
