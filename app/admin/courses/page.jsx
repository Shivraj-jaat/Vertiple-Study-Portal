"use client";

import { useDeferredValue, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Database,
  Edit3,
  FolderKanban,
  Globe,
  Plus,
  Search,
  Trash2,
  User,
  Video,
} from "lucide-react";
import { cloneData, flattenAllPackages } from "@/lib/cmsHelpers";
import { useCmsStore } from "@/lib/useCmsStore";
import SafeImage from "@/components/shared/SafeImage";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

const CourseFormModal = dynamic(
  () => import("@/components/admin/CourseFormModal"),
  { ssr: false }
);

export default function AdminCoursesPage() {
  const { data, loading, saving, error, saveCmsData, seedStarterData } =
    useCmsStore();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [statusFilter, setStatusFilter] = useState("all");
  const [packageFilter, setPackageFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [confirmDeleteCourse, setConfirmDeleteCourse] = useState(null);
  const [toast, setToast] = useState("");

  const { allPackages, pkgNameById } = useMemo(() => {
    const flat = flattenAllPackages(data.packageCategories);
    return {
      allPackages: flat,
      pkgNameById: Object.fromEntries(flat.map((p) => [p.id, p.name])),
    };
  }, [data.packageCategories]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleSaveCourse = async (coursePayload) => {
    const nextCourses = cloneData(data.courses);
    const idx = nextCourses.findIndex((c) => c.id === coursePayload.id);
    if (idx >= 0) {
      nextCourses[idx] = coursePayload;
    } else {
      nextCourses.unshift(coursePayload);
    }
    const res = await saveCmsData({ ...data, courses: nextCourses });
    if (res.ok) {
      setModalOpen(false);
      setEditingCourse(null);
      showToast(`Saved "${coursePayload.title}" to database.`);
    }
  };

  const handleTogglePublished = async (courseId) => {
    const nextCourses = cloneData(data.courses).map((c) =>
      c.id === courseId ? { ...c, published: !c.published } : c
    );
    const res = await saveCmsData({ ...data, courses: nextCourses });
    if (res.ok) showToast("Course publish status updated.");
  };

  const handleDeleteCourse = (course) => {
    setConfirmDeleteCourse(course);
  };

  const confirmDeleteCourseAction = async () => {
    const course = confirmDeleteCourse;
    if (!course) return;
    const nextCourses = data.courses.filter((c) => c.id !== course.id);
    const res = await saveCmsData({ ...data, courses: nextCourses });
    setConfirmDeleteCourse(null);
    if (res.ok) showToast(`Deleted "${course.title}".`);
  };

  const filteredCourses = useMemo(() => {
    const needle = deferredSearch.trim().toLowerCase();
    return data.courses.filter((course) => {
      const matchesSearch =
        !needle ||
        course.title.toLowerCase().includes(needle) ||
        course.instructor.toLowerCase().includes(needle);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "published" && course.published) ||
        (statusFilter === "draft" && !course.published);

      const matchesPkg =
        packageFilter === "all" ||
        (course.assignedPackages || []).includes(packageFilter);

      return matchesSearch && matchesStatus && matchesPkg;
    });
  }, [data.courses, deferredSearch, statusFilter, packageFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--cb-text)]">
            Courses &amp; Video Library
          </h1>
          <p className="mt-1 text-sm text-[var(--cb-muted)]">
            Create courses, assign package tiers, and open any course to manage
            modules and Cloudinary video lessons.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {!loading && !data.firestoreHasCourses && (
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                const res = await seedStarterData();
                if (res.ok) showToast("Seeded starter courses to Firestore!");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-warn-soft)] px-4 py-2.5 text-sm font-bold text-[var(--cb-warn)] hover:brightness-105"
            >
              <Database className="h-4 w-4" />
              <span>Seed Starter Data</span>
            </button>
          )}
          <Link
            href="/admin/career-paths"
            className="cb-btn cb-btn-ghost px-4 py-2.5 text-sm font-bold"
          >
            <span>Career Path Covers</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingCourse(null);
              setModalOpen(true);
            }}
            className="cb-btn cb-btn-primary px-5 py-2.5 text-sm font-bold"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Course</span>
          </button>
        </div>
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

      <div className="cb-pane grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses or instructor..."
            className="cb-input w-full py-2.5 pl-10 pr-3.5 text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="cb-input font-medium md:col-span-3"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published Only</option>
          <option value="draft">Drafts Only</option>
        </select>

        <select
          value={packageFilter}
          onChange={(e) => setPackageFilter(e.target.value)}
          className="cb-input font-medium md:col-span-3"
        >
          <option value="all">All Package Tiers</option>
          {allPackages.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.name}
            </option>
          ))}
        </select>
      </div>

      {filteredCourses.length === 0 ? (
        <div className="cb-pane border-dashed p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-[var(--cb-muted)]" />
          <p className="mt-3 text-base font-bold text-[var(--cb-text)]">
            No matching courses found
          </p>
          <p className="mt-1 text-sm text-[var(--cb-muted)]">
            Adjust your filters or create a new course to start building modules.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredCourses.map((course) => {
            const moduleCount = (course.modules || []).length;
            const lessonCount = (course.modules || []).reduce(
              (acc, mod) => acc + (mod.lessons || []).length,
              0
            );

            return (
              <div
                key={course.id}
                className="cb-pane flex flex-col overflow-hidden transition-all hover:border-[var(--cb-primary)]/45"
              >
                <div className="relative aspect-video w-full overflow-hidden border-b border-[var(--cb-line)]">
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    width={640}
                    height={360}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    fallback={
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[var(--cb-muted)]">
                        <BookOpen className="h-10 w-10" />
                        <span className="text-[11px] font-semibold">
                          No Thumbnail
                        </span>
                      </div>
                    }
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="uppercase tracking-wider text-[var(--cb-muted)]">
                      {course.level}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTogglePublished(course.id)}
                      className={`transition-colors hover:underline ${
                        course.published
                          ? "text-[var(--cb-up)]"
                          : "text-[var(--cb-muted)]"
                      }`}
                    >
                      {course.published ? "Published" : "Draft"}
                    </button>
                  </div>
                  <h2 className="mt-2 text-lg font-extrabold text-[var(--cb-text)]">
                    {course.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--cb-muted)]">
                    {course.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-[var(--cb-muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
                      {course.instructor}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-[var(--cb-accent-2)]" />
                      {course.language}
                    </span>
                    <span className="cb-tabular inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--cb-warn)]" />
                      {course.duration}
                    </span>
                    <span className="cb-tabular inline-flex items-center gap-1.5">
                      <Video className="h-3.5 w-3.5 text-[var(--cb-up)]" />
                      {moduleCount} modules • {lessonCount} videos
                    </span>
                  </div>

                  <p className="mt-4 text-[11px] font-medium text-[var(--cb-primary)]">
                    {(course.assignedPackages || []).length === 0
                      ? "No package tier assigned yet"
                      : course.assignedPackages
                          .map((pkgId) => pkgNameById[pkgId] || pkgId)
                          .join(" • ")}
                  </p>

                  <div className="mt-6 flex items-center gap-2.5 border-t border-[var(--cb-line)] pt-4">
                    <Link
                      href={`/admin/courses/${course.id}`}
                      className="cb-btn cb-btn-primary min-h-[44px] flex-1 px-4 py-2.5 text-xs font-bold"
                    >
                      <FolderKanban className="h-4 w-4" />
                      <span>Manage Modules &amp; Videos</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourse(course);
                        setModalOpen(true);
                      }}
                      title="Edit Course Metadata"
                      className="cb-btn cb-btn-ghost h-11 w-11 shrink-0 p-0"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCourse(course)}
                      title="Delete Course"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] text-[var(--cb-down)] hover:brightness-105"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CourseFormModal
        open={modalOpen}
        initialCourse={editingCourse}
        packageCategories={data.packageCategories}
        saving={saving}
        onClose={() => {
          setModalOpen(false);
          setEditingCourse(null);
        }}
        onSave={handleSaveCourse}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteCourse)}
        title="Delete Course"
        message={
          confirmDeleteCourse
            ? `Delete course "${confirmDeleteCourse.title}" and all its modules and lessons? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Course"
        busy={saving}
        onCancel={() => setConfirmDeleteCourse(null)}
        onConfirm={confirmDeleteCourseAction}
      />
    </div>
  );
}
