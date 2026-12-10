"use client";

import { useEffect } from "react";
import { ExternalLink, Film, X } from "lucide-react";
import VideoPlayer from "@/components/shared/VideoPlayer";

export default function VideoPreviewModal({ lesson, onClose }) {
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    if (lesson) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => document.removeEventListener("keydown", handleEsc);
  }, [lesson, onClose]);

  if (!lesson) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Preview ${lesson.title}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cb-pane-float w-full max-w-3xl overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[var(--cb-line)] px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
              <Film className="h-3.5 w-3.5" />
              <span>Admin Video Preview</span>
              {lesson.duration && (
                <span className="cb-tabular font-mono text-[11px] text-[var(--cb-muted)]">
                  • {lesson.duration}
                </span>
              )}
            </div>
            <h3 className="mt-1 truncate text-base font-extrabold text-[var(--cb-text)]">
              {lesson.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video preview"
            className="cb-btn cb-btn-ghost p-2"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <VideoPlayer
            lesson={lesson}
            autoPlay
            emptyHint="Upload a video to Cloudflare R2 / Cloudinary or paste a YouTube / .mp4 URL in the lesson editor."
          />

          {lesson.resourceUrl && (
            <div className="mt-4 flex items-center justify-between border-t border-[var(--cb-line)] pt-3 text-xs">
              <span className="text-[var(--cb-muted)]">
                Attached Resource:{" "}
                <strong className="text-[var(--cb-text)]">
                  {lesson.resourceLabel || "Downloadable Material"}
                </strong>
              </span>
              <a
                href={lesson.resourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[var(--cb-primary)] hover:underline"
              >
                <span>Open Link</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
