"use client";

import { useEffect, useRef, useState } from "react";
import { Download, X, Loader2, Copy, Check } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  filename: string;
  title: string;
  /** The card content to render — should be a styled div */
  children: React.ReactNode;
};

export function ShareCardModal({
  open,
  onClose,
  filename,
  title,
  children,
}: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  // Reset state when modal closes
  useEffect(() => {
    if (!open) {
      setCopied(false);
      setGenerating(false);
    }
  }, [open]);

  const generateCanvas = async (): Promise<HTMLCanvasElement | null> => {
    if (!cardRef.current) return null;
    const html2canvas = (await import("html2canvas")).default;
    return await html2canvas(cardRef.current, {
      backgroundColor: null,
      scale: 2, // 2x resolution for sharper image
      useCORS: true,
      logging: false,
    });
  };

  const handleDownload = async () => {
    setGenerating(true);
    try {
      const canvas = await generateCanvas();
      if (!canvas) return;
      const link = document.createElement("a");
      link.download = `${filename}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (e) {
      console.error("Download failed:", e);
      alert("Gagal generate gambar. Coba lagi.");
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async () => {
    setGenerating(true);
    try {
      const canvas = await generateCanvas();
      if (!canvas) return;
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ "image/png": blob }),
          ]);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (e) {
          console.error("Clipboard failed:", e);
          alert("Browser kamu gak support copy image. Gunakan Download aja.");
        } finally {
          setGenerating(false);
        }
      }, "image/png");
    } catch (e) {
      console.error(e);
      setGenerating(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md my-8 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview */}
        <div className="p-4 overflow-y-auto bg-bg-elevated">
          <div ref={cardRef} className="w-full">
            {children}
          </div>
          <p className="text-center text-xs text-neutral-500 mt-3">
            Preview — klik tombol di bawah buat download
          </p>
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-border flex gap-2">
          <button
            onClick={handleCopy}
            disabled={generating}
            className="btn-secondary flex-1"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-400" />
                Copied!
              </>
            ) : generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Image
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            disabled={generating}
            className="btn-primary flex-1"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}