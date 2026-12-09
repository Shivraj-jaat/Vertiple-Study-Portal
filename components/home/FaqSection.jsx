"use client";

import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import RevealOnScroll from "@/components/shared/RevealOnScroll";
import { faqsData } from "@/data/siteData";

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <section
      id="faq"
      className="border-t border-[var(--cb-line)] bg-[var(--cb-glass)] py-20 backdrop-blur-sm sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="cb-badge-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="h-3.5 w-3.5" />
            Got Questions?
          </span>
          <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-[var(--cb-text)]">
            Frequently Asked{" "}
            <span className="cb-text-gradient">Questions</span>
          </h2>
          <p className="mt-3 text-base text-[var(--cb-muted)]">
            Everything you need to know about vertiple.co packages, mentorship,
            and our learning ecosystem.
          </p>
        </div>

        <RevealOnScroll delayMs={80}>
          <div className="mt-12 space-y-3.5">
            {faqsData.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={`${
                    isOpen ? "cb-pane-strong" : "cb-pane-soft"
                  } overflow-hidden !rounded-2xl transition-[border-color,box-shadow,background-color] duration-200 ${
                    isOpen
                      ? "border-[color-mix(in_srgb,var(--cb-primary)_40%,var(--cb-line))]"
                      : "hover:border-[color-mix(in_srgb,var(--cb-primary)_30%,var(--cb-line))]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="text-sm font-bold text-[var(--cb-text)] sm:text-base">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[var(--cb-primary)] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--cb-line)] px-6 pb-5 pt-4 text-sm leading-relaxed text-[var(--cb-muted)]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
