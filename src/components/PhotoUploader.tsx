"use client";

import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  compressImage,
  validateImageFile,
  generatePhotoPath,
  formatBytes,
} from "@/lib/image-utils";
import { Upload, X, Loader2, ImagePlus, AlertCircle } from "lucide-react";

interface Props {
  matchId: string;
  currentPhotoCount: number;
  onUploadComplete?: () => void;
}

type UploadState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "compressing" }
  | { status: "uploading" }
  | { status: "success" }
  | { status: "error"; message: string };

const MAX_PHOTOS_PER_MATCH = 10;

export function PhotoUploader({
  matchId,
  currentPhotoCount,
  onUploadComplete,
}: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploaderName, setUploaderName] = useState("");
  const [caption, setCaption] = useState("");
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isMatchFull = currentPhotoCount >= MAX_PHOTOS_PER_MATCH;

  const handleFileSelect = (selectedFile: File) => {
    const error = validateImageFile(selectedFile);
    if (error) {
      setState({ status: "error", message: error });
      return;
    }
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setState({ status: "idle" });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFileSelect(f);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFileSelect(f);
  };

  const resetForm = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setCaption("");
    setState({ status: "idle" });
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      // 1. Rate limit check
      setState({ status: "checking" });
      const rateRes = await fetch("/api/photos/rate-check", { method: "POST" });
      const rateData = await rateRes.json();

      if (!rateData.allowed) {
        const mins = Math.ceil((rateData.retry_after_seconds || 0) / 60);
        setState({
          status: "error",
          message: `Kamu udah upload ${rateData.count_last_hour} foto dalam 1 jam terakhir. Coba lagi ~${mins} menit lagi.`,
        });
        return;
      }

      // 2. Compress
      setState({ status: "compressing" });
      const compressed = await compressImage(file);

      // 3. Upload ke Supabase Storage
      setState({ status: "uploading" });
      const supabase = createClient();
      const storagePath = generatePhotoPath(matchId, file.name);

      const { error: uploadError } = await supabase.storage
        .from("match-photos")
        .upload(storagePath, compressed.blob, {
          contentType: "image/jpeg",
          cacheControl: "31536000",
          upsert: false,
        });

      if (uploadError) {
        throw new Error("Upload gagal: " + uploadError.message);
      }

      // 4. Insert row ke match_photos
      const { error: insertError } = await supabase.from("match_photos").insert({
        match_id: matchId,
        storage_path: storagePath,
        caption: caption.trim() || null,
        uploader_name: uploaderName.trim() || "Anonymous",
        uploader_ip: rateData.ip_hash,
        file_size_bytes: compressed.compressedSize,
        width: compressed.width,
        height: compressed.height,
      });

      if (insertError) {
        // Rollback: hapus file yang udah ke-upload
        await supabase.storage.from("match-photos").remove([storagePath]);
        throw new Error("Gagal simpan metadata: " + insertError.message);
      }

      // 5. Success
      setState({ status: "success" });
      setTimeout(() => {
        resetForm();
        onUploadComplete?.();
      }, 1500);
    } catch (err: any) {
      setState({ status: "error", message: err.message || "Terjadi error" });
    }
  };

  const isBusy =
    state.status === "checking" ||
    state.status === "compressing" ||
    state.status === "uploading";

  if (isMatchFull) {
    return (
      <div className="card p-6 text-center">
        <AlertCircle className="w-8 h-8 text-neutral-500 mx-auto mb-2" />
        <p className="text-sm text-neutral-400">
          Match ini udah punya {MAX_PHOTOS_PER_MATCH} foto (maksimum).
        </p>
        <p className="text-xs text-neutral-500 mt-1">
          Admin bisa hapus foto lama buat bikin ruang.
        </p>
      </div>
    );
  }

  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Upload Foto</h3>
        <span className="text-xs text-neutral-500">
          {currentPhotoCount}/{MAX_PHOTOS_PER_MATCH} slot terpakai
        </span>
      </div>

      {!previewUrl ? (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`
            flex flex-col items-center justify-center
            border-2 border-dashed rounded-lg
            p-6 cursor-pointer transition-colors
            ${
              isDragging
                ? "border-accent bg-accent/5"
                : "border-neutral-700 hover:border-neutral-600"
            }
          `}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleInputChange}
            className="hidden"
          />
          <ImagePlus className="w-8 h-8 text-neutral-500 mb-2" />
          <p className="text-sm text-neutral-300">
            Tap buat pilih foto atau drag & drop
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            JPG, PNG, WebP · max 15MB · auto-compress
          </p>
        </label>
      ) : (
        <div className="space-y-3">
          <div className="relative rounded-lg overflow-hidden bg-neutral-900">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full max-h-64 object-contain"
            />
            {!isBusy && state.status !== "success" && (
              <button
                onClick={resetForm}
                className="absolute top-2 right-2 bg-black/70 rounded-full p-1.5 hover:bg-black"
                aria-label="Ganti foto"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            )}
            {file && (
              <p className="absolute bottom-2 left-2 text-xs bg-black/70 px-2 py-1 rounded text-white">
                {formatBytes(file.size)}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2">
            <input
              type="text"
              value={uploaderName}
              onChange={(e) => setUploaderName(e.target.value)}
              placeholder="Nama kamu (opsional)"
              maxLength={40}
              disabled={isBusy}
              className="input text-sm"
            />
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption (opsional)"
              maxLength={120}
              disabled={isBusy}
              className="input text-sm"
            />
          </div>

          <button
            onClick={handleUpload}
            disabled={isBusy || state.status === "success"}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {state.status === "checking" && (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Cek kuota upload...
              </>
            )}
            {state.status === "compressing" && (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Kompres gambar...
              </>
            )}
            {state.status === "uploading" && (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Upload...
              </>
            )}
            {state.status === "success" && <>✓ Berhasil!</>}
            {(state.status === "idle" || state.status === "error") && (
              <>
                <Upload className="w-4 h-4" />
                Upload Foto
              </>
            )}
          </button>
        </div>
      )}

      {state.status === "error" && (
        <div className="flex items-start gap-2 p-3 bg-red-900/20 border border-red-900/40 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-300">{state.message}</p>
        </div>
      )}

      <p className="text-[10px] text-neutral-600 leading-relaxed">
        Max 5 upload/jam per IP. Foto jadi arsip publik match. Admin bisa hapus foto yang gak pantas.
      </p>
    </div>
  );
}
