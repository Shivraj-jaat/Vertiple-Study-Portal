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
      className="relative overflow-x-clip bg-white py-16 sm:py-24"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-[min(620px,100vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-200/20 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700">
            Simple 4-Step Roadmap
          </span>
          <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-slate-900">
            How{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 bg-clip-text text-transparent">
              vertiple.co
            </span>{" "}
            Works
          </h2>
          <p className="mt-3 text-base text-slate-600">
            A clear execution path from beginner learner to confident creator,
            freelancer, or digital agency founder.
          </p>
        </div>

        <div className="relative mt-10 md:mt-14">
          <div className="pointer-events-none absolute left-10 right-10 top-14 hidden h-0.5 bg-gradient-to-r from-indigo-300 via-purple-300 to-amber-300 lg:block" />

          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-indigo-600 md:hidden">
            <span className="inline-flex items-center gap-1.5">
              <span>Swipe {howItWorksSteps.length} steps</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-[11px] text-slate-500">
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
                  <div className="group relative flex h-full flex-col rounded-3xl border border-slate-200/90 bg-white/95 p-6 shadow-[0_6px_24px_rgba(15,23,42,0.04)] backdrop-blur-sm transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-[0_20px_42px_rgba(79,70,229,0.14)]">
                    <div className="flex items-center justify-between">
                      <div
                        className={`relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-2xl font-extrabold text-slate-200 transition-colors group-hover:text-indigo-300">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="mt-6 text-lg font-extrabold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>

                    {idx < howItWorksSteps.length - 1 && (
                      <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-indigo-600 lg:hidden">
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
                        ? "w-7 bg-indigo-600"
                        : "w-2 bg-slate-300"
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
