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

const defaultCoverById = Object.fromEntries(
  careerPathsData.map((item) => [item.id, item.imageUrl])
);

const accentBadgeClass = {
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  purple: "bg-purple-50 text-purple-700 border-purple-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  sky: "bg-sky-50 text-sky-700 border-sky-200",
};

function CareerPathEditorCard({ career, saving, onSave }) {
  const [form, setForm] = useState(() => ({
    ...career,
    imageUrl: career.imageUrl || defaultCoverById[career.id] || "",
    skillsText: (career.skills || []).join(", "),
  }));
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile({ file, kind: "images" });
      setForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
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
      className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs"
    >
      {/* Live 16:9 Cover Preview */}
      <div className="relative h-40 w-full overflow-hidden border-b border-slate-200/80 bg-slate-100">
        {form.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={form.imageUrl}
            alt={form.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            <ImageIcon className="h-8 w-8" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-slate-900/15" />
        <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
          <span className="rounded-lg bg-white/95 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-700 shadow-xs">
            {career.id}
          </span>
          <span
            className={`rounded-full border px-3 py-1 text-[11px] font-bold shadow-xs ${badgeStyle}`}
          >
            {form.demandTag}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col space-y-4 p-5 sm:p-6">
        {/* Career Path Cover Image Controls */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-800">
            Career Path Cover Image (URL or Direct Upload)
          </label>
          <input
            type="text"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://... or /images/careers/video-editor.jpg"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Default Visual</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Career Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Demand Badge
            </label>
            <input
              type="text"
              required
              value={form.demandTag}
              onChange={(e) => setForm({ ...form, demandTag: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Potential Trajectory
            </label>
            <input
              type="text"
              required
              value={form.earningRange}
              onChange={(e) =>
                setForm({ ...form, earningRange: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Skill Tags (comma separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Description
          </label>
          <textarea
            rows={2}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="mt-auto border-t border-slate-200/80 pt-4">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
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
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
            <Briefcase className="h-3.5 w-3.5" />
            <span>Homepage Career Cards</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Career Path Cover Images &amp; Details
          </h1>
          <p className="mt-1 text-sm text-slate-600">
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
            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-100"
          >
            <Database className="h-4 w-4" />
            <span>Seed Career Paths to Firestore</span>
          </button>
        )}
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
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

