"use client";

import { Suspense, useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Globe,
  Lock,
  Play,
  Search,
  User,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { flattenAllPackages } from "@/lib/cmsHelpers";
import { getCourseProgress, isCourseUnlocked } from "@/lib/lmsHelpers";
import { useCmsStore } from "@/lib/useCmsStore";
import { useMobileSlider } from "@/lib/useMobileSlider";

function DashboardCoursesContent() {
  const searchParams = useSearchParams();
  const enrolledPkgId = searchParams.get("enrolled");
  const { userProfile } = useAuth();
  const { data, loading } = useCmsStore();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [accessFilter, setAccessFilter] = useState("all");
  const [dismissedToast, setDismissedToast] = useState(false);

  const publishedCourses = useMemo(
    () => (data.courses || []).filter((c) => c.published),
    [data.courses]
  );
  const pkgNameMap = useMemo(() => {
    const allPackages = flattenAllPackages(data.packageCategories);
    return Object.fromEntries(allPackages.map((p) => [p.id, p.name]));
  }, [data.packageCategories]);

  const filteredCourses = useMemo(() => {
    const needle = deferredSearch.trim().toLowerCase();
    return publishedCourses.filter((course) => {
      const unlocked = isCourseUnlocked(course, userProfile);
      const matchesAccess =
        accessFilter === "all" ||
        (accessFilter === "unlocked" && unlocked) ||
        (accessFilter === "locked" && !unlocked);

      const matchesSearch =
        !needle ||
        course.title.toLowerCase().includes(needle) ||
        course.instructor.toLowerCase().includes(needle);

      return matchesAccess && matchesSearch;
    });
  }, [publishedCourses, userProfile, accessFilter, deferredSearch]);

  const {
    trackRef: coursesTrackRef,
    activeIndex: mobileCourseIdx,
    handleScroll: handleCoursesScroll,
    scrollToIndex: scrollToCourse,
  } = useMobileSlider(filteredCourses.length);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Courses</h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your unlocked video courses or preview locked tracks before
            upgrading.
          </p>
        </div>

        <Link
          href="/#packages"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
        >
          <span>Upgrade Package</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {enrolledPkgId && !dismissedToast && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              Enrollment confirmed for{" "}
              <strong>{pkgNameMap[enrolledPkgId] || enrolledPkgId}</strong>!
              Your included courses are now unlocked.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedToast(true)}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses or instructor..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          {[
            { id: "all", label: "All" },
            { id: "unlocked", label: "Unlocked" },
            { id: "locked", label: "Locked" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAccessFilter(tab.id)}
              className={`min-h-[44px] flex-1 rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:flex-none ${
                accessFilter === tab.id
                  ? "bg-indigo-600 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Course Cards (Mobile Horizontal Slider / Desktop Grid) */}
      {loading && publishedCourses.length === 0 ? (
        <div className="mobile-snap-track no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 py-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:py-0">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="w-[84vw] max-w-[340px] shrink-0 snap-start overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xs md:w-auto md:max-w-none md:shrink"
            >
              <div className="skeleton-shimmer aspect-video w-full" />
              <div className="space-y-3 p-6">
                <div className="skeleton-shimmer h-5 w-3/4 rounded-lg" />
                <div className="skeleton-shimmer h-4 w-full rounded-lg" />
                <div className="skeleton-shimmer h-10 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-base font-bold text-slate-900">
            No matching courses found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try switching filter tabs or explore packages to unlock more tracks.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-600 md:hidden">
            <span className="inline-flex items-center gap-1.5">
              <span>Swipe {filteredCourses.length} courses</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              {mobileCourseIdx + 1} / {filteredCourses.length}
            </span>
          </div>

          <div
            ref={coursesTrackRef}
            onScroll={handleCoursesScroll}
            className="mobile-snap-track no-scrollbar -mx-4 -my-3 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-4 px-4 py-3 sm:-mx-8 sm:scroll-px-8 sm:px-8 md:mx-0 md:my-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:py-0"
          >
            {filteredCourses.map((course) => {
              const unlocked = isCourseUnlocked(course, userProfile);
              const progress = getCourseProgress(
                course,
                userProfile?.completedLessons
              );
              const freePreviewCount = (course.modules || []).reduce(
                (acc, mod) =>
                  acc +
                  (mod.lessons || []).filter((l) => l.isFreePreview).length,
                0
              );
              const requiredNames = (course.assignedPackages || [])
                .map((id) => pkgNameMap[id] || id)
                .slice(0, 3);

              return (
                <div
                  key={course.id}
                  className={`flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border bg-white shadow-[0_6px_24px_rgba(15,23,42,0.04)] transition-[border-color,box-shadow] md:w-auto md:max-w-none md:shrink ${
                    unlocked
                      ? "border-slate-200/90 hover:border-indigo-300 hover:shadow-lg"
                      : "border-slate-200/80"
                  }`}
                >
                <div className="relative aspect-video w-full overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-indigo-50 via-purple-50 to-slate-100">
                  {course.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover ${
                        unlocked ? "" : "opacity-70"
                      }`}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <BookOpen className="h-10 w-10 text-indigo-400/40" />
                    </div>
                  )}

                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-slate-700 shadow-2xs backdrop-blur-md">
                      {course.level}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold shadow-2xs backdrop-blur-md ${
                        unlocked
                          ? "bg-emerald-600 text-white"
                          : "bg-white/95 text-amber-700 ring-1 ring-amber-200"
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          Enrolled
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" />
                          Locked
                        </>
                      )}
                    </span>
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
                  </div>

                  {unlocked ? (
                    <div className="mt-5">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>
                          {progress.completedCount} / {progress.totalLessons}{" "}
                          lessons completed
                        </span>
                        <span className="font-mono font-bold text-indigo-600">
                          {progress.percent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500"
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                      Included in:{" "}
                      <span className="font-bold text-amber-700">
                        {requiredNames.length > 0
                          ? requiredNames.join(", ")
                          : "Premium Packages"}
                      </span>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 pt-4">
                    {unlocked ? (
                      <Link
                        href={`/dashboard/courses/${course.id}`}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110"
                      >
                        <Play className="h-3.5 w-3.5 fill-white" />
                        <span>
                          {progress.completedCount > 0
                            ? "Continue Learning"
                            : "Start Learning"}
                        </span>
                      </Link>
                    ) : (
                      <>
                        <Link
                          href="/#packages"
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:brightness-110"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          <span>Upgrade / Buy Package</span>
                        </Link>
                        {freePreviewCount > 0 && (
                          <Link
                            href={`/dashboard/courses/${course.id}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5 text-indigo-600" />
                            <span>Free Preview</span>
                          </Link>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
              );
            })}
          </div>

          {filteredCourses.length > 1 && (
            <div className="mt-1 flex justify-center gap-1 md:hidden">
              {filteredCourses.map((course, idx) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => scrollToCourse(idx)}
                  aria-label={`View ${course.title}`}
                  className="flex min-h-[44px] min-w-[24px] items-center justify-center p-1"
                >
                  <span
                    className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                      mobileCourseIdx === idx
                        ? "w-7 bg-indigo-600"
                        : "w-2 bg-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function DashboardCoursesPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm font-medium text-slate-500">
          Loading courses...
        </div>
      }
    >
      <DashboardCoursesContent />
    </Suspense>
  );
}
