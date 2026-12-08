"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Lock,
  Package,
  Play,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  getCourseProgress,
  getPurchasedPackageDetails,
  isCourseUnlocked,
} from "@/lib/lmsHelpers";
import { useCmsStore } from "@/lib/useCmsStore";
import { useMobileSlider } from "@/lib/useMobileSlider";

export default function DashboardOverviewPage() {
  const { userProfile } = useAuth();
  const { data, loading } = useCmsStore();

  const {
    publishedCourses,
    unlockedCourses,
    purchasedPackages,
    totalLessonsAcrossUnlocked,
    totalCompletedAcrossUnlocked,
    overallPercent,
  } = useMemo(() => {
    const published = (data.courses || []).filter((c) => c.published);
    const unlocked = published.filter((c) => isCourseUnlocked(c, userProfile));
    const purchased = getPurchasedPackageDetails(
      userProfile,
      data.packageCategories
    );

    let totalLessons = 0;
    let totalCompleted = 0;
    for (const course of unlocked) {
      const progress = getCourseProgress(course, userProfile?.completedLessons);
      totalLessons += progress.totalLessons;
      totalCompleted += progress.completedCount;
    }

    const percent =
      totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;

    return {
      publishedCourses: published,
      unlockedCourses: unlocked,
      purchasedPackages: purchased,
      totalLessonsAcrossUnlocked: totalLessons,
      totalCompletedAcrossUnlocked: totalCompleted,
      overallPercent: percent,
    };
  }, [data.courses, data.packageCategories, userProfile]);

  const lastWatched = userProfile?.lastWatched || null;
  const lastWatchedCourse = lastWatched
    ? publishedCourses.find((c) => c.id === lastWatched.courseId)
    : null;

  const {
    trackRef: libraryTrackRef,
    activeIndex: mobileLibraryIdx,
    handleScroll: handleLibraryScroll,
    scrollToIndex: scrollToLibraryCourse,
  } = useMobileSlider(publishedCourses.length);

  const kpis = [
    {
      label: "Active Package(s)",
      value:
        purchasedPackages.length > 0
          ? purchasedPackages.map((p) => p.name).join(", ")
          : "No Active Package",
      sub:
        purchasedPackages.length > 0
          ? `${purchasedPackages.length} bundle${purchasedPackages.length > 1 ? "s" : ""} active`
          : "Explore bundles to unlock courses",
      icon: Package,
      accent: "bg-indigo-50 text-indigo-600 ring-indigo-200",
    },
    {
      label: "Enrolled Courses",
      value: `${unlockedCourses.length} / ${publishedCourses.length}`,
      sub: "Published tracks unlocked in your plan",
      icon: BookOpen,
      accent: "bg-purple-50 text-purple-600 ring-purple-200",
    },
    {
      label: "Overall Completion",
      value: `${overallPercent}%`,
      sub: `${totalCompletedAcrossUnlocked} of ${totalLessonsAcrossUnlocked} lessons completed`,
      icon: Award,
      accent: "bg-emerald-50 text-emerald-600 ring-emerald-200",
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${kpi.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 truncate text-2xl font-extrabold text-slate-900">
                {loading ? "—" : kpi.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Continue Watching Card */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-white to-purple-50 p-6 shadow-sm sm:p-8">
        {lastWatched && lastWatchedCourse ? (
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700">
                <Play className="h-3 w-3 fill-indigo-600" />
                Continue Watching
              </span>
              <h2 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
                {lastWatched.lessonTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {lastWatchedCourse.title} • {lastWatched.moduleTitle}
              </p>
            </div>
            <Link
              href={`/dashboard/courses/${lastWatchedCourse.id}?lesson=${encodeURIComponent(
                lastWatched.lessonId
              )}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>Resume Lesson</span>
            </Link>
          </div>
        ) : unlockedCourses.length > 0 ? (
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                <Sparkles className="h-3.5 w-3.5" />
                Ready to Start
              </span>
              <h2 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
                Start {unlockedCourses[0].title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Jump into your first module and track your progress lesson by
                lesson.
              </p>
            </div>
            <Link
              href={`/dashboard/courses/${unlockedCourses[0].id}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-white" />
              <span>Start Learning</span>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                <Compass className="h-3.5 w-3.5" />
                Explore Learning Bundles
              </span>
              <h2 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
                Unlock Your First Skill Package
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                You don&apos;t have an active course package yet. Browse our
                curated Digital Income &amp; Business Builder bundles, or watch
                free preview lessons inside My Courses.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard/courses"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <span>Browse Free Previews</span>
              </Link>
              <Link
                href="/#packages"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:brightness-110"
              >
                <span>Explore Packages</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Course Progress Grid */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900">
            Your Learning Library
          </h2>
          <Link
            href="/dashboard/courses"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
          >
            View all courses →
          </Link>
        </div>

        <div
          ref={libraryTrackRef}
          onScroll={handleLibraryScroll}
          className="mobile-snap-track no-scrollbar -mx-4 -my-3 mt-3 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-4 px-4 py-3 sm:-mx-8 sm:scroll-px-8 sm:px-8 md:mx-0 md:my-0 md:mt-4 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:py-0"
        >
          {publishedCourses.map((course) => {
            const unlocked = isCourseUnlocked(course, userProfile);
            const progress = getCourseProgress(
              course,
              userProfile?.completedLessons
            );

            return (
              <div
                key={course.id}
                className="flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-[border-color,box-shadow] hover:border-indigo-300 hover:shadow-md md:w-auto md:max-w-none md:shrink"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                      {course.language} • {course.level}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        unlocked
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border border-slate-200 bg-slate-100 text-slate-500"
                      }`}
                    >
                      {unlocked ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          Unlocked
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" />
                          Locked
                        </>
                      )}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Instructor: {course.instructor} • {progress.totalLessons}{" "}
                    lessons
                  </p>
                </div>

                <div className="mt-5">
                  {unlocked && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Progress</span>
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
                  )}

                  {unlocked ? (
                    <Link
                      href={`/dashboard/courses/${course.id}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 py-2.5 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200 transition-colors hover:bg-indigo-600 hover:text-white"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>
                        {progress.completedCount > 0
                          ? "Continue Course"
                          : "Start Course"}
                      </span>
                    </Link>
                  ) : (
                    <Link
                      href="/#packages"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-bold text-amber-700 transition-colors hover:bg-amber-500 hover:text-white"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Upgrade / Buy Package</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {publishedCourses.length > 1 && (
          <div className="mt-3 flex justify-center gap-1 md:hidden">
            {publishedCourses.map((course, idx) => (
              <button
                key={course.id}
                type="button"
                onClick={() => scrollToLibraryCourse(idx)}
                aria-label={`View ${course.title}`}
                className="flex min-h-[44px] min-w-[24px] items-center justify-center p-1"
              >
                <span
                  className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                    mobileLibraryIdx === idx
                      ? "w-7 bg-indigo-600"
                      : "w-2 bg-slate-300"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
