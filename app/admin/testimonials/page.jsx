"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Database,
  GraduationCap,
  MessageSquareQuote,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { mentorsData, studentTestimonials } from "@/data/siteData";
import {
  cloneData,
  createUniqueId,
  getInitials,
} from "@/lib/cmsHelpers";
import { uploadMediaFile } from "@/lib/uploadMedia";
import { useCmsStore } from "@/lib/useCmsStore";
import SafeImage from "@/components/shared/SafeImage";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

const GRADIENT_OPTIONS = [
  { label: "Indigo → Purple → Rose", value: "from-indigo-500 via-purple-500 to-rose-500" },
  { label: "Rose → Pink → Amber", value: "from-rose-500 via-pink-500 to-amber-500" },
  { label: "Cyan → Indigo → Purple", value: "from-cyan-500 via-indigo-500 to-purple-500" },
  { label: "Amber → Orange → Rose", value: "from-amber-500 via-orange-500 to-rose-500" },
  { label: "Emerald → Teal → Indigo", value: "from-emerald-500 via-teal-500 to-indigo-500" },
];

function TestimonialEditorCard({ item, saving, onSave, onDelete }) {
  const [form, setForm] = useState(() => ({
    ...item,
    avatarUrl: item.avatarUrl || "",
    thumbnailUrl: item.thumbnailUrl || "",
    videoUrl: item.videoUrl || "",
    rating: item.rating || 5,
  }));
  const [uploadingField, setUploadingField] = useState("");
  const [uploadError, setUploadError] = useState("");

  const handleImagePick = async (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    setUploadError("");
    try {
      const uploaded = await uploadMediaFile({ file, kind: "images" });
      setForm((prev) => ({ ...prev, [field]: uploaded.url }));
    } catch (err) {
      setUploadError(err?.message || "Image upload failed. Please try again.");
    } finally {
      setUploadingField("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    onSave({
      ...form,
      name: trimmedName,
      initials: form.initials.trim() || getInitials(trimmedName),
      city: form.city.trim(),
      packageTaken: form.packageTaken.trim(),
      outcome: form.outcome.trim(),
      rating: Number(form.rating) || 5,
      quote: form.quote.trim(),
      videoTitle: form.videoTitle.trim() || `${trimmedName}'s Story`,
      videoDuration: form.videoDuration.trim() || "02:00",
      videoUrl: form.videoUrl.trim(),
      thumbnailUrl: form.thumbnailUrl.trim(),
      avatarUrl: form.avatarUrl.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="cb-pane flex flex-col space-y-4 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
        <div className="flex items-center gap-3">
          <SafeImage
            src={form.avatarUrl}
            alt={form.name}
            className="h-11 w-11 rounded-xl object-cover ring-1 ring-[var(--cb-line)]"
            fallback={
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--cb-primary)] to-[var(--cb-accent-2)] text-xs font-extrabold text-[var(--cb-on-primary)]">
                {form.initials || getInitials(form.name)}
              </div>
            }
          />
          <div>
            <h3 className="text-base font-extrabold text-[var(--cb-text)]">
              {form.name || "New Student Testimonial"}
            </h3>
            <p className="text-xs text-[var(--cb-muted)]">
              {form.packageTaken || "Package"} • {form.city || "City"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDelete(item)}
          title="Delete testimonial"
          className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] p-2 text-[var(--cb-down)] hover:brightness-105"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Student Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Kabir Verma"
            className="cb-input w-full px-3 py-2 text-sm font-semibold"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Initials
          </label>
          <input
            type="text"
            maxLength={3}
            value={form.initials}
            onChange={(e) =>
              setForm({ ...form, initials: e.target.value.toUpperCase() })
            }
            placeholder="KV"
            className="cb-input w-full px-3 py-2 text-sm font-semibold"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            City / Location *
          </label>
          <input
            type="text"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="e.g. Jaipur, Rajasthan"
            className="cb-input w-full px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Package Taken *
          </label>
          <input
            type="text"
            required
            value={form.packageTaken}
            onChange={(e) => setForm({ ...form, packageTaken: e.target.value })}
            placeholder="e.g. Creator Pro"
            className="cb-input w-full px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Outcome Badge *
          </label>
          <input
            type="text"
            required
            value={form.outcome}
            onChange={(e) => setForm({ ...form, outcome: e.target.value })}
            placeholder="e.g. Earned ₹68,000/mo via Video Editing"
            className="cb-input w-full px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Star Rating (1–5)
          </label>
          <div className="cb-input flex items-center gap-1 px-2.5 py-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setForm({ ...form, rating: num })}
                className="p-0.5"
              >
                <Star
                  className={`h-4 w-4 ${
                    num <= form.rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-[var(--cb-muted)] opacity-40"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
          Student Quote / Review *
        </label>
        <textarea
          rows={3}
          required
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          placeholder="Write the student's experience and results..."
          className="cb-input w-full px-3 py-2 text-xs leading-relaxed"
        />
      </div>

      <div className="cb-well space-y-3 p-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--cb-primary)]">
          <Video className="h-3.5 w-3.5" />
          <span>Video Story &amp; Media (Optional)</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
              Video Story Title
            </label>
            <input
              type="text"
              value={form.videoTitle}
              onChange={(e) => setForm({ ...form, videoTitle: e.target.value })}
              placeholder="e.g. How Kabir Landed 3 Retainer Clients"
              className="cb-input w-full px-3 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
              Duration
            </label>
            <input
              type="text"
              value={form.videoDuration}
              onChange={(e) =>
                setForm({ ...form, videoDuration: e.target.value })
              }
              placeholder="02:14"
              className="cb-input cb-tabular w-full px-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Video URL (YouTube, .mp4, or .m3u8)
          </label>
          <input
            type="text"
            value={form.videoUrl}
            onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=... or https://.../story.mp4"
            className="cb-input w-full px-3 py-1.5 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
              Video Thumbnail Image (URL or Upload)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.thumbnailUrl}
                onChange={(e) =>
                  setForm({ ...form, thumbnailUrl: e.target.value })
                }
                placeholder="https://... or upload"
                className="cb-input min-w-0 flex-1 px-3 py-1.5 text-xs"
              />
              <label className="cb-btn cb-btn-ink shrink-0 cursor-pointer px-2.5 py-1.5 text-[11px] font-bold">
                <Upload className="h-3 w-3" />
                <span>
                  {uploadingField === "thumbnailUrl" ? "..." : "Upload"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImagePick("thumbnailUrl", e)}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
              Student Avatar Photo (URL or Upload)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={form.avatarUrl}
                onChange={(e) =>
                  setForm({ ...form, avatarUrl: e.target.value })
                }
                placeholder="https://... or upload"
                className="cb-input min-w-0 flex-1 px-3 py-1.5 text-xs"
              />
              <label className="cb-btn cb-btn-ink shrink-0 cursor-pointer px-2.5 py-1.5 text-[11px] font-bold">
                <Upload className="h-3 w-3" />
                <span>
                  {uploadingField === "avatarUrl" ? "..." : "Upload"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImagePick("avatarUrl", e)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {uploadError && (
        <p className="text-xs font-medium text-[var(--cb-down)]">{uploadError}</p>
      )}

      <button
        type="submit"
        disabled={saving || Boolean(uploadingField)}
        className="cb-btn cb-btn-primary mt-auto w-full px-4 py-2.5 text-xs font-bold disabled:opacity-60"
      >
        <Save className="h-3.5 w-3.5" />
        <span>{saving ? "Saving..." : "Save Testimonial"}</span>
      </button>
    </form>
  );
}

function MentorEditorCard({ mentor, saving, onSave, onDelete }) {
  const [form, setForm] = useState(() => ({
    ...mentor,
    avatarUrl: mentor.avatarUrl || "",
    gradient: mentor.gradient || GRADIENT_OPTIONS[0].value,
  }));
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const uploaded = await uploadMediaFile({ file, kind: "images" });
      setForm((prev) => ({ ...prev, avatarUrl: uploaded.url }));
    } catch (err) {
      setUploadError(err?.message || "Avatar upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    onSave({
      ...form,
      name: trimmedName,
      initials: form.initials.trim() || getInitials(trimmedName),
      role: form.role.trim(),
      experience: form.experience.trim(),
      studentsMentored: form.studentsMentored.trim(),
      specialty: form.specialty.trim(),
      bio: form.bio.trim(),
      avatarUrl: form.avatarUrl.trim(),
      gradient: form.gradient,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="cb-pane flex flex-col space-y-4 p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
        <div className="flex items-center gap-3">
          <SafeImage
            src={form.avatarUrl}
            alt={form.name}
            className="h-12 w-12 rounded-2xl object-cover ring-1 ring-[var(--cb-line)]"
            fallback={
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${form.gradient} text-sm font-extrabold text-white`}
              >
                {form.initials || getInitials(form.name)}
              </div>
            }
          />
          <div>
            <h3 className="text-base font-extrabold text-[var(--cb-text)]">
              {form.name || "New Mentor"}
            </h3>
            <p className="text-xs font-medium text-[var(--cb-primary)]">
              {form.role || "Mentor Role"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDelete(mentor)}
          title="Delete mentor"
          className="rounded-xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] p-2 text-[var(--cb-down)] hover:brightness-105"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Mentor Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="cb-input w-full px-3 py-2 text-sm font-semibold"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Initials
          </label>
          <input
            type="text"
            maxLength={3}
            value={form.initials}
            onChange={(e) =>
              setForm({ ...form, initials: e.target.value.toUpperCase() })
            }
            className="cb-input w-full px-3 py-2 text-sm font-semibold"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Role / Title *
          </label>
          <input
            type="text"
            required
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="cb-input w-full px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Experience Label *
          </label>
          <input
            type="text"
            required
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            placeholder="e.g. 8+ Years | Ex-Growth Lead"
            className="cb-input w-full px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Specialty Tag *
          </label>
          <input
            type="text"
            required
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            className="cb-input w-full px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Students Mentored *
          </label>
          <input
            type="text"
            required
            value={form.studentsMentored}
            onChange={(e) =>
              setForm({ ...form, studentsMentored: e.target.value })
            }
            placeholder="e.g. 18,400+ Students"
            className="cb-input cb-tabular w-full px-3 py-2 text-xs"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
          Short Bio *
        </label>
        <textarea
          rows={2}
          required
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="cb-input w-full px-3 py-2 text-xs leading-relaxed"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Mentor Photo (URL or Upload)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              placeholder="https://... or upload"
              className="cb-input min-w-0 flex-1 px-3 py-1.5 text-xs"
            />
            <label className="cb-btn cb-btn-ink shrink-0 cursor-pointer px-2.5 py-1.5 text-[11px] font-bold">
              <Upload className="h-3 w-3" />
              <span>{uploading ? "..." : "Upload"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>
          {uploadError && (
            <p className="mt-1.5 text-xs font-medium text-[var(--cb-down)]">
              {uploadError}
            </p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[var(--cb-muted)]">
            Badge Accent Gradient
          </label>
          <select
            value={form.gradient}
            onChange={(e) => setForm({ ...form, gradient: e.target.value })}
            className="cb-input w-full px-3 py-1.5 text-xs"
          >
            {GRADIENT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving || uploading}
        className="cb-btn cb-btn-primary mt-auto w-full px-4 py-2.5 text-xs font-bold disabled:opacity-60"
      >
        <Save className="h-3.5 w-3.5" />
        <span>{saving ? "Saving..." : "Save Mentor"}</span>
      </button>
    </form>
  );
}

export default function AdminTestimonialsPage() {
  const { data, loading, saving, error, saveCmsData, seedStarterData } =
    useCmsStore();
  const [activeTab, setActiveTab] = useState("testimonials");
  const [toast, setToast] = useState("");

  const testimonials =
    data.testimonials?.length > 0 ? data.testimonials : studentTestimonials;
  const mentors = data.mentors?.length > 0 ? data.mentors : mentorsData;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleSaveTestimonial = async (updated) => {
    const nextList = cloneData(testimonials).map((t) =>
      t.id === updated.id ? updated : t
    );
    const res = await saveCmsData({ ...data, testimonials: nextList });
    if (res.ok) showToast(`Saved testimonial from "${updated.name}".`);
  };

  const handleAddTestimonial = async () => {
    const newItem = {
      id: createUniqueId("testi"),
      name: "New Student",
      initials: "NS",
      city: "Delhi, India",
      packageTaken: "Creator Pro",
      outcome: "Earned ₹45,000/mo",
      rating: 5,
      quote:
        "Hands-on skill modules and live reviews helped me start earning online with clarity.",
      videoTitle: "Student Success Story",
      videoDuration: "02:00",
      videoUrl: "",
      thumbnailUrl: "",
      avatarUrl: "",
    };
    const nextList = [newItem, ...cloneData(testimonials)];
    const res = await saveCmsData({ ...data, testimonials: nextList });
    if (res.ok) showToast("Added new testimonial card — edit details below!");
  };

  const handleDeleteTestimonial = (item) => {
    setConfirmDelete({ type: "testimonial", item });
  };

  const handleSaveMentor = async (updated) => {
    const nextList = cloneData(mentors).map((m) =>
      m.id === updated.id ? updated : m
    );
    const res = await saveCmsData({ ...data, mentors: nextList });
    if (res.ok) showToast(`Saved mentor "${updated.name}".`);
  };

  const handleAddMentor = async () => {
    const newMentor = {
      id: createUniqueId("mentor"),
      name: "New Mentor",
      initials: "NM",
      role: "Digital Skills Coach",
      experience: "5+ Years | Industry Expert",
      studentsMentored: "5,000+ Students",
      specialty: "Growth & Freelance Systems",
      bio: "Guides learners with practical workflows and real-world client projects.",
      gradient: GRADIENT_OPTIONS[0].value,
      avatarUrl: "",
    };
    const nextList = [...cloneData(mentors), newMentor];
    const res = await saveCmsData({ ...data, mentors: nextList });
    if (res.ok) showToast("Added new mentor card — edit details below!");
  };

  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleDeleteMentor = (mentor) => {
    setConfirmDelete({ type: "mentor", item: mentor });
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    if (confirmDelete.type === "testimonial") {
      const item = confirmDelete.item;
      const nextList = cloneData(testimonials).filter((t) => t.id !== item.id);
      setConfirmDelete(null);
      const res = await saveCmsData({ ...data, testimonials: nextList });
      if (res.ok) showToast(`Deleted testimonial by "${item.name}".`);
    } else {
      const mentor = confirmDelete.item;
      const nextList = cloneData(mentors).filter((m) => m.id !== mentor.id);
      setConfirmDelete(null);
      const res = await saveCmsData({ ...data, mentors: nextList });
      if (res.ok) showToast(`Deleted mentor "${mentor.name}".`);
    }
  };

  const needsSeed =
    !loading && (!data.firestoreHasTestimonials || !data.firestoreHasMentors);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            <span>Social Proof &amp; Faculty</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-[var(--cb-text)]">
            Mentors &amp; Student Testimonials
          </h1>
          <p className="mt-1 text-sm text-[var(--cb-muted)]">
            Add, edit, or delete student success stories, testimonial videos,
            and industry mentors synced live via Firestore.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {needsSeed && (
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                const res = await seedStarterData();
                if (res.ok) {
                  showToast("Seeded mentors & testimonials to Firestore!");
                }
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-warn-soft)] px-4 py-2.5 text-sm font-bold text-[var(--cb-warn)] hover:brightness-105"
            >
              <Database className="h-4 w-4" />
              <span>Seed Defaults</span>
            </button>
          )}

          <button
            type="button"
            disabled={saving}
            onClick={
              activeTab === "testimonials"
                ? handleAddTestimonial
                : handleAddMentor
            }
            className="cb-btn cb-btn-primary px-5 py-2.5 text-sm font-bold disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>
              {activeTab === "testimonials" ? "Add Testimonial" : "Add Mentor"}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="cb-pane-soft inline-flex rounded-2xl p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("testimonials")}
          className={`cb-btn cb-tabular gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "testimonials"
              ? "cb-btn-ink"
              : "border-transparent bg-transparent text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
          }`}
        >
          <MessageSquareQuote className="h-4 w-4" />
          <span>Student Testimonials ({testimonials.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("mentors")}
          className={`cb-btn cb-tabular gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "mentors"
              ? "cb-btn-ink"
              : "border-transparent bg-transparent text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          <span>Industry Mentors ({mentors.length})</span>
        </button>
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

      {activeTab === "testimonials" ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {testimonials.map((item) => (
            <TestimonialEditorCard
              key={`${item.id}-${item.updatedAt || ""}`}
              item={item}
              saving={saving}
              onSave={handleSaveTestimonial}
              onDelete={handleDeleteTestimonial}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {mentors.map((mentor) => (
            <MentorEditorCard
              key={`${mentor.id}-${mentor.updatedAt || ""}`}
              mentor={mentor}
              saving={saving}
              onSave={handleSaveMentor}
              onDelete={handleDeleteMentor}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={
          confirmDelete?.type === "mentor"
            ? "Delete Mentor"
            : "Delete Testimonial"
        }
        message={
          confirmDelete
            ? `Delete ${confirmDelete.type} "${confirmDelete.item.name}"?`
            : ""
        }
        confirmLabel="Delete"
        busy={saving}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
