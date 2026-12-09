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
import SafeImage from "@/components/shared/SafeImage";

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
          <h1 className="text-2xl font-extrabold text-[var(--cb-text)]">My Courses</h1>
          <p className="mt-1 text-sm text-[var(--cb-muted)]">
            Access your unlocked video courses or preview locked tracks before
            upgrading.
          </p>
        </div>

        <Link
          href="/#packages"
          className="cb-btn cb-badge-primary gap-2 px-4 py-2.5 text-xs font-bold"
        >
          <span>Upgrade Package</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {enrolledPkgId && !dismissedToast && (
        <div className="cb-badge-up flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              Enrollment confirmed for{" "}
              <strong>{pkgNameMap[enrolledPkgId] || enrolledPkgId}</strong>!
              Your included courses are now unlocked.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedToast(true)}
            className="text-xs font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="cb-pane flex flex-col gap-3 !rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search courses or instructor..."
            className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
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
              className={`cb-btn min-h-[44px] flex-1 px-4 py-2 text-xs sm:flex-none ${
                accessFilter === tab.id ? "cb-btn-ink" : "cb-btn-ghost"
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
              className="cb-pane w-[84vw] max-w-[340px] shrink-0 snap-start overflow-hidden md:w-auto md:max-w-none md:shrink"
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
        <div className="cb-pane border-dashed p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-[var(--cb-muted)]" />
          <p className="mt-3 text-base font-bold text-[var(--cb-text)]">
            No matching courses found
          </p>
          <p className="mt-1 text-sm text-[var(--cb-muted)]">
            Try switching filter tabs or explore packages to unlock more tracks.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--cb-primary)] md:hidden">
            <span className="inline-flex items-center gap-1.5">
              <span>Swipe {filteredCourses.length} courses</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="cb-tabular font-mono text-[11px] text-[var(--cb-muted)]">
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
                  className={`cb-pane flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col overflow-hidden transition-[border-color,box-shadow] md:w-auto md:max-w-none md:shrink ${
                    unlocked
                      ? "hover:border-[color-mix(in_srgb,var(--cb-primary)_40%,var(--cb-line))]"
                      : ""
                  }`}
                >
                <div className="relative aspect-video w-full overflow-hidden border-b border-[var(--cb-line)] bg-[var(--cb-well)]">
                  <SafeImage
                    src={course.thumbnail}
                    alt={course.title}
                    width={640}
                    height={360}
                    loading="lazy"
                    className={`h-full w-full object-cover ${
                      unlocked ? "" : "opacity-70"
                    }`}
                    fallback={
                      <div className="flex h-full items-center justify-center">
                        <BookOpen className="h-10 w-10 text-[var(--cb-primary)] opacity-35" />
                      </div>
                    }
                  />

                  <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                    <span className="cb-pane-float rounded-full px-3 py-1 text-[11px] font-bold text-[var(--cb-text)]">
                      {course.level}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur-md ${
                        unlocked
                          ? "cb-badge-up bg-[var(--cb-float)]"
                          : "cb-badge-warn bg-[var(--cb-float)]"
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
                  <h2 className="text-lg font-extrabold text-[var(--cb-text)]">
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
                  </div>

                  {unlocked ? (
                    <div className="mt-5">
                      <div className="flex justify-between text-xs text-[var(--cb-muted)]">
                        <span className="cb-tabular">
                          {progress.completedCount} / {progress.totalLessons}{" "}
                          lessons completed
                        </span>
                        <span className="cb-tabular font-mono font-bold text-[var(--cb-primary)]">
                          {progress.percent}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--cb-well)] ring-1 ring-[var(--cb-line)]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[var(--cb-primary)] to-[var(--cb-up)]"
                          style={{ width: `${progress.percent}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="cb-well mt-4 px-3.5 py-2.5 text-xs text-[var(--cb-muted)]">
                      Included in:{" "}
                      <span className="font-bold text-[var(--cb-warn)]">
                        {requiredNames.length > 0
                          ? requiredNames.join(", ")
                          : "Premium Packages"}
                      </span>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-[var(--cb-line)] pt-4">
                    {unlocked ? (
                      <Link
                        href={`/dashboard/courses/${course.id}`}
                        className="cb-btn cb-btn-primary flex-1 gap-2 px-4 py-2.5 text-xs font-bold"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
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
                          className="cb-btn cb-badge-warn flex-1 gap-2 px-4 py-2.5 text-xs font-extrabold"
                        >
                          <Lock className="h-3.5 w-3.5" />
                          <span>Upgrade / Buy Package</span>
                        </Link>
                        {freePreviewCount > 0 && (
                          <Link
                            href={`/dashboard/courses/${course.id}`}
                            className="cb-btn cb-btn-ghost gap-1.5 px-3.5 py-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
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
                        ? "w-7 bg-[var(--cb-primary)]"
                        : "w-2 bg-[var(--cb-line)]"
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
        <div className="py-16 text-center text-sm font-medium text-[var(--cb-muted)]">
          Loading courses...
        </div>
      }
    >
      <DashboardCoursesContent />
    </Suspense>
  );
}
