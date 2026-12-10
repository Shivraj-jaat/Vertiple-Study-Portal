import { Award } from "lucide-react";
import RevealOnScroll from "@/components/shared/RevealOnScroll";
import { mediaLogos } from "@/data/siteData";

export default function MediaStrip() {
  return (
    <section
      aria-label="Featured and Recognized By"
      className="border-y border-[var(--cb-line)] bg-[var(--cb-glass)] py-10 backdrop-blur-md"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center gap-2 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[var(--cb-muted)]">
            <Award className="h-3.5 w-3.5 text-[var(--cb-warn)]" />
            Featured &amp; Recognized By
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {mediaLogos.map((item, idx) => (
            <RevealOnScroll key={item.id} delayMs={idx * 45}>
              <div className="flex flex-col items-center justify-center py-2 text-center">
                <span className="text-sm font-extrabold tracking-tight text-[var(--cb-text)] opacity-80 sm:text-base">
                  {item.name}
                </span>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--cb-muted)]">
                  {item.tagline}
                </span>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
