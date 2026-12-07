"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Cpu,
  LineChart,
  Megaphone,
  PenTool,
  Video,
} from "lucide-react";
import RevealOnScroll from "@/components/shared/RevealOnScroll";
import { careerPathsData } from "@/data/siteData";
import { useMobileSlider } from "@/lib/useMobileSlider";

const roleIcons = {
  Video,
  Cpu,
  Megaphone,
  PenTool,
  Building2,
  LineChart,
};

const accentThemes = {
  indigo: {
    iconBg: "bg-indigo-50 text-indigo-600 ring-indigo-200",
    tag: "bg-indigo-50 text-indigo-700",
    ring: "border-indigo-400 shadow-[0_12px_32px_rgba(79,70,229,0.12)]",
  },
  purple: {
    iconBg: "bg-purple-50 text-purple-600 ring-purple-200",
    tag: "bg-purple-50 text-purple-700",
    ring: "border-purple-400 shadow-[0_12px_32px_rgba(147,51,234,0.12)]",
  },
  rose: {
    iconBg: "bg-rose-50 text-rose-600 ring-rose-200",
    tag: "bg-rose-50 text-rose-700",
    ring: "border-rose-400 shadow-[0_12px_32px_rgba(225,29,72,0.12)]",
  },
  amber: {
    iconBg: "bg-amber-50 text-amber-600 ring-amber-200",
    tag: "bg-amber-50 text-amber-700",
    ring: "border-amber-400 shadow-[0_12px_32px_rgba(245,158,11,0.14)]",
  },
  emerald: {
    iconBg: "bg-emerald-50 text-emerald-600 ring-emerald-200",
    tag: "bg-emerald-50 text-emerald-700",
    ring: "border-emerald-400 shadow-[0_12px_32px_rgba(16,185,129,0.12)]",
  },
  sky: {
    iconBg: "bg-sky-50 text-sky-600 ring-sky-200",
    tag: "bg-sky-50 text-sky-700",
    ring: "border-sky-400 shadow-[0_12px_32px_rgba(14,165,233,0.12)]",
  },
};

const defaultCoverById = Object.fromEntries(
  careerPathsData.map((item) => [item.id, item.imageUrl])
);

export default function CareerPaths({ careerPaths = careerPathsData }) {
  const items =
    Array.isArray(careerPaths) && careerPaths.length > 0
      ? careerPaths
      : careerPathsData;
  const [activeRoleId, setActiveRoleId] = useState(items[0]?.id || "");
  const [failedImages, setFailedImages] = useState({});
  const {
    trackRef: careerTrackRef,
    activeIndex: mobileCareerIdx,
    handleScroll: handleCareerScroll,
    scrollToIndex: scrollToCareer,
  } = useMobileSlider(items.length);

  return (
    <section
      id="career-paths"
      className="relative overflow-x-clip border-t border-indigo-100/90 bg-gradient-to-b from-[#F5F3FF]/65 via-[#FAFAFF] to-[#F5F3FF]/50 py-16 sm:py-24"
    >
      <div className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-purple-300/20 blur-[130px]" />
      <div className="pointer-events-none absolute -left-24 bottom-12 h-80 w-80 rounded-full bg-indigo-300/20 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-700">
              In-Demand Digital Careers
            </span>
            <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-slate-900">
              Explore {items.length} High-Growth{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 bg-clip-text text-transparent">
                Career Paths
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            Click any role card to inspect the core skill pillars and potential
            monthly earning trajectory.
          </p>
        </div>

        <div className="mt-8 flex items-center justify-between text-xs font-semibold text-indigo-600 md:hidden">
          <span className="inline-flex items-center gap-1.5">
            <span>Swipe to explore {items.length} careers</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {mobileCareerIdx + 1} / {items.length}
          </span>
        </div>

        <div
          ref={careerTrackRef}
          onScroll={handleCareerScroll}
          className="mobile-snap-track no-scrollbar -mx-4 -my-3 mt-3 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-4 px-4 py-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:my-0 md:mt-12 md:grid md:grid-cols-[repeat(auto-fit,minmax(min(100%,290px),1fr))] md:gap-6 md:overflow-visible md:px-0 md:py-0"
        >
          {items.map((role, idx) => {
            const Icon = roleIcons[role.icon] || Video;
            const theme = accentThemes[role.accentColor] || accentThemes.indigo;
            const isSelected = activeRoleId === role.id;
            const fallbackCover =
              defaultCoverById[role.id] || "/images/careers/video-editor.jpg";
            const coverSrc =
              !failedImages[role.id] && role.imageUrl
                ? role.imageUrl
                : fallbackCover;

            return (
              <RevealOnScroll
                key={role.id}
                delayMs={idx * 75}
                disableOnMobile
                className="h-auto w-[84vw] max-w-[335px] shrink-0 snap-start md:h-full md:w-auto md:max-w-none md:shrink"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveRoleId(role.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveRoleId(role.id);
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`group flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border bg-white text-left transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? theme.ring
                      : "border-slate-200/90 shadow-xs hover:border-indigo-300 hover:shadow-[0_20px_45px_rgba(99,102,241,0.16)]"
                  }`}
                >
                {/* 16:9 Cover Image Banner */}
                <div className="relative aspect-video w-full shrink-0 overflow-hidden border-b border-slate-200/80 bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverSrc}
                    alt={`${role.title} cover`}
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [role.id]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/35 via-transparent to-slate-900/20" />

                  <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white/95 shadow-sm ring-1 backdrop-blur-md transition-transform duration-300 group-hover:scale-105 ${theme.iconBg}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold shadow-sm ring-1 ring-slate-200/70 backdrop-blur-md ${theme.tag}`}
                    >
                      {role.demandTag}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {role.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-600" />
                  </div>

                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                    {role.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {(role.skills || []).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-4 text-xs">
                    <span className="font-medium text-slate-500">
                      Potential Trajectory
                    </span>
                    <span className="font-bold text-indigo-700">
                      {role.earningRange}
                    </span>
                  </div>
                </div>
              </div>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Mobile Slider Pagination Dots */}
        {items.length > 1 && (
          <div className="mt-4 flex justify-center gap-1 md:hidden">
            {items.map((role, idx) => (
              <button
                key={role.id}
                type="button"
                onClick={() => scrollToCareer(idx)}
                aria-label={`View ${role.title}`}
                className="flex min-h-[44px] min-w-[24px] items-center justify-center p-1"
              >
                <span
                  className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                    mobileCareerIdx === idx
                      ? "w-7 bg-indigo-600"
                      : "w-2 bg-slate-300"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
