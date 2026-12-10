"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  CloudUpload,
  Eye,
  FileText,
  Link as LinkIcon,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { createUniqueId } from "@/lib/cmsHelpers";
import { tryUploadToR2, uploadMediaFile } from "@/lib/uploadMedia";

const CHUNK_THRESHOLD_BYTES = 95 * 1024 * 1024;
const CHUNK_SIZE_BYTES = 20 * 1024 * 1024;

const emptyLesson = {
  id: "",
  title: "",
  videoSourceType: "cloudinary",
  cloudinaryPublicId: "",
  videoUrl: "",
  duration: "12:00",
  isFreePreview: false,
  resourceLabel: "",
  resourceUrl: "",
};

function formatDurationSeconds(seconds) {
  const total = Math.round(Number(seconds));
  if (!Number.isFinite(total) || total <= 0) return "";
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function LessonEditorModal(props) {
  if (!props.open) return null;
  return (
    <LessonEditorModalInner
      key={props.initialLesson?.id || `new-${props.moduleTitle}`}
      {...props}
    />
  );
}

function LessonEditorModalInner({
  initialLesson,
  moduleTitle,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() => {
    if (!initialLesson) return { ...emptyLesson };
    const merged = { ...emptyLesson, ...initialLesson };
    if (merged.videoSourceType !== "cloudinary" && merged.videoSourceType !== "url") {
      merged.videoSourceType = merged.cloudinaryPublicId ? "cloudinary" : "url";
    }
    return merged;
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadError, setUploadError] = useState("");
  const activeXhrRef = useRef(null);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && !uploading) {
        onClose?.();
      }
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [uploading, onClose]);

  const handleCancelUpload = () => {
    if (activeXhrRef.current) {
      activeXhrRef.current.abort();
      activeXhrRef.current = null;
    }
    setUploading(false);
    setUploadProgress(0);
    setUploadStatus("");
    setUploadError("Upload cancelled.");
  };

  const uploadSingleFormToCloudinary = (file, signData) => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signData.apiKey);
      formData.append("timestamp", String(signData.timestamp));
      formData.append("signature", signData.signature);
      formData.append("folder", signData.folder);

      const xhr = new XMLHttpRequest();
      activeXhrRef.current = xhr;
      xhr.open("POST", signData.uploadUrl, true);

      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable) {
          setUploadProgress(
            Math.min(99, Math.round((evt.loaded / evt.total) * 100))
          );
        }
      };

      xhr.onload = () => {
        let parsed = {};
        try {
          parsed = JSON.parse(xhr.responseText || "{}");
        } catch {
          parsed = {};
        }
        if (xhr.status >= 200 && xhr.status < 300 && parsed.secure_url) {
          resolve(parsed);
        } else {
          reject(
            new Error(
              parsed?.error?.message ||
                `Cloudinary upload failed (${xhr.status}).`
            )
          );
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error while uploading video to Cloudinary."));
      };

      xhr.send(formData);
    });
  };

  const uploadChunkedToCloudinary = async (file, signData) => {
    const uniqueUploadId = createUniqueId("cld-vid");
    const totalSize = file.size;
    let start = 0;
    let lastResponse = null;

    while (start < totalSize) {
      const end = Math.min(start + CHUNK_SIZE_BYTES, totalSize);
      const chunk = file.slice(start, end);

      const chunkResult = await new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append("file", chunk, file.name);
        formData.append("api_key", signData.apiKey);
        formData.append("timestamp", String(signData.timestamp));
        formData.append("signature", signData.signature);
        formData.append("folder", signData.folder);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", signData.uploadUrl, true);
        xhr.setRequestHeader("X-Unique-Upload-Id", uniqueUploadId);
        xhr.setRequestHeader(
          "Content-Range",
          `bytes ${start}-${end - 1}/${totalSize}`
        );

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable) {
            const uploadedBytes = start + evt.loaded;
            setUploadProgress(
              Math.min(99, Math.round((uploadedBytes / totalSize) * 100))
            );
          }
        };

        xhr.onload = () => {
          let parsed = {};
          try {
            parsed = JSON.parse(xhr.responseText || "{}");
          } catch {
            parsed = {};
          }
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(parsed);
          } else {
            reject(
              new Error(
                parsed?.error?.message ||
                  `Cloudinary chunk upload failed (${xhr.status}).`
              )
            );
          }
        };

        xhr.onerror = () => {
          reject(new Error("Network error during Cloudinary chunked upload."));
        };

        xhr.send(formData);
      });

      lastResponse = chunkResult;
      start = end;
    }

    if (!lastResponse?.secure_url) {
      throw new Error("Cloudinary did not return a permanent secure_url.");
    }
    return lastResponse;
  };

  const handleVideoFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploadStatus("Initializing cloud video upload...");
    setUploading(true);
    setUploadProgress(2);

    try {
      const currentUser = auth?.currentUser;
      if (!currentUser) {
        throw new Error("Admin login required to upload videos.");
      }
      const idToken = await currentUser.getIdToken();

      // 1. Prefer Cloudflare R2 presigned direct upload when configured
      setUploadStatus("Checking Cloudflare R2 storage...");
      const r2Result = await tryUploadToR2({
        file,
        kind: "videos",
        idToken,
        onProgress: setUploadProgress,
      });

      if (r2Result.configured) {
        setUploadProgress(100);
        setForm((prev) => ({
          ...prev,
          videoSourceType: "url",
          cloudinaryPublicId: "",
          videoUrl: r2Result.publicUrl,
        }));
        setUploadStatus(
          "Uploaded to Cloudflare R2 permanently! Click Add/Save Lesson to publish."
        );
        return;
      }

      // 2. Fall back to Cloudinary signed upload or local server storage
      setUploadStatus("Initializing Cloudinary video upload...");
      const initRes = await fetch("/api/cloudinary/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          action: "sign",
          title: form.title || file.name.replace(/\.[^/.]+$/, ""),
        }),
      });
      const initData = await initRes.json().catch(() => ({}));

      if (!initRes.ok) {
        throw new Error(
          initData.error || initData.message || "Could not initialize upload."
        );
      }

      if (initData.mode === "cloudinary-signed") {
        setUploadStatus("Uploading permanently to Cloudinary...");
        const result =
          file.size > CHUNK_THRESHOLD_BYTES
            ? await uploadChunkedToCloudinary(file, initData)
            : await uploadSingleFormToCloudinary(file, initData);

        setUploadProgress(100);
        const formattedDuration = formatDurationSeconds(result.duration);
        setForm((prev) => ({
          ...prev,
          videoSourceType: "cloudinary",
          cloudinaryPublicId: result.public_id || "",
          videoUrl: result.secure_url,
          duration:
            formattedDuration && (!prev.duration || prev.duration === "12:00")
              ? formattedDuration
              : prev.duration,
        }));
        setUploadStatus(
          "Uploaded to Cloudinary permanently! Click Add/Save Lesson to publish."
        );
      } else {
        setUploadStatus("Uploading permanently to local server storage...");
        const uploaded = await uploadMediaFile({
          file,
          kind: "videos",
          onProgress: setUploadProgress,
        });
        setUploadProgress(100);
        setForm((prev) => ({
          ...prev,
          videoSourceType: "url",
          cloudinaryPublicId: "",
          videoUrl: uploaded.url,
        }));
        setUploadStatus(
          "Video saved to local server storage! Click Add/Save Lesson to publish."
        );
      }
    } catch (err) {
      setUploadError(err?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      id: form.id || createUniqueId("les"),
      title: form.title.trim(),
      cloudinaryPublicId: String(form.cloudinaryPublicId || "").trim(),
      videoUrl: String(form.videoUrl || "").trim(),
      duration: form.duration.trim() || "10:00",
      resourceLabel: form.resourceLabel.trim(),
      resourceUrl: form.resourceUrl.trim(),
    };
    delete payload.previewBlobUrl;
    onSave(payload);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => {
        if (!uploading) onClose?.();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cb-pane-float max-h-[92vh] w-full max-w-xl overflow-y-auto p-6"
      >
        <div className="flex items-center justify-between border-b border-[var(--cb-line)] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
              {moduleTitle}
            </p>
            <h2 className="mt-0.5 text-lg font-extrabold text-[var(--cb-text)]">
              {initialLesson ? "Edit Video Lesson" : "Add Video Lesson"}
            </h2>
          </div>
          <button
            type="button"
            disabled={uploading}
            onClick={onClose}
            className="cb-btn cb-btn-ghost p-2 disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
              Lesson Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Structuring High-Converting Ad Hooks"
              className="cb-input w-full"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-[var(--cb-text)]">
              Video Source (Cloudinary Upload or Direct Video URL)
            </label>
            <div className="grid grid-cols-2 gap-2 border-b border-[var(--cb-line)] pb-3">
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, videoSourceType: "cloudinary" })
                }
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors ${
                  form.videoSourceType === "cloudinary"
                    ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                    : "text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
                }`}
              >
                <CloudUpload className="h-3.5 w-3.5" />
                <span>Cloudinary Upload</span>
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, videoSourceType: "url" })}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-colors ${
                  form.videoSourceType === "url"
                    ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]"
                    : "text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
                }`}
              >
                <LinkIcon className="h-3.5 w-3.5" />
                <span>MP4 / Video URL</span>
              </button>
            </div>

            {form.videoSourceType === "cloudinary" && (
              <div className="mt-3 border-b border-dashed border-[var(--cb-line)] pb-4">
                <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                  <div className="flex items-center gap-3">
                    <Video className="h-5 w-5 shrink-0 text-[var(--cb-primary)]" />
                    <div>
                      <p className="text-xs font-bold text-[var(--cb-text)]">
                        Upload Video to Cloud Storage (.mp4, .mov, .webm)
                      </p>
                      <p className="text-[11px] text-[var(--cb-muted)]">
                        Uses Cloudflare R2 (when configured) or Cloudinary CDN,
                        with local server fallback in offline dev.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {uploading && activeXhrRef.current && (
                      <button
                        type="button"
                        onClick={handleCancelUpload}
                        className="cb-btn cb-btn-ghost px-3 py-2 text-xs font-bold text-[var(--cb-down)]"
                      >
                        Cancel Upload
                      </button>
                    )}
                    <label className="cb-btn cb-btn-ghost cursor-pointer px-3.5 py-2 text-xs font-bold">
                      <span>{uploading ? "Uploading..." : "Choose Video"}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/quicktime,video/webm,video/*"
                        disabled={uploading}
                        onChange={handleVideoFileSelect}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {(uploading || uploadProgress > 0) && (
                  <div className="mt-3 space-y-1.5">
                    <div className="flex justify-between text-[11px] text-[var(--cb-muted)]">
                      <span>{uploadStatus}</span>
                      <span className="cb-tabular font-mono font-bold text-[var(--cb-primary)]">
                        {uploadProgress}%
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--cb-float)]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[var(--cb-primary)] to-[var(--cb-warn)] transition-all duration-150"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {uploadError && (
                  <p className="mt-2 text-xs font-medium text-[var(--cb-down)]">
                    {uploadError}
                  </p>
                )}
                {!uploading && uploadProgress === 100 && !uploadError && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[var(--cb-up)]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{uploadStatus}</span>
                  </p>
                )}
              </div>
            )}

            {form.videoSourceType === "cloudinary" ? (
              <div className="mt-3 space-y-2.5">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="block text-[11px] font-semibold text-[var(--cb-muted)]">
                      Cloudinary Permanent Video URL (`secure_url`)
                    </label>
                    {(form.videoUrl || form.cloudinaryPublicId) && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            videoUrl: "",
                            cloudinaryPublicId: "",
                          }))
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--cb-down)] hover:underline"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Clear Video</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={form.videoUrl}
                    onChange={(e) =>
                      setForm({ ...form, videoUrl: e.target.value })
                    }
                    placeholder="Auto-filled after uploading to Cloudinary (https://res.cloudinary.com/...)"
                    className="cb-input w-full px-3.5 py-2 text-xs"
                  />
                </div>
                {form.cloudinaryPublicId && (
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
                      Cloudinary Public ID
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={form.cloudinaryPublicId}
                      className="cb-input w-full px-3.5 py-2 font-mono text-[11px] opacity-80"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-3">
                <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
                  Direct Video URL (.mp4, .mov, .webm, or YouTube)
                </label>
                <input
                  type="text"
                  value={form.videoUrl}
                  onChange={(e) => {
                    const nextUrl = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      videoUrl: nextUrl,
                      cloudinaryPublicId: nextUrl.includes("res.cloudinary.com/")
                        ? prev.cloudinaryPublicId
                        : "",
                    }));
                  }}
                  placeholder="https://res.cloudinary.com/... or https://www.youtube.com/watch?v=... or .mp4"
                  className="cb-input w-full px-3.5 py-2 text-xs"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                Video Duration
              </label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 16:40"
                className="cb-input cb-tabular w-full"
              />
            </div>

            <label className="mt-5 flex cursor-pointer items-center justify-between border-b border-[var(--cb-line)] py-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cb-text)]">
                <Eye className="h-4 w-4 text-[var(--cb-warn)]" />
                Free Preview
              </span>
              <input
                type="checkbox"
                checked={form.isFreePreview}
                onChange={(e) =>
                  setForm({ ...form, isFreePreview: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--cb-warn)]"
              />
            </label>
          </div>

          <div className="border-t border-[var(--cb-line)] pt-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--cb-text)]">
              <FileText className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
              <span>Downloadable Resource / PDF (Optional)</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={form.resourceLabel}
                onChange={(e) =>
                  setForm({ ...form, resourceLabel: e.target.value })
                }
                placeholder="Label (e.g. Prompt Sheet PDF)"
                className="cb-input px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={form.resourceUrl}
                onChange={(e) =>
                  setForm({ ...form, resourceUrl: e.target.value })
                }
                placeholder="https://...pdf"
                className="cb-input px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-[var(--cb-line)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cb-btn cb-btn-ghost px-4 py-2.5 text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="cb-btn cb-btn-primary px-5 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              {initialLesson ? "Save Lesson" : "Add Lesson"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
