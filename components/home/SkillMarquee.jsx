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
    <div className="cb-pane-soft mx-2 flex shrink-0 items-center gap-2.5 !rounded-2xl px-4 py-3 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--cb-primary)_38%,var(--cb-line))]">
      <span className="cb-badge-primary flex h-8 w-8 items-center justify-center rounded-xl">
        <Icon className="h-4 w-4" />
      </span>
      <span className="whitespace-nowrap text-sm font-bold text-[var(--cb-text)]">
        {item.label}
      </span>
    </div>
  );
}

export default function SkillMarquee() {
  const [activeLanguage, setActiveLanguage] = useState(languagesList[0].name);

  return (
    <section className="relative overflow-x-clip border-y border-[var(--cb-line)] bg-[var(--cb-glass)] py-14 backdrop-blur-md sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[var(--cb-primary)]">
              <Globe className="h-3.5 w-3.5" />
              Learn In Your Comfort Language
            </span>
            <h2 className="mt-2 text-[clamp(1.5rem,3vw,1.875rem)] font-extrabold text-[var(--cb-text)]">
              <span className="cb-text-gradient">High-Income Skills</span>{" "}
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
                  className={`cb-btn min-h-[44px] gap-2 px-4 py-2 text-xs sm:text-sm ${
                    isSelected ? "cb-btn-ink" : "cb-btn-ghost"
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
      <div className="marquee-wrapper relative mt-10 space-y-4 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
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
