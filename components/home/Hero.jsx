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
import AnimatedNumber from "@/components/shared/AnimatedNumber";
import { useAuth } from "@/context/AuthContext";
import { heroData, initialCourses } from "@/data/siteData";

const VideoPlayer = dynamic(() => import("@/components/shared/VideoPlayer"), {
  ssr: false,
  loading: () => (
    <div className="skeleton-shimmer aspect-video w-full rounded-2xl border border-[var(--cb-line)]" />
  ),
});

const badgeAccentStyles = {
  indigo: {
    iconBg:
      "border border-[color-mix(in_srgb,var(--cb-primary)_26%,transparent)] bg-[color-mix(in_srgb,var(--cb-primary)_12%,transparent)] text-[var(--cb-primary)]",
    Icon: Users,
  },
  amber: {
    iconBg: "cb-badge-warn",
    Icon: Star,
  },
  purple: {
    iconBg:
      "border border-[color-mix(in_srgb,var(--cb-accent-2)_26%,transparent)] bg-[color-mix(in_srgb,var(--cb-accent-2)_12%,transparent)] text-[var(--cb-accent-2)]",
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
    <section className="relative overflow-x-clip bg-transparent pb-12 pt-5 sm:pb-16 sm:pt-7 lg:pb-20 lg:pt-8">
      {/* Subtle architectural grid overlay */}
      <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_78%)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <div className="animate-fade-up min-w-0 lg:col-span-6">
            <div className="cb-badge-primary inline-flex max-w-full flex-wrap items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--cb-warn)]" />
              <span className="break-words">{heroData.badge}</span>
            </div>

            <h1 className="mt-4 text-[clamp(2.125rem,4.5vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight text-[var(--cb-text)] sm:mt-5">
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
            <div className="relative mx-auto w-full min-w-0 max-w-lg lg:max-w-none lg:px-5 lg:py-7">
              <div className="relative min-w-0">
                <div className="cb-pane relative min-w-0 max-w-full !rounded-[26px] p-4 pt-5 pb-5 sm:p-7 sm:pt-9 sm:pr-6 sm:pb-9">
                  <div className="flex items-center justify-between gap-4 border-b border-[var(--cb-line)] pb-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-[var(--cb-up)]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-[var(--cb-up)]">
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

                  <div className="cb-well mt-5 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
                      <span className="font-bold text-[var(--cb-primary)]">
                        {previewCard.activeTrack}
                      </span>
                      <span className="cb-tabular font-mono font-bold text-[var(--cb-warn)]">
                        <AnimatedNumber
                          value={previewCard.completion}
                          suffix="% Complete"
                        />
                      </span>
                    </div>
                    <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--cb-glass-2)] ring-1 ring-[var(--cb-line)]">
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

                  <div className="mt-4 space-y-2.5">
                    {previewCard.recentModules.map((mod) => (
                      <button
                        key={mod.title}
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="cb-well flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-[border-color,background-color] hover:border-[color-mix(in_srgb,var(--cb-primary)_40%,var(--cb-line))] hover:bg-[var(--cb-glass-3)]"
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
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            mod.tag === "Completed"
                              ? "cb-badge-up"
                              : mod.tag === "In Progress"
                                ? "cb-badge-primary"
                                : "cb-badge text-[var(--cb-muted)]"
                          }`}
                        >
                          {mod.tag}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="cb-well mt-5 flex items-end justify-between gap-2 px-4 py-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[var(--cb-muted)]">
                        Weekly Learning Velocity
                      </p>
                      <p className="cb-tabular text-sm font-extrabold text-[var(--cb-text)]">
                        +18% Skill Output
                      </p>
                    </div>
                    <div className="flex shrink-0 items-end gap-1.5">
                      {[38, 52, 46, 68, 62, 84, 96].map((height, idx) => (
                        <div
                          key={idx}
                          className="w-2.5 rounded-t-sm bg-gradient-to-t from-[var(--cb-primary)] to-[var(--cb-accent-2)]"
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
                        ? "lg:-left-4 lg:-top-7 xl:-left-6 lg:animate-float-slow"
                        : index === 1
                          ? "lg:-right-4 lg:-top-7 xl:-right-6 lg:animate-float-delayed"
                          : "lg:-bottom-7 lg:left-8 lg:animate-float-slow-alt";

                    return (
                      <div
                        key={stat.id}
                        className={`cb-pane z-10 flex items-center gap-3 !rounded-2xl px-4 py-2.5 transition-transform duration-200 hover:-translate-y-0.5 lg:absolute ${desktopPosition}`}
                      >
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${style.iconBg}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="cb-tabular text-sm font-extrabold leading-tight text-[var(--cb-text)] sm:text-base">
                            {stat.value}
                          </p>
                          <p className="text-[11px] font-medium text-[var(--cb-muted)]">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cb-pane-float max-h-[90vh] w-full max-w-2xl overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--cb-line)] px-6 py-4">
              <div>
                <span className="cb-badge-primary inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                  <Sparkles className="h-3 w-3 text-[var(--cb-warn)]" />
                  Free Course Preview
                </span>
                <h3 className="mt-1.5 text-lg font-extrabold text-[var(--cb-text)]">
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
                <div className="cb-well p-6">
                  <div className="flex flex-col items-center text-center">
                    <div className="cb-btn-primary flex h-14 w-14 items-center justify-center rounded-2xl">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <h4 className="mt-4 text-base font-extrabold text-[var(--cb-text)]">
                      Inside {previewCard.title}
                    </h4>
                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--cb-muted)]">
                      Get step-by-step video lessons, downloadable templates,
                      progress tracking, and verified certificates inside your
                      student dashboard.
                    </p>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {previewCard.recentModules.map((mod) => (
                      <div
                        key={mod.title}
                        className="cb-pane-soft !rounded-xl p-3"
                      >
                        <span className="cb-tabular text-[10px] font-bold uppercase tracking-wider text-[var(--cb-primary)]">
                          {mod.duration}
                        </span>
                        <p className="mt-1 line-clamp-2 text-xs font-bold text-[var(--cb-text)]">
                          {mod.title}
                        </p>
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
