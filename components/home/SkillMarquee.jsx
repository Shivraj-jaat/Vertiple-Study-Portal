"use client";

import { useState } from "react";
import {
  Award,
  Bot,
  Briefcase,
  Film,
  Globe,
  Layout,
  Mic,
  Palette,
  PenTool,
  PlayCircle,
  Share2,
  Target,
  TrendingUp,
  Wallet,
  Workflow,
} from "lucide-react";
import {
  languagesList,
  marqueeSkillsRow1,
  marqueeSkillsRow2,
} from "@/data/siteData";

const iconMap = {
  Film,
  Bot,
  Target,
  TrendingUp,
  Palette,
  PenTool,
  Workflow,
  PlayCircle,
  Share2,
  Wallet,
  Briefcase,
  Layout,
  Award,
  Mic,
};

function SkillPill({ item }) {
  const Icon = iconMap[item.icon] || Award;
  return (
    <div className="mx-2 flex shrink-0 items-center gap-2.5 rounded-2xl border border-indigo-100/90 bg-white/95 px-4 py-3 shadow-xs backdrop-blur-sm transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/10">
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/80">
        <Icon className="h-4 w-4" />
      </span>
      <span className="whitespace-nowrap text-sm font-bold text-slate-800">
        {item.label}
      </span>
    </div>
  );
}

export default function SkillMarquee() {
  const [activeLanguage, setActiveLanguage] = useState(languagesList[0].name);

  return (
    <section className="relative overflow-x-clip border-y border-indigo-100/90 bg-gradient-to-r from-[#F5F3FF]/80 via-[#FAFAFF] to-[#EEF2FF]/80 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-600">
              <Globe className="h-3.5 w-3.5" />
              Learn In Your Comfort Language
            </span>
            <h2 className="mt-2 text-[clamp(1.5rem,3vw,1.875rem)] font-extrabold text-slate-900">
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 bg-clip-text text-transparent">
                High-Income Skills
              </span>{" "}
              Taught Simply
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {languagesList.map((lang) => {
              const isSelected = activeLanguage === lang.name;
              return (
                <button
                  key={lang.name}
                  type="button"
                  onClick={() => setActiveLanguage(lang.name)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-[background-color,color,border-color,box-shadow] sm:text-sm ${
                    isSelected
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/20"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                  }`}
                >
                  <span>{lang.name}</span>
                  <span className="text-[11px] opacity-75">{lang.native}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Infinite Marquee Rows */}
      <div className="marquee-wrapper relative mt-10 space-y-4">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#F5F3FF] to-transparent sm:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#EEF2FF] to-transparent sm:w-28" />

        <div className="overflow-hidden">
          <div className="animate-marquee-left">
            {[...marqueeSkillsRow1, ...marqueeSkillsRow1].map((item, idx) => (
              <SkillPill key={`r1-${item.label}-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="overflow-hidden">
          <div className="animate-marquee-right">
            {[...marqueeSkillsRow2, ...marqueeSkillsRow2].map((item, idx) => (
              <SkillPill key={`r2-${item.label}-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
