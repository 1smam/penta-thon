"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { ChevronLeft, ChevronRight, X, Trash2, User, Calendar } from "lucide-react";

export interface MatchPhoto {
  id: string;
  storage_path: string;
  caption: string | null;
  uploader_name: string | null;
  uploaded_at: string;
  width: number | null;
  height: number | null;
}

interface Props {
  photos: MatchPhoto[];
  isAdmin: boolean;
  onPhotoDeleted?: (id: string) => void;
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;

function getPublicUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/match-photos/${path}`;
}

export function PhotoGallery({ photos, isAdmin, onPhotoDeleted }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (photos.length === 0) {
    return (
      <div className="card p-6 text-center">
        <p className="text-sm text-neutral-500">Belum ada foto untuk match ini.</p>
        <p className="text-xs text-neutral-600 mt-1">Jadilah yang pertama upload!</p>
      </div>
    );
  }

  return (
    <>
      {/* Grid — 2 kolom di mobile, 3 di tablet, 4 di desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            onClick={() => setLightboxIndex(idx)}
            className="relative aspect-square rounded-lg overflow-hidden bg-neutral-900 group"
          >
            <img
              src={getPublicUrl(photo.storage_path)}
              alt={photo.caption || `Foto ${idx + 1}`}
              loading="lazy"
              className="w-full h-full object-cover transition-transform group-hover:scale-105"
            />
            {photo.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                <p className="text-[10px] text-white truncate">{photo.caption}</p>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={photos}
          startIndex={lightboxIndex}
          isAdmin={isAdmin}
          onClose={() => setLightboxIndex(null)}
          onDelete={onPhotoDeleted}
        />
      )}
    </>
  );
}

// ============================================================
// Lightbox
// ============================================================

function Lightbox({
  photos,
  startIndex,
  isAdmin,
  onClose,
  onDelete,
}: {
  photos: MatchPhoto[];
  startIndex: number;
  isAdmin: boolean;
  onClose: () => void;
  onDelete?: (id: string) => void;
}) {
  const [index, setIndex] = useState(startIndex);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const photo = photos[index];

  const goNext = useCallback(() => {
    setIndex((i) => (i + 1) % photos.length);
    setConfirmDelete(false);
  }, [photos.length]);

  const goPrev = useCallback(() => {
    setIndex((i) => (i - 1 + photos.length) % photos.length);
    setConfirmDelete(false);
  }, [photos.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, goNext, goPrev]);

  // Touch swipe
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => setTouchStart(e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? goNext() : goPrev();
    }
    setTouchStart(null);
  };

  const handleDelete = async () => {
    if (!photo) return;
    setDeleting(true);
    const supabase = createClient();

    // Hapus file storage dulu
    const { error: storageErr } = await supabase.storage
      .from("match-photos")
      .remove([photo.storage_path]);

    if (storageErr) {
      alert("Gagal hapus file: " + storageErr.message);
      setDeleting(false);
      return;
    }

    // Hapus row DB
    const { error: dbErr } = await supabase
      .from("match_photos")
      .delete()
      .eq("id", photo.id);

    if (dbErr) {
      alert("Gagal hapus record: " + dbErr.message);
      setDeleting(false);
      return;
    }

    onDelete?.(photo.id);
    setDeleting(false);

    // Close lightbox kalau udah gak ada foto, atau ke foto sebelumnya
    if (photos.length === 1) {
      onClose();
    } else {
      setIndex((i) => Math.min(i, photos.length - 2));
      setConfirmDelete(false);
    }
  };

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 flex flex-col"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between p-3 text-white">
        <span className="text-sm">
          {index + 1} / {photos.length}
        </span>
        <div className="flex gap-2">
          {isAdmin && (
            <>
              {confirmDelete ? (
                <div className="flex gap-1">
                  <button
                    onClick={() => setConfirmDelete(false)}
                    disabled={deleting}
                    className="px-2 py-1 text-xs bg-neutral-700 rounded hover:bg-neutral-600"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="px-2 py-1 text-xs bg-red-600 rounded hover:bg-red-500 disabled:opacity-50"
                  >
                    {deleting ? "..." : "Ya, hapus"}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="p-2 rounded-full hover:bg-white/10"
                  aria-label="Hapus foto"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Image area */}
      <div className="flex-1 flex items-center justify-center relative px-2">
        {photos.length > 1 && (
          <button
            onClick={goPrev}
            className="hidden sm:flex absolute left-2 p-3 rounded-full bg-black/50 hover:bg-black/70 text-white z-10"
            aria-label="Sebelumnya"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <img
          src={getPublicUrl(photo.storage_path)}
          alt={photo.caption || `Foto ${index + 1}`}
          className="max-w-full max-h-full object-contain"
        />

        {photos.length > 1 && (
          <button
            onClick={goNext}
            className="hidden sm:flex absolute right-2 p-3 rounded-full bg-black/50 hover:bg-black/70 text-white z-10"
            aria-label="Selanjutnya"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom info */}
      <div className="p-4 text-white bg-gradient-to-t from-black/80 to-transparent">
        {photo.caption && <p className="text-sm mb-2">{photo.caption}</p>}
        <div className="flex flex-wrap gap-3 text-xs text-white/70">
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {photo.uploader_name || "Anonymous"}
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {new Date(photo.uploaded_at).toLocaleString("id-ID", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        </div>
      </div>
    </div>
  );
}
