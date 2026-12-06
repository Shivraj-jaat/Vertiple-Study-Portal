"use client";

import { Suspense, use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  PlayCircle,
} from "lucide-react";
import { arrayRemove, arrayUnion, doc, updateDoc } from "firebase/firestore";
import VideoPlayer from "@/components/shared/VideoPlayer";
import { useAuth } from "@/context/AuthContext";
import { flattenAllPackages } from "@/lib/cmsHelpers";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import {
  getCourseLessonsFlat,
  getCourseProgress,
  isCourseUnlocked,
} from "@/lib/lmsHelpers";
import { useCmsStore } from "@/lib/useCmsStore";

function CourseLmsPlayerInner({ params }) {
  const resolvedParams = use(params);
  const courseId = resolvedParams.courseId;
  const searchParams = useSearchParams();
  const lessonQueryId = searchParams.get("lesson");

  const { user, userProfile, refreshProfile } = useAuth();
  const { data, loading } = useCmsStore();

  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [collapsedModules, setCollapsedModules] = useState({});
  const [updatingProgress, setUpdatingProgress] = useState(false);

  const course = (data.courses || []).find((c) => c.id === courseId);
  const allPackages = flattenAllPackages(data.packageCategories);
  const pkgNameMap = Object.fromEntries(
    allPackages.map((p) => [p.id, p.name])
  );

  if (!loading && !course) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <p className="text-lg font-bold text-slate-900">Course not found</p>
        <p className="mt-1 text-sm text-slate-500">
          This course may have been unpublished or removed.
        </p>
        <Link
          href="/dashboard/courses"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Courses</span>
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="py-16 text-center text-sm font-medium text-slate-500">
        Loading course player...
      </div>
    );
  }

  const unlocked = isCourseUnlocked(course, userProfile);
  const flatLessons = getCourseLessonsFlat(course);
  const progress = getCourseProgress(course, userProfile?.completedLessons);

  const lastWatchedForCourse =
    userProfile?.lastWatched?.courseId === course.id
      ? userProfile.lastWatched.lessonId
      : null;

  const activeLesson =
    flatLessons.find((l) => l.id === selectedLessonId) ||
    flatLessons.find((l) => l.id === lessonQueryId) ||
    flatLessons.find((l) => l.id === lastWatchedForCourse) ||
    flatLessons[0] ||
    null;

  const activeIndex = activeLesson
    ? flatLessons.findIndex((l) => l.id === activeLesson.id)
    : -1;
  const prevLesson = activeIndex > 0 ? flatLessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex >= 0 && activeIndex < flatLessons.length - 1
      ? flatLessons[activeIndex + 1]
      : null;

  const canWatchActiveLesson =
    Boolean(activeLesson) && (unlocked || Boolean(activeLesson.isFreePreview));
  const isLessonCompleted = activeLesson
    ? progress.completedIds.has(activeLesson.id)
    : false;

  const requiredNames = (course.assignedPackages || [])
    .map((id) => pkgNameMap[id] || id)
    .join(", ");

  const recordLastWatched = async (lessonObj) => {
    if (!isFirebaseConfigured || !db || !user || !lessonObj) return;
    if (!unlocked && !lessonObj.isFreePreview) return;

    try {
      await updateDoc(doc(db, "users", user.uid), {
        lastWatched: {
          courseId: course.id,
          courseTitle: course.title,
          moduleId: lessonObj.moduleId,
          moduleTitle: lessonObj.moduleTitle,
          lessonId: lessonObj.id,
          lessonTitle: lessonObj.title,
          updatedAt: new Date().toISOString(),
        },
      });
    } catch {
      // Non-blocking progress sync
    }
  };

  const handleSelectLesson = (lessonObj) => {
    setSelectedLessonId(lessonObj.id);
    recordLastWatched(lessonObj);
  };

  const handleToggleCompleted = async () => {
    if (!activeLesson || !isFirebaseConfigured || !db || !user || !unlocked) {
      return;
    }
    setUpdatingProgress(true);
    try {
      const fieldPath = `completedLessons.${course.id}`;
      await updateDoc(doc(db, "users", user.uid), {
        [fieldPath]: isLessonCompleted
          ? arrayRemove(activeLesson.id)
          : arrayUnion(activeLesson.id),
        lastWatched: {
          courseId: course.id,
          courseTitle: course.title,
          moduleId: activeLesson.moduleId,
          moduleTitle: activeLesson.moduleTitle,
          lessonId: activeLesson.id,
          lessonTitle: activeLesson.title,
          updatedAt: new Date().toISOString(),
        },
      });
      await refreshProfile();
    } finally {
      setUpdatingProgress(false);
    }
  };

  const toggleModuleCollapse = (moduleId) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/courses"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4 text-indigo-600" />
          <span>Back to My Courses</span>
        </Link>

        <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
          <span>{course.instructor}</span>
          <span>•</span>
          <span>{course.language}</span>
          <span>•</span>
          <span className="font-bold text-indigo-600">
            {progress.percent}% Completed
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5">
            {!activeLesson ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-12 text-center text-sm text-slate-500">
                No lessons have been published inside this course yet.
              </div>
            ) : canWatchActiveLesson ? (
              <VideoPlayer
                lesson={activeLesson}
                poster={course.thumbnail}
                watermarkText={
                  userProfile?.email || user?.email
                    ? `${userProfile?.email || user?.email} • ${user?.uid?.slice(0, 8) || "vertiple"}`
                    : undefined
                }
              />
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-amber-200 bg-amber-50/50 p-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                  <Lock className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-lg font-extrabold text-slate-900">
                  This Lesson Is Locked
                </h2>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
                  Upgrade your account to{" "}
                  <strong className="text-amber-700">
                    {requiredNames || "an eligible package"}
                  </strong>{" "}
                  to unlock all modules, resources, and completion tracking.
                </p>
                <Link
                  href="/#packages"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:brightness-110"
                >
                  <span>Upgrade / Buy Package</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          {activeLesson && (
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-indigo-600">
                    <span className="font-bold">
                      {activeLesson.moduleTitle}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="font-mono font-semibold text-slate-500">
                      {activeLesson.duration}
                    </span>
                    {activeLesson.isFreePreview && !unlocked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                        <Eye className="h-3 w-3" />
                        Free Preview
                      </span>
                    )}
                  </div>
                  <h1 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                    {activeLesson.title}
                  </h1>
                </div>

                {unlocked && (
                  <button
                    type="button"
                    disabled={updatingProgress}
                    onClick={handleToggleCompleted}
                    className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                      isLessonCompleted
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/20 hover:brightness-110"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      {updatingProgress
                        ? "Saving..."
                        : isLessonCompleted
                          ? "Completed ✓"
                          : "Mark as Completed"}
                    </span>
                  </button>
                )}
              </div>

              <div className="mt-5 space-y-4 border-t border-slate-200/80 pt-5">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Course Overview &amp; Notes
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {course.description}
                  </p>
                </div>

                {activeLesson.resourceUrl && canWatchActiveLesson && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-700">
                      <FileText className="h-4 w-4 text-indigo-600" />
                      <span>
                        {activeLesson.resourceLabel ||
                          "Downloadable Lesson Resource"}
                      </span>
                    </div>
                    <a
                      href={activeLesson.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-600 hover:text-white"
                    >
                      <span>Open Resource</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && handleSelectLesson(prevLesson)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-35"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous Lesson</span>
                  </button>

                  <button
                    type="button"
                    disabled={!nextLesson}
                    onClick={() => nextLesson && handleSelectLesson(nextLesson)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-35"
                  >
                    <span>Next Lesson</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="xl:col-span-4">
          <div className="sticky top-22 overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-sm">
            <div className="border-b border-slate-200/80 p-5">
              <h2 className="text-base font-extrabold text-slate-900">
                {course.title}
              </h2>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>
                    {progress.completedCount} / {progress.totalLessons} lessons
                  </span>
                  <span className="font-mono font-bold text-indigo-600">
                    {progress.percent}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="max-h-[68vh] divide-y divide-slate-200/80 overflow-y-auto">
              {(course.modules || []).map((mod, mIdx) => {
                const isCollapsed = Boolean(collapsedModules[mod.id]);
                const modLessons = mod.lessons || [];

                return (
                  <div key={mod.id}>
                    <button
                      type="button"
                      onClick={() => toggleModuleCollapse(mod.id)}
                      aria-expanded={!isCollapsed}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                          Module {mIdx + 1}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-slate-900">
                          {mod.title}
                        </p>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                          isCollapsed ? "" : "rotate-180"
                        }`}
                      />
                    </button>

                    {!isCollapsed && (
                      <div className="space-y-1 bg-slate-50/70 px-3 pb-3 pt-1">
                        {modLessons.map((lesson) => {
                          const isActive = activeLesson?.id === lesson.id;
                          const isDone = progress.completedIds.has(lesson.id);
                          const accessible = unlocked || lesson.isFreePreview;

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() =>
                                handleSelectLesson({
                                  ...lesson,
                                  moduleId: mod.id,
                                  moduleTitle: mod.title,
                                })
                              }
                              className={`flex w-full items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs transition-all ${
                                isActive
                                  ? "bg-indigo-50 font-bold text-indigo-800 ring-1 ring-indigo-200"
                                  : "text-slate-700 hover:bg-white"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                                ) : accessible ? (
                                  <PlayCircle className="h-4 w-4 shrink-0 text-indigo-600" />
                                ) : (
                                  <Lock className="h-4 w-4 shrink-0 text-slate-400" />
                                )}
                                <span className="truncate font-medium">
                                  {lesson.title}
                                </span>
                              </div>
                              <span className="shrink-0 font-mono text-[11px] text-slate-500">
                                {lesson.duration}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function DashboardCoursePlayerPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm font-medium text-slate-500">
          Loading course player...
        </div>
      }
    >
      <CourseLmsPlayerInner params={params} />
    </Suspense>
  );
}
