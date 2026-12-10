"use client";

import { use, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  GripVertical,
  Layers,
  Play,
  Plus,
  Trash2,
  Video,
} from "lucide-react";
import {
  cloneData,
  createUniqueId,
  flattenAllPackages,
} from "@/lib/cmsHelpers";
import { useCmsStore } from "@/lib/useCmsStore";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

const CourseFormModal = dynamic(
  () => import("@/components/admin/CourseFormModal"),
  { ssr: false }
);
const LessonEditorModal = dynamic(
  () => import("@/components/admin/LessonEditorModal"),
  { ssr: false }
);
const VideoPreviewModal = dynamic(
  () => import("@/components/admin/VideoPreviewModal"),
  { ssr: false }
);

export default function CourseCurriculumEditorPage({ params }) {
  const resolvedParams = use(params);
  const courseId = resolvedParams.courseId;

  const { data, loading, saving, error, saveCmsData } = useCmsStore();
  const [newModuleTitle, setNewModuleTitle] = useState("");
  const [editingModuleId, setEditingModuleId] = useState(null);
  const [editingModuleTitle, setEditingModuleTitle] = useState("");
  const [dragModuleIdx, setDragModuleIdx] = useState(null);

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [lessonModalState, setLessonModalState] = useState({
    open: false,
    moduleId: null,
    moduleTitle: "",
    lesson: null,
  });
  const [previewLesson, setPreviewLesson] = useState(null);
  const [toast, setToast] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const course = data.courses.find((c) => c.id === courseId);
  const allPackages = flattenAllPackages(data.packageCategories);
  const pkgNameById = Object.fromEntries(
    allPackages.map((p) => [p.id, p.name])
  );

  const persistCourse = async (updatedCourse, msg) => {
    const nextCourses = cloneData(data.courses).map((c) =>
      c.id === courseId ? updatedCourse : c
    );
    const res = await saveCmsData({ ...data, courses: nextCourses });
    if (res.ok && msg) showToast(msg);
  };

  if (!loading && !course) {
    return (
      <div className="cb-pane p-10 text-center">
        <p className="text-lg font-bold text-[var(--cb-text)]">
          Course not found
        </p>
        <p className="mt-1 text-sm text-[var(--cb-muted)]">
          This course may have been deleted or does not exist.
        </p>
        <Link
          href="/admin/courses"
          className="cb-btn cb-btn-ink mt-5 px-4 py-2 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Courses</span>
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="py-16 text-center text-sm font-medium text-[var(--cb-muted)]">
        Loading curriculum builder...
      </div>
    );
  }

  const modules = course.modules || [];

  const handleAddModule = async (e) => {
    e.preventDefault();
    const title = newModuleTitle.trim();
    if (!title) return;
    const nextCourse = {
      ...cloneData(course),
      modules: [
        ...modules,
        {
          id: createUniqueId("mod"),
          title,
          lessons: [],
        },
      ],
    };
    setNewModuleTitle("");
    await persistCourse(nextCourse, `Added module "${title}".`);
  };

  const handleSaveModuleTitle = async (moduleId) => {
    const title = editingModuleTitle.trim();
    if (!title) return;
    const nextCourse = {
      ...cloneData(course),
      modules: modules.map((m) => (m.id === moduleId ? { ...m, title } : m)),
    };
    setEditingModuleId(null);
    await persistCourse(nextCourse, "Module title updated.");
  };

  const handleDeleteModule = (mod) => {
    setConfirmTarget({ type: "module", mod });
  };

  const handleReorderModule = async (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= modules.length || fromIdx === toIdx) return;
    const reordered = [...modules];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);
    await persistCourse(
      { ...cloneData(course), modules: reordered },
      "Module order updated."
    );
  };

  const handleSaveLesson = async (lessonPayload) => {
    const nextModules = modules.map((mod) => {
      if (mod.id !== lessonModalState.moduleId) return mod;
      const lessons = [...(mod.lessons || [])];
      const existingIdx = lessons.findIndex((l) => l.id === lessonPayload.id);
      if (existingIdx >= 0) {
        lessons[existingIdx] = lessonPayload;
      } else {
        lessons.push(lessonPayload);
      }
      return { ...mod, lessons };
    });

    setLessonModalState({
      open: false,
      moduleId: null,
      moduleTitle: "",
      lesson: null,
    });
    await persistCourse(
      { ...cloneData(course), modules: nextModules },
      `Saved lesson "${lessonPayload.title}".`
    );
  };

  const handleDeleteLesson = (moduleId, lesson) => {
    setConfirmTarget({ type: "lesson", moduleId, lesson });
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    if (confirmTarget.type === "module") {
      const { mod } = confirmTarget;
      const nextCourse = {
        ...cloneData(course),
        modules: modules.filter((m) => m.id !== mod.id),
      };
      setConfirmTarget(null);
      await persistCourse(nextCourse, `Deleted module "${mod.title}".`);
    } else if (confirmTarget.type === "lesson") {
      const { moduleId, lesson } = confirmTarget;
      const nextModules = modules.map((mod) => {
        if (mod.id !== moduleId) return mod;
        return {
          ...mod,
          lessons: (mod.lessons || []).filter((l) => l.id !== lesson.id),
        };
      });
      setConfirmTarget(null);
      await persistCourse(
        { ...cloneData(course), modules: nextModules },
        `Removed lesson "${lesson.title}".`
      );
    }
  };

  const handleMoveLesson = async (moduleId, fromIdx, toIdx) => {
    const nextModules = modules.map((mod) => {
      if (mod.id !== moduleId) return mod;
      const lessons = [...(mod.lessons || [])];
      if (toIdx < 0 || toIdx >= lessons.length) return mod;
      const [moved] = lessons.splice(fromIdx, 1);
      lessons.splice(toIdx, 0, moved);
      return { ...mod, lessons };
    });
    await persistCourse({ ...cloneData(course), modules: nextModules });
  };

  const handleToggleFreePreview = async (moduleId, lessonId) => {
    const nextModules = modules.map((mod) => {
      if (mod.id !== moduleId) return mod;
      return {
        ...mod,
        lessons: (mod.lessons || []).map((l) =>
          l.id === lessonId ? { ...l, isFreePreview: !l.isFreePreview } : l
        ),
      };
    });
    await persistCourse({ ...cloneData(course), modules: nextModules });
  };

  const totalLessons = modules.reduce(
    (sum, m) => sum + (m.lessons || []).length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/courses"
          className="cb-btn cb-btn-ghost px-3.5 py-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-4 w-4 text-[var(--cb-primary)]" />
          <span>Back to Courses</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              persistCourse(
                { ...cloneData(course), published: !course.published },
                course.published ? "Moved to Draft." : "Course Published!"
              )
            }
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              course.published
                ? "cb-badge-up border border-[var(--cb-up)]/35"
                : "cb-btn cb-btn-ghost"
            }`}
          >
            {course.published ? "Published" : "Draft"}
          </button>

          <button
            type="button"
            onClick={() => setCourseModalOpen(true)}
            className="cb-btn cb-btn-ghost px-4 py-2 text-xs font-bold"
          >
            <Edit3 className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
            <span>Edit Course Info</span>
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

      <div className="cb-pane p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--cb-muted)]">
              <span className="font-bold text-[var(--cb-primary)]">
                {course.instructor}
              </span>
              <span>•</span>
              <span>{course.language}</span>
              <span>•</span>
              <span>{course.level}</span>
              <span>•</span>
              <span className="cb-tabular">{course.duration}</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-[var(--cb-text)]">
              {course.title}
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-[var(--cb-muted)]">
              {course.description}
            </p>
            {(course.assignedPackages || []).length > 0 && (
              <p className="mt-2.5 text-xs font-semibold text-[var(--cb-primary)]">
                Unlocked in:{" "}
                {course.assignedPackages
                  .map((pkgId) => pkgNameById[pkgId] || pkgId)
                  .join(" • ")}
              </p>
            )}
          </div>

          <div className="flex shrink-0 gap-6 border-t border-[var(--cb-line)] pt-3 text-center lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <p className="cb-tabular text-2xl font-extrabold text-[var(--cb-text)]">
                {modules.length}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cb-muted)]">
                Modules
              </p>
            </div>
            <div className="w-px bg-[var(--cb-line)]" />
            <div>
              <p className="cb-tabular text-2xl font-extrabold text-[var(--cb-primary)]">
                {totalLessons}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cb-muted)]">
                Videos
              </p>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddModule}
        className="cb-pane flex flex-col gap-3 p-4 sm:flex-row"
      >
        <input
          type="text"
          value={newModuleTitle}
          onChange={(e) => setNewModuleTitle(e.target.value)}
          placeholder="New module title (e.g. Module 2: Scaling Winning Ad Sets)..."
          className="cb-input flex-1 px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={!newModuleTitle.trim() || saving}
          className="cb-btn cb-btn-primary px-5 py-2.5 text-sm font-bold disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span>Add Module</span>
        </button>
      </form>

      <div className="space-y-5">
        {modules.length === 0 ? (
          <div className="cb-pane border-dashed p-10 text-center text-sm text-[var(--cb-muted)]">
            No curriculum modules yet. Create your first module above to start
            uploading lessons.
          </div>
        ) : (
          modules.map((mod, mIdx) => {
            const lessons = mod.lessons || [];
            return (
              <div
                key={mod.id}
                draggable
                onDragStart={() => setDragModuleIdx(mIdx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragModuleIdx !== null) {
                    handleReorderModule(dragModuleIdx, mIdx);
                    setDragModuleIdx(null);
                  }
                }}
                className="cb-pane p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      title="Drag to reorder module"
                      className="cursor-grab text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
                    >
                      <GripVertical className="h-5 w-5" />
                    </span>

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--cb-well)] text-[var(--cb-primary)] ring-1 ring-[var(--cb-line)]">
                      <Layers className="h-4 w-4" />
                    </div>

                    {editingModuleId === mod.id ? (
                      <div className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          value={editingModuleTitle}
                          onChange={(e) =>
                            setEditingModuleTitle(e.target.value)
                          }
                          className="cb-input flex-1 px-3 py-1.5 text-sm font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveModuleTitle(mod.id)}
                          className="cb-btn cb-btn-primary px-3 py-1.5 text-xs font-bold"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-extrabold text-[var(--cb-text)] sm:text-lg">
                          {mod.title}
                        </h2>
                        <p className="cb-tabular text-xs text-[var(--cb-muted)]">
                          {lessons.length} video lesson
                          {lessons.length === 1 ? "" : "s"}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={mIdx === 0}
                      onClick={() => handleReorderModule(mIdx, mIdx - 1)}
                      title="Move module up"
                      className="cb-btn cb-btn-ghost p-1.5 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={mIdx === modules.length - 1}
                      onClick={() => handleReorderModule(mIdx, mIdx + 1)}
                      title="Move module down"
                      className="cb-btn cb-btn-ghost p-1.5 disabled:opacity-30"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingModuleId(mod.id);
                        setEditingModuleTitle(mod.title);
                      }}
                      title="Rename module"
                      className="cb-btn cb-btn-ghost p-1.5"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteModule(mod)}
                      title="Delete module"
                      className="rounded-lg border border-[var(--cb-line)] bg-[var(--cb-down-soft)] p-1.5 text-[var(--cb-down)] hover:brightness-105"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLessonModalState({
                          open: true,
                          moduleId: mod.id,
                          moduleTitle: mod.title,
                          lesson: null,
                        })
                      }
                      className="cb-btn cb-btn-ink ml-1 px-3 py-1.5 text-xs font-bold"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Video</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 divide-y divide-[var(--cb-line)]">
                  {lessons.length === 0 ? (
                    <div className="py-6 text-center text-xs text-[var(--cb-muted)]">
                      No video lessons inside this module yet. Click{" "}
                      <strong className="text-[var(--cb-primary)]">
                        Add Video
                      </strong>{" "}
                      to upload or attach a lesson.
                    </div>
                  ) : (
                    lessons.map((lesson, lIdx) => (
                      <div
                        key={lesson.id}
                        className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="cb-tabular font-mono text-xs font-bold text-[var(--cb-muted)]">
                            {mIdx + 1}.{lIdx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-bold text-[var(--cb-text)]">
                                {lesson.title}
                              </p>
                              {lesson.isFreePreview && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--cb-warn)]">
                                  <Eye className="h-3 w-3" />
                                  Free Preview
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-[var(--cb-muted)]">
                              <span className="cb-tabular inline-flex items-center gap-1">
                                <Video className="h-3 w-3 text-[var(--cb-primary)]" />
                                {lesson.duration}
                              </span>
                              <span>
                                {lesson.cloudinaryPublicId
                                  ? "Cloudinary Video Attached"
                                  : lesson.videoUrl
                                    ? "Video URL attached"
                                    : "Video not attached yet"}
                              </span>
                              {lesson.resourceUrl && (
                                <span className="inline-flex items-center gap-1 font-medium text-[var(--cb-up)]">
                                  <FileText className="h-3 w-3" />
                                  {lesson.resourceLabel || "PDF Attached"}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewLesson(lesson)}
                            className="cb-btn cb-btn-primary px-3 py-1.5 text-xs font-bold"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            <span>Preview</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleFreePreview(mod.id, lesson.id)
                            }
                            title="Toggle Free Preview"
                            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                              lesson.isFreePreview
                                ? "cb-badge-warn border-[var(--cb-warn)]/35"
                                : "border-[var(--cb-line)] bg-[var(--cb-float)] text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
                            }`}
                          >
                            Previewable
                          </button>

                          <button
                            type="button"
                            disabled={lIdx === 0}
                            onClick={() =>
                              handleMoveLesson(mod.id, lIdx, lIdx - 1)
                            }
                            title="Move up"
                            className="cb-btn cb-btn-ghost p-1.5 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={lIdx === lessons.length - 1}
                            onClick={() =>
                              handleMoveLesson(mod.id, lIdx, lIdx + 1)
                            }
                            title="Move down"
                            className="cb-btn cb-btn-ghost p-1.5 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setLessonModalState({
                                open: true,
                                moduleId: mod.id,
                                moduleTitle: mod.title,
                                lesson,
                              })
                            }
                            title="Edit lesson"
                            className="cb-btn cb-btn-ghost p-1.5"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteLesson(mod.id, lesson)}
                            title="Delete lesson"
                            className="rounded-lg border border-[var(--cb-line)] bg-[var(--cb-down-soft)] p-1.5 text-[var(--cb-down)] hover:brightness-105"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <CourseFormModal
        open={courseModalOpen}
        initialCourse={course}
        packageCategories={data.packageCategories}
        saving={saving}
        onClose={() => setCourseModalOpen(false)}
        onSave={async (updated) => {
          await persistCourse(updated, "Course metadata updated.");
          setCourseModalOpen(false);
        }}
      />

      <LessonEditorModal
        open={lessonModalState.open}
        initialLesson={lessonModalState.lesson}
        moduleTitle={lessonModalState.moduleTitle}
        onClose={() =>
          setLessonModalState({
            open: false,
            moduleId: null,
            moduleTitle: "",
            lesson: null,
          })
        }
        onSave={handleSaveLesson}
      />

      <VideoPreviewModal
        lesson={previewLesson}
        onClose={() => setPreviewLesson(null)}
      />

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.type === "module" ? "Delete Module" : "Remove Lesson"
        }
        message={
          confirmTarget?.type === "module"
            ? `Delete module "${confirmTarget.mod.title}" and all its lessons?`
            : confirmTarget?.type === "lesson"
              ? `Remove lesson "${confirmTarget.lesson.title}" from this module?`
              : ""
        }
        confirmLabel={
          confirmTarget?.type === "module" ? "Delete Module" : "Remove Lesson"
        }
        busy={saving}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
