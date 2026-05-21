"use client";

import { useEffect, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { getLatestChangelog } from "@/lib/changelog";
import { formatDate } from "@/lib/utils";

const STORAGE_KEY = "pentathon_whatsnew_seen";

type Props = {
  forceOpen?: boolean;
  onClose?: () => void;
};

export function WhatsNewModal({ forceOpen, onClose }: Props) {
  const [open, setOpen] = useState(false);
  const latest = getLatestChangelog();

  useEffect(() => {
    if (forceOpen) {
      setOpen(true);
      return;
    }

    // Auto-open kalo user belum pernah liat versi ini
    const seen = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (seen !== latest.version) {
      // Delay sedikit biar gak nimpa initial page paint
      const t = setTimeout(() => setOpen(true), 400);
      return () => clearTimeout(t);
    }
  }, [forceOpen, latest.version]);

  const close = () => {
    setOpen(false);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, latest.version);
    }
    onClose?.();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={close}
    >
      <div
        className="card w-full max-w-lg my-8 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-border flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="font-bold text-lg">{latest.title}</h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                v{latest.version} • {formatDate(latest.date)}
              </p>
            </div>
          </div>
          <button
            onClick={close}
            className="text-neutral-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-3">
          {latest.items.map((item, i) => (
            <div
              key={i}
              className="flex gap-3 p-3 bg-bg-elevated rounded-lg"
            >
              <div className="text-2xl flex-shrink-0">{item.emoji}</div>
              <div className="min-w-0">
                <h3 className="font-semibold text-sm mb-1">{item.title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-border">
          <button onClick={close} className="btn-primary w-full">
            Got it, let&apos;s play! 🎮
          </button>
        </div>
      </div>
    </div>
  );
}