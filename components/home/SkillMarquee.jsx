"use client";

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

function SkillItem({ item }) {
  const Icon = iconMap[item.icon] || Award;
  return (
    <div className="mx-4 flex shrink-0 items-center gap-2 py-2 text-[var(--cb-text)]">
      <Icon className="h-4 w-4 text-[var(--cb-primary)]" />
      <span className="whitespace-nowrap text-sm font-semibold">
        {item.label}
      </span>
    </div>
  );
}

export default function SkillMarquee() {
  return (
    <section className="relative overflow-x-clip border-y border-[var(--cb-line)] bg-[var(--cb-glass)] py-12 backdrop-blur-md sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center lg:flex-row lg:text-left">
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

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs font-semibold text-[var(--cb-muted)] sm:text-sm">
            {languagesList.map((lang, idx) => (
              <span key={lang.name} className="inline-flex items-center gap-1.5">
                {idx > 0 && <span aria-hidden="true" className="opacity-40">•</span>}
                <span className="text-[var(--cb-text)]">{lang.name}</span>
                <span className="opacity-70">{lang.native}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Infinite Marquee Rows */}
      <div className="marquee-wrapper relative mt-8 space-y-2 [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
        <div className="overflow-hidden">
          <div className="animate-marquee-left">
            {[...marqueeSkillsRow1, ...marqueeSkillsRow1].map((item, idx) => (
              <SkillItem key={`r1-${item.label}-${idx}`} item={item} />
            ))}
          </div>
        </div>

        <div className="overflow-hidden">
          <div className="animate-marquee-right">
            {[...marqueeSkillsRow2, ...marqueeSkillsRow2].map((item, idx) => (
              <SkillItem key={`r2-${item.label}-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
