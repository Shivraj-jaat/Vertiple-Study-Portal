"use client";

import { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Database,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Upload,
} from "lucide-react";
import { careerPathsData } from "@/data/siteData";
import { cloneData } from "@/lib/cmsHelpers";
import { uploadMediaFile } from "@/lib/uploadMedia";
import { useCmsStore } from "@/lib/useCmsStore";
import SafeImage from "@/components/shared/SafeImage";

const defaultCoverById = Object.fromEntries(
  careerPathsData.map((item) => [item.id, item.imageUrl])
);

const accentBadgeClass = {
  indigo: "cb-badge-primary",
  purple: "cb-badge-primary",
  rose: "cb-badge-down",
  amber: "cb-badge-warn",
  emerald: "cb-badge-up",
  sky: "cb-badge-primary",
};

function CareerPathEditorCard({ career, saving, onSave }) {
  const [form, setForm] = useState(() => ({
    ...career,
    imageUrl: career.imageUrl || defaultCoverById[career.id] || "",
    skillsText: (career.skills || []).join(", "),
  }));
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const uploaded = await uploadMediaFile({ file, kind: "images" });
      setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
    } catch (err) {
      setUploadError(err?.message || "Cover image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleResetDefault = () => {
    setForm((prev) => ({
      ...prev,
      imageUrl: defaultCoverById[career.id] || "/images/careers/video-editor.jpg",
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const skills = form.skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    onSave({
      ...career,
      title: form.title.trim(),
      demandTag: form.demandTag.trim(),
      earningRange: form.earningRange.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim() || defaultCoverById[career.id] || "",
      skills: skills.length > 0 ? skills : career.skills || [],
    });
  };

  const badgeStyle =
    accentBadgeClass[career.accentColor] || accentBadgeClass.indigo;

  return (
    <form
      onSubmit={handleSubmit}
      className="cb-pane flex flex-col overflow-hidden"
    >
      {/* Live 16:9 Cover Preview */}
      <div className="relative h-40 w-full overflow-hidden border-b border-[var(--cb-line)]">
        <SafeImage
          src={form.imageUrl}
          alt={form.title}
          className="h-full w-full object-cover"
          fallback={
            <div className="flex h-full items-center justify-center text-[var(--cb-muted)]">
              <ImageIcon className="h-8 w-8" />
            </div>
          }
        />
      </div>

      <div className="flex flex-1 flex-col space-y-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono font-semibold text-[var(--cb-muted)]">
            {career.id}
          </span>
          <span className={`font-bold ${badgeStyle.replace(/cb-badge-\w+/, "") || "text-[var(--cb-primary)]"}`}>
            {form.demandTag}
          </span>
        </div>
        {/* Career Path Cover Image Controls */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[var(--cb-text)]">
            Career Path Cover Image (URL or Direct Upload)
          </label>
          <input
            type="text"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://... or /images/careers/video-editor.jpg"
            className="cb-input w-full px-3.5 py-2 text-xs"
          />

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <label className="cb-btn cb-btn-ink cursor-pointer px-3 py-1.5 text-xs font-bold">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Optimizing..." : "Upload Cover Image"}</span>
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={handleResetDefault}
              className="cb-btn cb-btn-ghost px-3 py-1.5 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Default Visual</span>
            </button>
          </div>
          {uploadError && (
            <p className="mt-2 text-xs font-medium text-[var(--cb-down)]">
              {uploadError}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
              Career Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="cb-input w-full px-3 py-2 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
              Demand Badge
            </label>
            <input
              type="text"
              required
              value={form.demandTag}
              onChange={(e) => setForm({ ...form, demandTag: e.target.value })}
              className="cb-input w-full px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
              Potential Trajectory
            </label>
            <input
              type="text"
              required
              value={form.earningRange}
              onChange={(e) =>
                setForm({ ...form, earningRange: e.target.value })
              }
              className="cb-input cb-tabular w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
              Skill Tags (comma separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              className="cb-input w-full px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Description
          </label>
          <textarea
            rows={2}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="cb-input w-full px-3 py-2 text-xs leading-relaxed"
          />
        </div>

        <div className="mt-auto border-t border-[var(--cb-line)] pt-4">
          <button
            type="submit"
            disabled={saving || uploading}
            className="cb-btn cb-btn-primary w-full px-4 py-2.5 text-xs font-bold disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Saving to Firestore..." : "Save Career Path"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}

export default function AdminCareerPathsPage() {
  const { data, loading, saving, error, saveCmsData, seedStarterData } =
    useCmsStore();
  const [toast, setToast] = useState("");

  const careerPaths =
    data.careerPaths?.length > 0 ? data.careerPaths : careerPathsData;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleSaveCareer = async (updatedCareer) => {
    const nextList = cloneData(careerPaths).map((c) =>
      c.id === updatedCareer.id ? updatedCareer : c
    );
    const res = await saveCmsData({ ...data, careerPaths: nextList });
    if (res.ok) {
      showToast(`Saved cover image & details for "${updatedCareer.title}".`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
            <Briefcase className="h-3.5 w-3.5" />
            <span>Homepage Career Cards</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-[var(--cb-text)]">
            Career Path Cover Images &amp; Details
          </h1>
          <p className="mt-1 text-sm text-[var(--cb-muted)]">
            Upload custom 16:9 cover images or paste image URLs for the
            High-Growth Career Path cards stored in Firestore.
          </p>
        </div>

        {!loading && !data.firestoreHasCareerPaths && (
          <button
            type="button"
            disabled={saving}
            onClick={async () => {
              const res = await seedStarterData();
              if (res.ok) showToast("Seeded default career paths to Firestore!");
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-warn-soft)] px-4 py-2.5 text-sm font-bold text-[var(--cb-warn)] hover:brightness-105"
          >
            <Database className="h-4 w-4" />
            <span>Seed Career Paths to Firestore</span>
          </button>
        )}
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="cb-pane-float fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[var(--cb-up)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-3 text-sm font-medium text-[var(--cb-down)]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {careerPaths.map((career) => (
          <CareerPathEditorCard
            key={`${career.id}-${career.imageUrl || ""}`}
            career={career}
            saving={saving}
            onSave={handleSaveCareer}
          />
        ))}
      </div>
    </div>
  );
}

