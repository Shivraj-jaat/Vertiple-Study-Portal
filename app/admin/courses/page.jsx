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

  const handleDeleteCourse = async (course) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete course "${course.title}" and all its modules?`)
    ) {
      return;
    }
    const nextCourses = data.courses.filter((c) => c.id !== course.id);
    const res = await saveCmsData({ ...data, courses: nextCourses });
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
          <h1 className="text-2xl font-extrabold text-slate-900">
            Courses &amp; Video Library
          </h1>
          <p className="mt-1 text-sm text-slate-600">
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
              className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-100"
            >
              <Database className="h-4 w-4" />
              <span>Seed Starter Data</span>
            </button>
          )}
          <Link
            href="/admin/career-paths"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-2xs hover:border-indigo-300 hover:text-indigo-700"
          >
            <span>Career Path Covers</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingCourse(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Course</span>
          </button>
        </div>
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

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses or instructor..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none md:col-span-3"
        >
          <option value="all">All Statuses</option>
          <option value="published">Published Only</option>
          <option value="draft">Drafts Only</option>
        </select>

        <select
          value={packageFilter}
          onChange={(e) => setPackageFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:bg-white focus:outline-none md:col-span-3"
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
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-bold text-slate-900">
            No matching courses found
          </p>
          <p className="mt-1 text-sm text-slate-500">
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
                className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs transition-all hover:border-indigo-300 hover:shadow-md"
              >
                <div className="relative aspect-video w-full overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-indigo-50 via-purple-50 to-slate-100">
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    width={640}
                    height={360}
                    loading="lazy"
                    className="h-full w-full object-cover"
                    fallback={
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-indigo-400/60">
                        <BookOpen className="h-10 w-10" />
                        <span className="text-[11px] font-semibold text-slate-400">
                          No Thumbnail
                        </span>
                      </div>
                    }
                  />

                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-slate-700 shadow-2xs backdrop-blur-md">
                      {course.level}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleTogglePublished(course.id)}
                      className={`rounded-full px-3 py-1 text-[11px] font-bold shadow-2xs backdrop-blur-md transition-colors ${
                        course.published
                          ? "bg-emerald-600 text-white"
                          : "bg-white/95 text-slate-600 ring-1 ring-slate-200"
                      }`}
                    >
                      {course.published ? "Published" : "Draft"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {course.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {course.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-indigo-600" />
                      {course.instructor}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-purple-600" />
                      {course.language}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-amber-500" />
                      {course.duration}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Video className="h-3.5 w-3.5 text-emerald-600" />
                      {moduleCount} modules • {lessonCount} videos
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(course.assignedPackages || []).length === 0 ? (
                      <span className="text-[11px] text-slate-400">
                        No package tier assigned yet
                      </span>
                    ) : (
                      course.assignedPackages.map((pkgId) => (
                        <span
                          key={pkgId}
                          className="rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700"
                        >
                          {pkgNameById[pkgId] || pkgId}
                        </span>
                      ))
                    )}
                  </div>

                  <div className="mt-6 flex items-center gap-2.5 border-t border-slate-200/80 pt-4">
                    <Link
                      href={`/admin/courses/${course.id}`}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:brightness-110"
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
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCourse(course)}
                      title="Delete Course"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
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
    </div>
  );
}
