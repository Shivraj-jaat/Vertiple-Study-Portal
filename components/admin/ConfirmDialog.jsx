"use client";

import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmDialog({
  open,
  title = "Confirm Action",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = true,
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === "Escape" && !busy) {
        onCancel?.();
      }
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={() => !busy && onCancel?.()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cb-pane-float w-full max-w-md overflow-hidden p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle
              className={`h-5 w-5 shrink-0 ${
                destructive ? "text-[var(--cb-down)]" : "text-[var(--cb-warn)]"
              }`}
            />
            <h3 className="text-base font-extrabold text-[var(--cb-text)]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="cb-btn cb-btn-ghost h-9 w-9 p-0 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--cb-muted)]">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[var(--cb-line)] pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="cb-btn cb-btn-ghost px-4 py-2 text-xs font-semibold disabled:opacity-40"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`cb-btn px-4 py-2 text-xs font-bold disabled:opacity-50 ${
              destructive
                ? "bg-[var(--cb-down)] text-white hover:opacity-90"
                : "cb-btn-ink"
            }`}
          >
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
