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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Film className="h-3.5 w-3.5" />
              <span>Admin Video Preview</span>
              {lesson.duration && (
                <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                  {lesson.duration}
                </span>
              )}
            </div>
            <h3 className="mt-1 truncate text-base font-extrabold text-slate-900">
              {lesson.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video preview"
            className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          <VideoPlayer lesson={lesson} autoPlay />

          {lesson.resourceUrl && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
              <span className="text-slate-600">
                Attached Resource:{" "}
                <strong className="text-slate-900">
                  {lesson.resourceLabel || "Downloadable Material"}
                </strong>
              </span>
              <a
                href={lesson.resourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-700"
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
