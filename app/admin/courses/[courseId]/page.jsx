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
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <p className="text-lg font-bold text-slate-900">Course not found</p>
        <p className="mt-1 text-sm text-slate-500">
          This course may have been deleted or does not exist.
        </p>
        <Link
          href="/admin/courses"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Courses</span>
        </Link>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="py-16 text-center text-sm font-medium text-slate-500">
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

  const handleDeleteModule = async (mod) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete module "${mod.title}" and its lessons?`)
    ) {
      return;
    }
    const nextCourse = {
      ...cloneData(course),
      modules: modules.filter((m) => m.id !== mod.id),
    };
    await persistCourse(nextCourse, `Deleted module "${mod.title}".`);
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

  const handleDeleteLesson = async (moduleId, lesson) => {
    const nextModules = modules.map((mod) => {
      if (mod.id !== moduleId) return mod;
      return {
        ...mod,
        lessons: (mod.lessons || []).filter((l) => l.id !== lesson.id),
      };
    });
    await persistCourse(
      { ...cloneData(course), modules: nextModules },
      `Removed lesson "${lesson.title}".`
    );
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
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4 text-indigo-600" />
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
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-slate-200 bg-white text-slate-600"
            }`}
          >
            {course.published ? "Published" : "Draft"}
          </button>

          <button
            type="button"
            onClick={() => setCourseModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50"
          >
            <Edit3 className="h-3.5 w-3.5 text-indigo-600" />
            <span>Edit Course Info</span>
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

      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-bold text-indigo-600">
                {course.instructor}
              </span>
              <span>•</span>
              <span>{course.language}</span>
              <span>•</span>
              <span>{course.level}</span>
              <span>•</span>
              <span>{course.duration}</span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900">
              {course.title}
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
              {course.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {(course.assignedPackages || []).map((pkgId) => (
                <span
                  key={pkgId}
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-bold text-indigo-700"
                >
                  Unlocked in {pkgNameById[pkgId] || pkgId}
                </span>
              ))}
            </div>
          </div>

          <div className="flex shrink-0 gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-center">
            <div>
              <p className="text-2xl font-extrabold text-slate-900">
                {modules.length}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Modules
              </p>
            </div>
            <div className="w-px bg-slate-200" />
            <div>
              <p className="text-2xl font-extrabold text-indigo-600">
                {totalLessons}
              </p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Videos
              </p>
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleAddModule}
        className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row"
      >
        <input
          type="text"
          value={newModuleTitle}
          onChange={(e) => setNewModuleTitle(e.target.value)}
          placeholder="New module title (e.g. Module 2: Scaling Winning Ad Sets)..."
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={!newModuleTitle.trim() || saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          <span>Add Module</span>
        </button>
      </form>

      <div className="space-y-5">
        {modules.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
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
                className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      title="Drag to reorder module"
                      className="cursor-grab text-slate-400 hover:text-slate-700"
                    >
                      <GripVertical className="h-5 w-5" />
                    </span>

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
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
                          className="flex-1 rounded-lg border border-indigo-500 bg-slate-50 px-3 py-1.5 text-sm font-bold text-slate-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveModuleTitle(mod.id)}
                          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Save
                        </button>
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <h2 className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
                          {mod.title}
                        </h2>
                        <p className="text-xs text-slate-500">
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
                      className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={mIdx === modules.length - 1}
                      onClick={() => handleReorderModule(mIdx, mIdx + 1)}
                      title="Move module down"
                      className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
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
                      className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-500 hover:text-slate-900"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteModule(mod)}
                      title="Delete module"
                      className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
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
                      className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-600 hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Video</span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5">
                  {lessons.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-xs text-slate-500">
                      No video lessons inside this module yet. Click{" "}
                      <strong className="text-indigo-600">Add Video</strong> to
                      upload or attach a lesson.
                    </div>
                  ) : (
                    lessons.map((lesson, lIdx) => (
                      <div
                        key={lesson.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-colors hover:border-indigo-300 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white font-mono text-xs font-bold text-slate-600">
                            {mIdx + 1}.{lIdx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="truncate text-sm font-bold text-slate-900">
                                {lesson.title}
                              </p>
                              {lesson.isFreePreview && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                                  <Eye className="h-2.5 w-2.5" />
                                  Free Preview
                                </span>
                              )}
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <Video className="h-3 w-3 text-indigo-600" />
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
                                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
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
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs hover:brightness-110"
                          >
                            <Play className="h-3 w-3 fill-white" />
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
                                ? "border-amber-200 bg-amber-50 text-amber-700"
                                : "border-slate-200 bg-white text-slate-500 hover:text-slate-900"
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
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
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
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30"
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
                            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-slate-900"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteLesson(mod.id, lesson)}
                            title="Delete lesson"
                            className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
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
    </div>
  );
}
