/**
 * Compress image di client sebelum upload.
 * - Resize ke max 1920px (preserve aspect ratio)
 * - Convert ke JPEG quality 0.82
 * - Gak butuh external library
 */
export async function compressImage(
  file: File,
  options: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
  } = {}
): Promise<{
  blob: Blob;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
}> {
  const { maxWidth = 1920, maxHeight = 1920, quality = 0.82 } = options;

  const img = await fileToImage(file);
  const originalSize = file.size;

  let { width, height } = img;
  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context gak tersedia");

  // Background putih (buat handle transparan PNG)
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob gagal"))),
      "image/jpeg",
      quality
    );
  });

  URL.revokeObjectURL(img.src);

  return {
    blob,
    width,
    height,
    originalSize,
    compressedSize: blob.size,
  };
}

function fileToImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error("Gagal baca gambar. Format didukung: JPG, PNG, WebP"));
    img.src = URL.createObjectURL(file);
  });
}

export function validateImageFile(file: File): string | null {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    return "Format harus JPG, PNG, atau WebP";
  }
  if (file.size > 15 * 1024 * 1024) {
    return "File terlalu besar (max 15MB)";
  }
  return null;
}

export function generatePhotoPath(matchId: string, _originalName: string): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 8);
  return `${matchId}/${timestamp}-${random}.jpg`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
