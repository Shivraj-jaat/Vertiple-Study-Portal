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
  const [moduleToggles, setModuleToggles] = useState({});
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [progressError, setProgressError] = useState("");
  const [showMobileCurriculum, setShowMobileCurriculum] = useState(false);

  const course = (data.courses || []).find((c) => c.id === courseId);
  const allPackages = flattenAllPackages(data.packageCategories);
  const pkgNameMap = Object.fromEntries(
    allPackages.map((p) => [p.id, p.name])
  );

  if (!loading && !course) {
    return (
      <div className="cb-pane p-10 text-center">
        <p className="text-lg font-bold text-[var(--cb-text)]">Course not found</p>
        <p className="mt-1 text-sm text-[var(--cb-muted)]">
          This course may have been unpublished or removed.
        </p>
        <Link
          href="/dashboard/courses"
          className="cb-btn cb-btn-ink mt-5 gap-2 px-4 py-2 text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to My Courses</span>
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="py-16 text-center text-sm font-medium text-[var(--cb-muted)]">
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

  const handleToggleCompleted = async (advanceToNext = false) => {
    if (!activeLesson || !isFirebaseConfigured || !db || !user || !unlocked) {
      return;
    }
    setUpdatingProgress(true);
    setProgressError("");
    try {
      const fieldPath = `completedLessons.${course.id}`;
      await updateDoc(doc(db, "users", user.uid), {
        [fieldPath]: isLessonCompleted && !advanceToNext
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
      if (advanceToNext && nextLesson) {
        handleSelectLesson(nextLesson);
      }
    } catch (err) {
      setProgressError(err?.message || "Could not update lesson progress. Please retry.");
    } finally {
      setUpdatingProgress(false);
    }
  };

  const toggleModuleCollapse = (moduleId) => {
    setModuleToggles((prev) => {
      const currentExpanded =
        moduleId in prev ? prev[moduleId] : moduleId === activeLesson?.moduleId;
      return {
        ...prev,
        [moduleId]: !currentExpanded,
      };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/courses"
          className="cb-btn cb-btn-ghost gap-2 px-3.5 py-2 text-xs"
        >
          <ArrowLeft className="h-4 w-4 text-[var(--cb-primary)]" />
          <span>Back to My Courses</span>
        </Link>

        <div className="flex items-center gap-3 text-xs font-medium text-[var(--cb-muted)]">
          <span>{course.instructor}</span>
          <span>•</span>
          <span>{course.language}</span>
          <span>•</span>
          <span className="cb-tabular font-bold text-[var(--cb-primary)]">
            {progress.percent}% Completed
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <div className="cb-pane overflow-hidden p-3 sm:p-4">
            {!activeLesson ? (
              <div className="p-12 text-center text-sm text-[var(--cb-muted)]">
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
              <div className="flex aspect-video w-full flex-col items-center justify-center p-6 text-center">
                <Lock className="h-8 w-8 text-[var(--cb-warn)]" />
                <h2 className="mt-4 text-lg font-extrabold text-[var(--cb-text)]">
                  This Lesson Is Locked
                </h2>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--cb-muted)]">
                  Upgrade your account to{" "}
                  <strong className="text-[var(--cb-warn)]">
                    {requiredNames || "an eligible package"}
                  </strong>{" "}
                  to unlock all modules, resources, and completion tracking.
                </p>
                <Link
                  href="/#packages"
                  className="cb-btn cb-btn-primary mt-5 gap-2 px-5 py-2.5 text-xs font-extrabold"
                >
                  <span>Upgrade / Buy Package</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between xl:hidden">
            <button
              type="button"
              onClick={() => setShowMobileCurriculum((prev) => !prev)}
              aria-expanded={showMobileCurriculum}
              className="cb-btn cb-btn-ghost w-full justify-between px-4 py-2.5 text-xs font-bold"
            >
              <span>
                Course Curriculum ({progress.completedCount}/{progress.totalLessons} lessons)
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${
                  showMobileCurriculum ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {activeLesson && (
            <div className="cb-pane p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cb-primary)]">
                    <span className="font-bold">
                      {activeLesson.moduleTitle}
                    </span>
                    <span className="text-[var(--cb-muted)]">•</span>
                    <span className="cb-tabular font-mono font-semibold text-[var(--cb-muted)]">
                      {activeLesson.duration}
                    </span>
                    {activeLesson.isFreePreview && !unlocked && (
                      <>
                        <span className="text-[var(--cb-muted)]">•</span>
                        <span className="inline-flex items-center gap-1 font-bold text-[var(--cb-warn)]">
                          <Eye className="h-3 w-3" />
                          Free Preview
                        </span>
                      </>
                    )}
                  </div>
                  <h1 className="mt-2 text-xl font-extrabold text-[var(--cb-text)] sm:text-2xl">
                    {activeLesson.title}
                  </h1>
                </div>

                {unlocked && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={updatingProgress}
                      onClick={() => handleToggleCompleted(false)}
                      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                        isLessonCompleted
                          ? "text-[var(--cb-up)]"
                          : "cb-btn cb-btn-primary"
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
                    {!isLessonCompleted && nextLesson && (
                      <button
                        type="button"
                        disabled={updatingProgress}
                        onClick={() => handleToggleCompleted(true)}
                        className="cb-btn cb-btn-ink shrink-0 gap-1.5 px-4 py-2.5 text-xs font-bold"
                      >
                        <span>Complete &amp; Next</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {progressError && (
                <p className="mt-3 text-xs font-semibold text-[var(--cb-down)]">
                  {progressError}
                </p>
              )}

              <div className="mt-5 space-y-4 border-t border-[var(--cb-line)] pt-5">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--cb-muted)]">
                    Course Overview &amp; Notes
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--cb-muted)]">
                    {course.description}
                  </p>
                </div>

                {activeLesson.resourceUrl && canWatchActiveLesson && (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cb-line)] pt-4">
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-[var(--cb-text)]">
                      <FileText className="h-4 w-4 text-[var(--cb-primary)]" />
                      <span>
                        {activeLesson.resourceLabel ||
                          "Downloadable Lesson Resource"}
                      </span>
                    </div>
                    <a
                      href={activeLesson.resourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cb-btn cb-btn-primary px-3 py-1.5 text-xs"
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
                    className="cb-btn cb-btn-ghost gap-2 px-4 py-2 text-xs disabled:opacity-35"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous Lesson</span>
                  </button>

                  <button
                    type="button"
                    disabled={!nextLesson}
                    onClick={() => nextLesson && handleSelectLesson(nextLesson)}
                    className="cb-btn cb-btn-ghost gap-2 px-4 py-2 text-xs disabled:opacity-35"
                  >
                    <span>Next Lesson</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <aside
          className={`${
            showMobileCurriculum ? "block" : "hidden"
          } xl:col-span-4 xl:block`}
        >
          <div className="cb-pane sticky top-22 overflow-hidden">
            <div className="border-b border-[var(--cb-line)] p-5">
              <h2 className="text-base font-extrabold text-[var(--cb-text)]">
                {course.title}
              </h2>
              <div className="mt-3">
                <div className="flex justify-between text-xs text-[var(--cb-muted)]">
                  <span className="cb-tabular">
                    {progress.completedCount} / {progress.totalLessons} lessons
                  </span>
                  <span className="cb-tabular font-mono font-bold text-[var(--cb-primary)]">
                    {progress.percent}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--cb-well)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--cb-primary)] to-[var(--cb-up)] transition-all duration-300"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="max-h-[68vh] divide-y divide-[var(--cb-line)] overflow-y-auto">
              {(course.modules || []).map((mod, mIdx) => {
                const isExpanded =
                  mod.id in moduleToggles
                    ? moduleToggles[mod.id]
                    : mod.id === activeLesson?.moduleId;
                const modLessons = mod.lessons || [];

                return (
                  <div key={mod.id}>
                    <button
                      type="button"
                      onClick={() => toggleModuleCollapse(mod.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-[var(--cb-glass-2)]"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--cb-primary)]">
                          Module {mIdx + 1}
                        </p>
                        <p className="mt-0.5 truncate text-sm font-bold text-[var(--cb-text)]">
                          {mod.title}
                        </p>
                      </div>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--cb-muted)] transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isExpanded && (
                      <div className="divide-y divide-[var(--cb-line)] border-t border-[var(--cb-line)] px-3 py-1">
                        {modLessons.map((lesson) => {
                          const isActive = activeLesson?.id === lesson.id;
                          const isDone = progress.completedIds.has(lesson.id);
                          const accessible = unlocked || lesson.isFreePreview;

                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => {
                                handleSelectLesson({
                                  ...lesson,
                                  moduleId: mod.id,
                                  moduleTitle: mod.title,
                                });
                                setShowMobileCurriculum(false);
                              }}
                              className={`flex w-full items-center justify-between gap-2.5 px-3 py-2.5 text-left text-xs transition-colors ${
                                isActive
                                  ? "font-bold text-[var(--cb-primary)]"
                                  : "text-[var(--cb-text)] hover:text-[var(--cb-primary)]"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                {isDone ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--cb-up)]" />
                                ) : accessible ? (
                                  <PlayCircle className="h-4 w-4 shrink-0 text-[var(--cb-primary)]" />
                                ) : (
                                  <Lock className="h-4 w-4 shrink-0 text-[var(--cb-muted)]" />
                                )}
                                <span className="truncate font-medium">
                                  {lesson.title}
                                </span>
                              </div>
                              <span className="cb-tabular shrink-0 font-mono text-[11px] text-[var(--cb-muted)]">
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
        <div className="py-16 text-center text-sm font-medium text-[var(--cb-muted)]">
          Loading course player...
        </div>
      }
    >
      <CourseLmsPlayerInner params={params} />
    </Suspense>
  );
}
