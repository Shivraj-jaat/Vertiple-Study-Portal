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
  X,
} from "lucide-react";
import AnimatedNumber from "@/components/shared/AnimatedNumber";
import { useAuth } from "@/context/AuthContext";
import { heroData, initialCourses } from "@/data/siteData";

const VideoPlayer = dynamic(() => import("@/components/shared/VideoPlayer"), {
  ssr: false,
  loading: () => (
    <div className="skeleton-shimmer aspect-video w-full rounded-2xl border border-[var(--cb-line)]" />
  ),
});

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
    if (!previewOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEsc);
    };
  }, [previewOpen]);

  return (
    <section className="relative overflow-x-clip bg-transparent pb-12 pt-5 sm:pb-16 sm:pt-7 lg:pb-20 lg:pt-8">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Copy Column */}
          <div className="animate-fade-up min-w-0 lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--cb-primary)]">
              {heroData.badge}
            </p>

            <h1 className="mt-3 text-[clamp(2.125rem,4.5vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight text-[var(--cb-text)] sm:mt-4">
              {heroData.headline}{" "}
              <span className="cb-text-gradient">
                {heroData.headlineHighlight}
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[clamp(0.95rem,1.5vw,1.125rem)] leading-relaxed text-[var(--cb-muted)]">
              {heroData.subheadline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <a
                href={heroData.primaryCta.href}
                className="cb-btn cb-btn-ink group min-h-[48px] gap-2.5 px-7 py-3.5 text-base"
              >
                <span>{heroData.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              {loading ? (
                <div
                  aria-hidden="true"
                  className="skeleton-shimmer h-[52px] w-full rounded-full border border-[var(--cb-line)] sm:w-44"
                />
              ) : user ? (
                <Link
                  href="/dashboard"
                  className="cb-btn cb-btn-ghost group min-h-[48px] gap-2.5 px-7 py-3.5 text-base"
                >
                  <Play className="h-4 w-4 text-[var(--cb-primary)] transition-transform duration-200 group-hover:scale-110" />
                  <span>Go to Dashboard</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="cb-btn cb-btn-ghost group min-h-[48px] gap-2.5 px-7 py-3.5 text-base"
                >
                  <LogIn className="h-4 w-4 text-[var(--cb-primary)] transition-transform duration-200 group-hover:translate-x-0.5" />
                  <span>{heroData.secondaryCta.label}</span>
                </Link>
              )}
            </div>

            {/* Highlights */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[var(--cb-line)] pt-6">
              {heroData.highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-sm font-medium text-[var(--cb-text)]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--cb-up)]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Preview Card Column */}
          <div className="animate-fade-up-delayed relative min-w-0 max-w-full lg:col-span-6">
            <div className="cb-pane mx-auto w-full min-w-0 max-w-lg p-5 sm:p-7 lg:max-w-none">
              <div className="flex items-center justify-between gap-4 border-b border-[var(--cb-line)] pb-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--cb-up)]" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--cb-up)]">
                      Live Learning Hub
                    </span>
                  </div>
                  <h2 className="mt-1 text-lg font-extrabold text-[var(--cb-text)]">
                    {previewCard.title}
                  </h2>
                  <p className="text-xs font-medium text-[var(--cb-muted)]">
                    {previewCard.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  aria-label="Watch Free Course & Workspace Preview"
                  title="Watch Free Course Preview"
                  className="cb-btn cb-btn-primary group/play h-11 w-11 shrink-0 cursor-pointer !rounded-2xl p-0"
                >
                  <Play className="h-5 w-5 fill-current transition-transform duration-200 group-hover/play:scale-105" />
                </button>
              </div>

              <div className="border-b border-[var(--cb-line)] py-4">
                <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                  <span className="font-bold text-[var(--cb-primary)]">
                    {previewCard.activeTrack}
                  </span>
                  <span className="cb-tabular font-mono font-bold text-[var(--cb-warn)]">
                    {previewCard.completion}% Complete
                  </span>
                </div>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--cb-line)]">
                  <div
                    className="animate-progress-fill h-full rounded-full bg-gradient-to-r from-[var(--cb-primary)] to-[var(--cb-accent-2)]"
                    style={{ width: `${previewCard.completion}%` }}
                  />
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-medium text-[var(--cb-muted)]">
                  <span>{previewCard.modulesCompleted}</span>
                  <span>Certificate Unlocked at 100%</span>
                </div>
              </div>

              <div className="divide-y divide-[var(--cb-line)]">
                {previewCard.recentModules.map((mod, idx) => (
                  <button
                    key={mod.title}
                    type="button"
                    onClick={() => {
                      if (previewItems.length > 0) {
                        setSelectedIdx(idx % previewItems.length);
                      }
                      setPreviewOpen(true);
                    }}
                    className="flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 py-3 text-left transition-colors hover:text-[var(--cb-primary)]"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[var(--cb-text)]">
                        {mod.title}
                      </p>
                      <p className="cb-tabular text-xs text-[var(--cb-muted)]">
                        {mod.duration}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-[11px] font-bold ${
                        mod.tag === "Completed"
                          ? "text-[var(--cb-up)]"
                          : mod.tag === "In Progress"
                            ? "text-[var(--cb-primary)]"
                            : "text-[var(--cb-muted)]"
                      }`}
                    >
                      {mod.tag}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-[var(--cb-line)] pt-4">
                {floatingStats.map((stat) => (
                  <div key={stat.id} className="min-w-0">
                    <p className="cb-tabular truncate text-sm font-extrabold text-[var(--cb-text)] sm:text-base">
                      {stat.value}
                    </p>
                    <p className="truncate text-[11px] font-medium text-[var(--cb-muted)]">
                      {stat.label}
                    </p>
                  </div>
                ))}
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cb-pane-float max-h-[90vh] w-full max-w-2xl overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--cb-line)] px-6 py-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--cb-primary)]">
                  Free Course Preview
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-[var(--cb-text)]">
                  {activePreview
                    ? activePreview.lesson.title
                    : previewCard.title}
                </h3>
                <p className="text-xs text-[var(--cb-muted)]">
                  {activePreview
                    ? `${activePreview.courseTitle} • Instructor: ${activePreview.instructor}`
                    : previewCard.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Close preview modal"
                className="cb-btn cb-btn-ghost h-11 w-11 shrink-0 p-0"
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
                <div className="space-y-4 border-b border-[var(--cb-line)] pb-5">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-5 w-5 shrink-0 text-[var(--cb-primary)]" />
                    <div>
                      <h4 className="text-base font-extrabold text-[var(--cb-text)]">
                        Inside {previewCard.title}
                      </h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--cb-muted)]">
                        Step-by-step video lessons, downloadable templates,
                        progress tracking, and verified certificates inside your
                        student dashboard.
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-[var(--cb-line)] border-t border-[var(--cb-line)]">
                    {previewCard.recentModules.map((mod) => (
                      <div
                        key={mod.title}
                        className="flex items-center justify-between gap-3 py-2.5"
                      >
                        <p className="truncate text-xs font-bold text-[var(--cb-text)]">
                          {mod.title}
                        </p>
                        <span className="cb-tabular shrink-0 text-[11px] font-semibold text-[var(--cb-primary)]">
                          {mod.duration}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewItems.length > 1 && (
                <div>
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[var(--cb-muted)]">
                    Switch Free Preview Lesson
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {previewItems.slice(0, 4).map((item, idx) => (
                      <button
                        key={item.lesson.id}
                        type="button"
                        onClick={() => setSelectedIdx(idx)}
                        className={`cb-btn px-3 py-1.5 text-xs ${
                          idx === selectedIdx ? "cb-btn-ink" : "cb-btn-ghost"
                        }`}
                      >
                        {item.courseTitle}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3 border-t border-[var(--cb-line)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href="#packages"
                  onClick={() => setPreviewOpen(false)}
                  className="cb-btn cb-btn-primary gap-2 px-5 py-2.5 text-xs"
                >
                  <span>Explore All Packages</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href={user ? "/dashboard/courses" : "/login"}
                  onClick={() => setPreviewOpen(false)}
                  className="cb-btn cb-btn-ghost gap-1.5 px-4 py-2.5 text-xs"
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
