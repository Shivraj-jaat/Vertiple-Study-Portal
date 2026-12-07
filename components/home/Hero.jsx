"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  LogIn,
  Play,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { heroData, initialCourses } from "@/data/siteData";

const VideoPlayer = dynamic(() => import("@/components/shared/VideoPlayer"), {
  ssr: false,
  loading: () => (
    <div className="skeleton-shimmer aspect-video w-full rounded-2xl border border-slate-200" />
  ),
});

const badgeAccentStyles = {
  indigo: {
    iconBg: "bg-indigo-50 text-indigo-600 ring-indigo-200",
    Icon: Users,
  },
  amber: {
    iconBg: "bg-amber-50 text-amber-600 ring-amber-200",
    Icon: Star,
  },
  purple: {
    iconBg: "bg-purple-50 text-purple-600 ring-purple-200",
    Icon: TrendingUp,
  },
};

export default function Hero({ courses = initialCourses }) {
  const { user, loading } = useAuth();
  const [previewOpen, setPreviewOpen] = useState(false);
  const { previewCard, floatingStats } = heroData;

  const previewItems = useMemo(() => {
    const list = [];
    for (const course of courses || []) {
      if (!course.published) continue;
      for (const mod of course.modules || []) {
        for (const lesson of mod.lessons || []) {
          if (lesson.isFreePreview) {
            list.push({
              courseId: course.id,
              courseTitle: course.title,
              instructor: course.instructor,
              moduleTitle: mod.title,
              lesson,
            });
          }
        }
      }
    }
    return list;
  }, [courses]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const activePreview =
    previewItems[selectedIdx] || previewItems[0] || null;
  const rawPreviewVideoUrl = activePreview?.lesson?.videoUrl || "";
  const hasPlayableMedia = Boolean(
    rawPreviewVideoUrl && !rawPreviewVideoUrl.startsWith("blob:")
  );

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    if (previewOpen) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => document.removeEventListener("keydown", handleEsc);
  }, [previewOpen]);

  return (
    <section className="relative overflow-x-clip bg-gradient-to-b from-[#FAFAFF] via-white to-[#F5F3FF]/50 pb-16 pt-12 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24">
      {/* Soft Light Atmospheric Mesh & Textured Backdrop */}
      <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-85 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />
      <div className="bg-dot-pattern pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top_right,black_20%,transparent_75%)]" />
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-indigo-300/35 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 top-16 h-[28rem] w-[28rem] rounded-full bg-purple-300/35 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-amber-200/35 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <div className="animate-fade-up min-w-0 lg:col-span-6">
            <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="break-words">{heroData.badge}</span>
            </div>

            <h1 className="mt-6 text-[clamp(2.125rem,4.5vw,3.75rem)] font-extrabold leading-[1.1] tracking-tight text-slate-900">
              {heroData.headline}{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 bg-clip-text text-transparent">
                {heroData.headlineHighlight}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[clamp(0.95rem,1.5vw,1.125rem)] leading-relaxed text-slate-600">
              {heroData.subheadline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href={heroData.primaryCta.href}
                className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-600/25 transition-[transform,box-shadow,filter] duration-200 hover:scale-[1.02] hover:shadow-xl hover:shadow-indigo-600/30 hover:brightness-110 active:scale-[0.98]"
              >
                <span>{heroData.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              {loading ? (
                <div
                  aria-hidden="true"
                  className="skeleton-shimmer h-[52px] w-full rounded-xl border border-slate-200 sm:w-44"
                />
              ) : user ? (
                <Link
                  href="/dashboard"
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-indigo-200/80 bg-white/90 px-7 py-3.5 text-base font-semibold text-slate-800 shadow-sm backdrop-blur-md transition-[transform,box-shadow,border-color,background-color] duration-200 hover:scale-[1.02] hover:border-indigo-300 hover:bg-indigo-50/50 hover:shadow-md active:scale-[0.98]"
                >
                  <Play className="h-4 w-4 text-indigo-600 transition-transform duration-200 group-hover:scale-110" />
                  <span>Go to Dashboard</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl border border-indigo-200/80 bg-white/90 px-7 py-3.5 text-base font-semibold text-slate-800 shadow-sm backdrop-blur-md transition-[transform,box-shadow,border-color,background-color] duration-200 hover:scale-[1.02] hover:border-indigo-300 hover:bg-indigo-50/50 hover:shadow-md active:scale-[0.98]"
                >
                  <LogIn className="h-4 w-4 text-amber-500 transition-transform duration-200 group-hover:translate-x-0.5" />
                  <span>{heroData.secondaryCta.label}</span>
                </Link>
              )}
            </div>

            {/* Highlights */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200 pt-6">
              {heroData.highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-sm font-medium text-slate-700"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Preview Card Column */}
          <div className="animate-fade-up-delayed relative min-w-0 max-w-full lg:col-span-6">
            <div className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-indigo-400/20 via-purple-400/15 to-amber-300/20 blur-2xl" />
            <div className="relative mx-auto w-full min-w-0 max-w-lg lg:max-w-none lg:px-5 lg:py-9">
              <div className="relative min-w-0">
                <div className="relative min-w-0 max-w-full rounded-3xl border border-indigo-200/75 bg-white/90 p-4 pt-5 pb-5 shadow-[0_24px_65px_rgba(79,70,229,0.12)] backdrop-blur-md sm:p-7 sm:pt-9 sm:pr-6 sm:pb-9">
                  <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-emerald-500" />
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                          Live Learning Hub
                        </span>
                      </div>
                      <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                        {previewCard.title}
                      </h2>
                      <p className="text-xs font-medium text-slate-500">
                        {previewCard.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      aria-label="Watch Free Course & Workspace Preview"
                      title="Watch Free Course Preview"
                      className="group/play flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200 transition-all duration-200 hover:scale-110 hover:bg-gradient-to-r hover:from-indigo-600 hover:to-purple-600 hover:text-white hover:ring-transparent hover:shadow-lg hover:shadow-indigo-500/30"
                    >
                      <Play className="h-5 w-5 fill-current transition-transform duration-200 group-hover/play:scale-105" />
                    </button>
                  </div>

                  <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/90 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                      <span className="font-bold text-indigo-700">
                        {previewCard.activeTrack}
                      </span>
                      <span className="font-mono font-bold text-amber-600">
                        {previewCard.completion}% Complete
                      </span>
                    </div>
                    <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="animate-progress-fill h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500"
                        style={{ width: `${previewCard.completion}%` }}
                      />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-medium text-slate-500">
                      <span>{previewCard.modulesCompleted}</span>
                      <span>Certificate Unlocked at 100%</span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {previewCard.recentModules.map((mod) => (
                      <button
                        key={mod.title}
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-left transition-[border-color,box-shadow] hover:border-indigo-300 hover:shadow-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {mod.title}
                          </p>
                          <p className="text-xs text-slate-500">{mod.duration}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            mod.tag === "Completed"
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                              : mod.tag === "In Progress"
                                ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {mod.tag}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 flex items-end justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/90 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-slate-500">
                        Weekly Learning Velocity
                      </p>
                      <p className="text-sm font-extrabold text-slate-900">
                        +18% Skill Output
                      </p>
                    </div>
                    <div className="flex shrink-0 items-end gap-1.5">
                      {[38, 52, 46, 68, 62, 84, 96].map((height, idx) => (
                        <div
                          key={idx}
                          className="w-2.5 rounded-t-sm bg-gradient-to-t from-indigo-600 to-purple-400"
                          style={{ height: `${Math.round(height * 0.38)}px` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Floating Stat Badges */}
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:mt-0">
                  {floatingStats.map((stat, index) => {
                    const style =
                      badgeAccentStyles[stat.accent] || badgeAccentStyles.indigo;
                    const Icon = style.Icon;
                    const desktopPosition =
                      index === 0
                        ? "lg:-left-4 lg:-top-9 xl:-left-6 lg:animate-float-slow"
                        : index === 1
                          ? "lg:-right-4 lg:-top-9 xl:-right-6 lg:animate-float-delayed"
                          : "lg:-bottom-8 lg:left-8 lg:animate-float-slow-alt";

                    return (
                      <div
                        key={stat.id}
                        className={`z-10 flex items-center gap-3 rounded-2xl border border-indigo-200/75 bg-white/85 px-4 py-2.5 shadow-[0_12px_30px_rgba(79,70,229,0.12)] backdrop-blur-md transition-shadow hover:shadow-[0_16px_36px_rgba(79,70,229,0.18)] lg:absolute ${desktopPosition}`}
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${style.iconBg}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-extrabold leading-tight text-slate-900 sm:text-base">
                            {stat.value}
                          </p>
                          <p className="text-[11px] font-medium text-slate-500">
                            {stat.label}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Course & Workspace Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vertiple Course Preview"
          onClick={() => setPreviewOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                  <Sparkles className="h-3 w-3 text-amber-500" />
                  Free Course Preview
                </span>
                <h3 className="mt-1.5 text-lg font-extrabold text-slate-900">
                  {activePreview
                    ? activePreview.lesson.title
                    : previewCard.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {activePreview
                    ? `${activePreview.courseTitle} • Instructor: ${activePreview.instructor}`
                    : previewCard.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview modal"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {activePreview && hasPlayableMedia ? (
                <VideoPlayer
                  lesson={activePreview.lesson}
                  autoPlay
                />
              ) : (
                <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/25">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <h4 className="mt-4 text-base font-extrabold text-slate-900">
                      Inside {previewCard.title}
                    </h4>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
                      Get step-by-step video lessons, downloadable templates,
                      progress tracking, and verified certificates inside your
                      student dashboard.
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {previewCard.recentModules.map((mod) => (
                      <div
                        key={mod.title}
                        className="rounded-xl border border-slate-200 bg-white p-3"
                      >
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                          {mod.duration}
                        </span>
                        <p className="mt-1 line-clamp-2 text-xs font-bold text-slate-900">
                          {mod.title}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewItems.length > 1 && (
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Switch Free Preview Lesson
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {previewItems.slice(0, 4).map((item, idx) => (
                      <button
                        key={item.lesson.id}
                        type="button"
                        onClick={() => setSelectedIdx(idx)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                          idx === selectedIdx
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                        }`}
                      >
                        {item.courseTitle}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href="#packages"
                  onClick={() => setPreviewOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110"
                >
                  <span>Explore All Packages</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href={user ? "/dashboard/courses" : "/login"}
                  onClick={() => setPreviewOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  <span>
                    {user ? "Open My Courses" : "Sign In to Student Portal"}
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
