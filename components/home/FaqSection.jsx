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
      className="border-t border-indigo-100/90 bg-gradient-to-b from-[#FAFAFF] to-[#F5F3FF]/60 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700">
            <HelpCircle className="h-3.5 w-3.5" />
            Got Questions?
          </span>
          <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-slate-900">
            Frequently Asked{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-amber-500 bg-clip-text text-transparent">
              Questions
            </span>
          </h2>
          <p className="mt-3 text-base text-slate-600">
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
                  className={`overflow-hidden rounded-2xl border transition-[border-color,box-shadow,background-color] duration-200 ${
                    isOpen
                      ? "border-indigo-300 bg-white shadow-md shadow-indigo-500/10"
                      : "border-slate-200/90 bg-white/95 hover:border-indigo-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleItem(idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="text-sm font-bold text-slate-900 sm:text-base">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-indigo-600 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-100 px-6 pb-5 pt-4 text-sm leading-relaxed text-slate-600">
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
