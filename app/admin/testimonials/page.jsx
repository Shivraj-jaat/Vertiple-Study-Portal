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

  const handleImagePick = async (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    try {
      const uploaded = await uploadMediaFile({ file, kind: "images" });
      setForm((prev) => ({ ...prev, [field]: uploaded.url }));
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
    <form
      onSubmit={handleSubmit}
      className="flex flex-col space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-3">
          {form.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.avatarUrl}
              alt={form.name}
              className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-xs font-extrabold text-white">
              {form.initials || getInitials(form.name)}
            </div>
          )}
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              {form.name || "New Student Testimonial"}
            </h3>
            <p className="text-xs text-slate-500">
              {form.packageTaken || "Package"} • {form.city || "City"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDelete(item)}
          title="Delete testimonial"
          className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Student Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Kabir Verma"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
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
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            City / Location *
          </label>
          <input
            type="text"
            required
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="e.g. Jaipur, Rajasthan"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Package Taken *
          </label>
          <input
            type="text"
            required
            value={form.packageTaken}
            onChange={(e) => setForm({ ...form, packageTaken: e.target.value })}
            placeholder="e.g. Creator Pro"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Outcome Badge *
          </label>
          <input
            type="text"
            required
            value={form.outcome}
            onChange={(e) => setForm({ ...form, outcome: e.target.value })}
            placeholder="e.g. Earned ₹68,000/mo via Video Editing"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Star Rating (1–5)
          </label>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2">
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
                      : "text-slate-300"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
          Student Quote / Review *
        </label>
        <textarea
          rows={3}
          required
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          placeholder="Write the student's experience and results..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700">
          <Video className="h-3.5 w-3.5" />
          <span>Video Story &amp; Media (Optional)</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Video Story Title
            </label>
            <input
              type="text"
              value={form.videoTitle}
              onChange={(e) => setForm({ ...form, videoTitle: e.target.value })}
              placeholder="e.g. How Kabir Landed 3 Retainer Clients"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Duration
            </label>
            <input
              type="text"
              value={form.videoDuration}
              onChange={(e) =>
                setForm({ ...form, videoDuration: e.target.value })
              }
              placeholder="02:14"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Video URL (YouTube, .mp4, or .m3u8)
          </label>
          <input
            type="text"
            value={form.videoUrl}
            onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=... or https://.../story.mp4"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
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
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100">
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
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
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
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100">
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

      <button
        type="submit"
        disabled={saving || Boolean(uploadingField)}
        className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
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

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile({ file, kind: "images" });
      setForm((prev) => ({ ...prev, avatarUrl: uploaded.url }));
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
    <form
      onSubmit={handleSubmit}
      className="flex flex-col space-y-4 rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200/80 pb-4">
        <div className="flex items-center gap-3">
          {form.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={form.avatarUrl}
              alt={form.name}
              className="h-12 w-12 rounded-2xl object-cover ring-1 ring-slate-200"
            />
          ) : (
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${form.gradient} text-sm font-extrabold text-white`}
            >
              {form.initials || getInitials(form.name)}
            </div>
          )}
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              {form.name || "New Mentor"}
            </h3>
            <p className="text-xs font-medium text-indigo-600">
              {form.role || "Mentor Role"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDelete(mentor)}
          title="Delete mentor"
          className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Mentor Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Initials
          </label>
          <input
            type="text"
            maxLength={3}
            value={form.initials}
            onChange={(e) =>
              setForm({ ...form, initials: e.target.value.toUpperCase() })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Role / Title *
          </label>
          <input
            type="text"
            required
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Experience Label *
          </label>
          <input
            type="text"
            required
            value={form.experience}
            onChange={(e) => setForm({ ...form, experience: e.target.value })}
            placeholder="e.g. 8+ Years | Ex-Growth Lead"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Specialty Tag *
          </label>
          <input
            type="text"
            required
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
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
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-semibold text-slate-600">
          Short Bio *
        </label>
        <textarea
          rows={2}
          required
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Mentor Photo (URL or Upload)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
              placeholder="https://... or upload"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100">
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
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Badge Accent Gradient
          </label>
          <select
            value={form.gradient}
            onChange={(e) => setForm({ ...form, gradient: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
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
        className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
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

  const handleDeleteTestimonial = async (item) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete testimonial by "${item.name}"?`)
    ) {
      return;
    }
    const nextList = cloneData(testimonials).filter((t) => t.id !== item.id);
    const res = await saveCmsData({ ...data, testimonials: nextList });
    if (res.ok) showToast(`Deleted testimonial by "${item.name}".`);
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

  const handleDeleteMentor = async (mentor) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete mentor "${mentor.name}"?`)
    ) {
      return;
    }
    const nextList = cloneData(mentors).filter((m) => m.id !== mentor.id);
    const res = await saveCmsData({ ...data, mentors: nextList });
    if (res.ok) showToast(`Deleted mentor "${mentor.name}".`);
  };

  const needsSeed =
    !loading && (!data.firestoreHasTestimonials || !data.firestoreHasMentors);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600">
            <MessageSquareQuote className="h-3.5 w-3.5" />
            <span>Social Proof &amp; Faculty</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            Mentors &amp; Student Testimonials
          </h1>
          <p className="mt-1 text-sm text-slate-600">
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
              className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-100"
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
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:brightness-110 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>
              {activeTab === "testimonials" ? "Add Testimonial" : "Add Mentor"}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab("testimonials")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "testimonials"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <MessageSquareQuote className="h-4 w-4" />
          <span>Student Testimonials ({testimonials.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("mentors")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
            activeTab === "mentors"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <GraduationCap className="h-4 w-4" />
          <span>Industry Mentors ({mentors.length})</span>
        </button>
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
    </div>
  );
}
