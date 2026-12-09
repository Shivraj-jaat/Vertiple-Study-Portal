"use client";

import {
  ArrowRight,
  GraduationCap,
  Layers,
  Rocket,
  Users,
} from "lucide-react";
import RevealOnScroll from "@/components/shared/RevealOnScroll";
import { howItWorksSteps } from "@/data/siteData";
import { useMobileSlider } from "@/lib/useMobileSlider";

const stepIcons = {
  Layers,
  GraduationCap,
  Users,
  Rocket,
};

export default function HowItWorks() {
  const {
    trackRef: stepsTrackRef,
    activeIndex: mobileStepIdx,
    handleScroll: handleStepsScroll,
    scrollToIndex: scrollToStep,
  } = useMobileSlider(howItWorksSteps.length);

  return (
    <section
      id="how-it-works"
      className="relative overflow-x-clip bg-transparent py-16 sm:py-24"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="cb-badge-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            Simple 4-Step Roadmap
          </span>
          <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-[var(--cb-text)]">
            How{" "}
            <span className="cb-text-gradient">vertiple.co</span>{" "}
            Works
          </h2>
          <p className="mt-3 text-base text-[var(--cb-muted)]">
            A clear execution path from beginner learner to confident creator,
            freelancer, or digital agency founder.
          </p>
        </div>

        <div className="relative mt-10 md:mt-14">
          <div className="pointer-events-none absolute left-10 right-10 top-14 hidden h-0.5 bg-gradient-to-r from-[var(--cb-primary)] via-[var(--cb-accent-2)] to-[var(--cb-primary)] opacity-35 lg:block" />

          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[var(--cb-primary)] md:hidden">
            <span className="inline-flex items-center gap-1.5">
              <span>Swipe {howItWorksSteps.length} steps</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="cb-tabular font-mono text-[11px] text-[var(--cb-muted)]">
              {mobileStepIdx + 1} / {howItWorksSteps.length}
            </span>
          </div>

          <div
            ref={stepsTrackRef}
            onScroll={handleStepsScroll}
            className="mobile-snap-track no-scrollbar -mx-4 -my-3 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-4 px-4 py-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:my-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:py-0 lg:grid-cols-4"
          >
            {howItWorksSteps.map((item, idx) => {
              const Icon = stepIcons[item.icon] || Layers;
              return (
                <RevealOnScroll
                  key={item.step}
                  delayMs={idx * 90}
                  disableOnMobile
                  className="h-auto w-[84vw] max-w-[335px] shrink-0 snap-start md:h-full md:w-auto md:max-w-none md:shrink"
                >
                  <div className="cb-pane group relative flex h-full flex-col p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-[color-mix(in_srgb,var(--cb-primary)_40%,var(--cb-line))]">
                    <div className="flex items-center justify-between">
                      <div className="cb-btn-primary relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="cb-tabular font-mono text-2xl font-extrabold text-[var(--cb-muted)] opacity-35 transition-opacity group-hover:text-[var(--cb-primary)] group-hover:opacity-80">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="mt-6 text-lg font-extrabold text-[var(--cb-text)]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--cb-muted)]">
                      {item.description}
                    </p>

                    {idx < howItWorksSteps.length - 1 && (
                      <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-[var(--cb-primary)] lg:hidden">
                        <span>Next Step</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    )}
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* Mobile Step Indicator Dots */}
          {howItWorksSteps.length > 1 && (
            <div className="mt-4 flex justify-center gap-1 md:hidden">
              {howItWorksSteps.map((item, idx) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => scrollToStep(idx)}
                  aria-label={`View step ${item.step}: ${item.title}`}
                  className="flex min-h-[44px] min-w-[24px] items-center justify-center p-1"
                >
                  <span
                    className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                      mobileStepIdx === idx
                        ? "w-7 bg-[var(--cb-primary)]"
                        : "w-2 bg-[var(--cb-line)]"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
