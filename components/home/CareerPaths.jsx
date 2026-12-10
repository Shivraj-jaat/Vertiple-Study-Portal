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

  const activeRole = items.find((role) => role.id === activeRoleId) || items[0];

  return (
    <section
      id="career-paths"
      className="relative overflow-x-clip border-t border-[var(--cb-line)] bg-[var(--cb-glass)] py-16 backdrop-blur-sm sm:py-24"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--cb-warn)]">
              In-Demand Digital Careers
            </p>
            <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-[var(--cb-text)]">
              Explore {items.length} High-Growth{" "}
              <span className="cb-text-gradient">Career Paths</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--cb-muted)] sm:text-base">
            Select any role card to inspect its core skill pillars and potential
            monthly earning trajectory.
          </p>
        </div>

        <div className="mt-8 flex items-center justify-between text-xs font-semibold text-[var(--cb-primary)] md:hidden">
          <span className="inline-flex items-center gap-1.5">
            <span>Swipe to explore {items.length} careers</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="cb-tabular font-mono text-[11px] text-[var(--cb-muted)]">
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
                  className={`cb-pane group flex h-full cursor-pointer flex-col overflow-hidden text-left transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cb-primary)] ${
                    isSelected
                      ? "ring-2 ring-[var(--cb-primary)]"
                      : "hover:border-[color-mix(in_srgb,var(--cb-primary)_40%,var(--cb-line))]"
                  }`}
                >
                  {/* 16:9 Cover Image Banner */}
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden border-b border-[var(--cb-line)]">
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
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--cb-primary)]">
                        <Icon className="h-3.5 w-3.5" />
                        {role.demandTag}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--cb-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--cb-primary)]" />
                    </div>

                    <h3 className="mt-2 text-xl font-extrabold text-[var(--cb-text)]">
                      {role.title}
                    </h3>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--cb-muted)]">
                      {role.description}
                    </p>

                    {(role.skills || []).length > 0 && (
                      <p className="mt-4 text-xs font-medium text-[var(--cb-text)] opacity-85">
                        {(role.skills || []).join(" • ")}
                      </p>
                    )}

                    <div className="mt-5 flex items-center justify-between border-t border-[var(--cb-line)] pt-4 text-xs">
                      <span className="font-medium text-[var(--cb-muted)]">
                        Potential Trajectory
                      </span>
                      <span className="cb-tabular font-bold text-[var(--cb-primary)]">
                        {role.earningRange}
                      </span>
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Selected Role Inspection Strip */}
        {activeRole && (
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[var(--cb-line)] pt-6 sm:flex-row sm:items-center">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--cb-primary)]">
                Selected Path • {activeRole.demandTag}
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-[var(--cb-text)]">
                {activeRole.title} —{" "}
                <span className="cb-tabular text-[var(--cb-primary)]">
                  {activeRole.earningRange}
                </span>
              </h3>
              <p className="mt-1 text-sm text-[var(--cb-muted)]">
                Core Pillars: {(activeRole.skills || []).join(" · ")}
              </p>
            </div>
            <a
              href="#packages"
              className="cb-btn cb-btn-ink shrink-0 gap-2 px-5 py-2.5 text-xs sm:text-sm"
            >
              <span>View Matching Packages</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        )}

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
                      ? "w-7 bg-[var(--cb-primary)]"
                      : "w-2 bg-[var(--cb-line)]"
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
