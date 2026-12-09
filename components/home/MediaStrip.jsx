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

        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {mediaLogos.map((item, idx) => (
            <RevealOnScroll key={item.id} delayMs={idx * 55}>
              <div className="cb-pane-soft group flex flex-col items-center justify-center !rounded-2xl px-4 py-4 text-center opacity-85 grayscale transition-[transform,opacity,border-color,box-shadow,filter] duration-300 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--cb-primary)_38%,var(--cb-line))] hover:opacity-100 hover:grayscale-0">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-gradient-to-tr from-[var(--cb-primary)] to-[var(--cb-accent-2)] transition-transform duration-300 group-hover:scale-125" />
                  <span className="text-sm font-extrabold tracking-tight text-[var(--cb-text)] sm:text-base">
                    {item.name}
                  </span>
                </div>
                <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--cb-muted)] group-hover:text-[var(--cb-primary)]">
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
