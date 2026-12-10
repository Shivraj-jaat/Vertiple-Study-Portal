"use client";

import { useEffect, useState } from "react";
import { BookOpen, Check, Image as ImageIcon, Upload, X } from "lucide-react";
import { slugifyId } from "@/lib/cmsHelpers";
import { uploadMediaFile } from "@/lib/uploadMedia";
import SafeImage from "@/components/shared/SafeImage";

const languageOptions = [
  "English",
  "Hindi",
  "Hinglish",
  "Marathi",
  "Tamil",
  "Telugu",
];

const levelOptions = ["Beginner", "Intermediate", "Advanced"];

const emptyCourse = {
  id: "",
  title: "",
  description: "",
  thumbnail: "",
  instructor: "",
  language: "Hinglish",
  duration: "6h 00m",
  level: "Beginner",
  assignedPackages: [],
  published: true,
};

export default function CourseFormModal(props) {
  if (!props.open) return null;
  return (
    <CourseFormModalInner
      key={props.initialCourse?.id || "new-course"}
      {...props}
    />
  );
}

function CourseFormModalInner({
  initialCourse,
  packageCategories,
  saving,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() =>
    initialCourse
      ? {
          ...emptyCourse,
          ...initialCourse,
          assignedPackages: [...(initialCourse.assignedPackages || [])],
        }
      : emptyCourse
  );

  const togglePackage = (pkgId) => {
    setForm((prev) => {
      const exists = prev.assignedPackages.includes(pkgId);
      return {
        ...prev,
        assignedPackages: exists
          ? prev.assignedPackages.filter((id) => id !== pkgId)
          : [...prev.assignedPackages, pkgId],
      };
    });
  };

  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [thumbError, setThumbError] = useState("");

  const handleLocalThumbnailPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbError("");
    setUploadingThumb(true);
    try {
      const uploaded = await uploadMediaFile({ file, kind: "images" });
      setForm((prev) => ({ ...prev, thumbnail: uploaded.url }));
    } catch (err) {
      setThumbError(err?.message || "Failed to upload thumbnail image.");
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...(initialCourse || {}),
      id: form.id || slugifyId(form.title, "course"),
      title: form.title.trim(),
      description: form.description.trim(),
      thumbnail: form.thumbnail.trim(),
      instructor: form.instructor.trim() || "Vertiple Faculty",
      language: form.language,
      duration: form.duration.trim() || "4h 00m",
      level: form.level,
      assignedPackages: form.assignedPackages,
      published: Boolean(form.published),
      modules: initialCourse?.modules || [],
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onSave(payload);
  };

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cb-pane-float max-h-[92vh] w-full max-w-2xl overflow-y-auto p-6 sm:p-7"
      >
        <div className="flex items-center justify-between border-b border-[var(--cb-line)] pb-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[var(--cb-primary)]" />
            <div>
              <h2 className="text-lg font-extrabold text-[var(--cb-text)]">
                {initialCourse ? "Edit Course Details" : "Create New Course"}
              </h2>
              <p className="text-xs text-[var(--cb-muted)]">
                Assign tiers, instructor details &amp; publish status.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cb-btn cb-btn-ghost p-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
              Course Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Meta & Google Performance Ads Blueprint"
              className="cb-input w-full"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
              Course Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe what students will master and build in this course..."
              className="cb-input w-full"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
              Thumbnail Image URL or Local Image Preview
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="cb-well flex h-18 w-28 shrink-0 items-center justify-center overflow-hidden">
                <SafeImage
                  src={form.thumbnail}
                  alt="Course thumbnail preview"
                  className="h-full w-full object-cover"
                  onLoadError={() =>
                    setThumbError(
                      "Could not preview that image URL. Try re-uploading to Cloudinary."
                    )
                  }
                  fallback={
                    <ImageIcon className="h-6 w-6 text-[var(--cb-muted)]" />
                  }
                />
              </div>
              <div className="flex flex-1 flex-col gap-2">
                <input
                  type="text"
                  value={form.thumbnail}
                  onChange={(e) =>
                    setForm({ ...form, thumbnail: e.target.value })
                  }
                  placeholder="https://res.cloudinary.com/... or Firebase Storage URL"
                  className="cb-input w-full px-3.5 py-2 text-xs"
                />
                <label className="cb-btn cb-btn-ghost w-fit cursor-pointer px-3 py-1.5 text-[11px] font-semibold">
                  <Upload className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
                  <span>
                    {uploadingThumb ? "Uploading Image..." : "Upload Image File"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingThumb}
                    onChange={handleLocalThumbnailPick}
                    className="hidden"
                  />
                </label>
                {thumbError && (
                  <p className="text-[11px] font-medium text-[var(--cb-down)]">
                    {thumbError}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                Instructor Name *
              </label>
              <input
                type="text"
                required
                value={form.instructor}
                onChange={(e) =>
                  setForm({ ...form, instructor: e.target.value })
                }
                placeholder="e.g. Aarav Mehta"
                className="cb-input w-full"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                Language
              </label>
              <select
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value })}
                className="cb-input w-full"
              >
                {languageOptions.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                Estimated Total Duration
              </label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 10h 30m"
                className="cb-input cb-tabular w-full"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                Skill Level
              </label>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="cb-input w-full"
              >
                {levelOptions.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="border-t border-[var(--cb-line)] pt-4">
            <label className="mb-2 block text-xs font-semibold text-[var(--cb-text)]">
              Assigned Package Tier(s) (Multi-select where this course unlocks)
            </label>
            <div className="space-y-3">
              {packageCategories.map((cat) => (
                <div key={cat.id}>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--cb-muted)]">
                    {cat.label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {cat.packages.map((pkg) => {
                      const active = form.assignedPackages.includes(pkg.id);
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => togglePackage(pkg.id)}
                          className={`cb-btn px-3 py-1.5 text-xs font-semibold ${
                            active ? "cb-btn-ink" : "cb-btn-ghost"
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                          <span>{pkg.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between border-t border-[var(--cb-line)] pt-4">
            <div>
              <p className="text-sm font-bold text-[var(--cb-text)]">
                Publish Course Immediately
              </p>
              <p className="text-xs text-[var(--cb-muted)]">
                Published courses appear on package previews on the homepage.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) =>
                setForm({ ...form, published: e.target.checked })
              }
              className="h-5 w-5 accent-[var(--cb-up)]"
            />
          </label>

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
              disabled={saving}
              className="cb-btn cb-btn-primary px-6 py-2.5 text-sm font-bold disabled:opacity-60"
            >
              {saving
                ? "Saving..."
                : initialCourse
                  ? "Save Course Details"
                  : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
