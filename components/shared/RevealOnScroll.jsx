"use client";

import { useEffect, useRef, useState } from "react";

export default function RevealOnScroll({
  children,
  delayMs = 0,
  className = "",
  disableOnMobile = false,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false;
    if (typeof window.IntersectionObserver === "undefined") return true;
    return Boolean(
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    );
  });

  useEffect(() => {
    const node = ref.current;
    if (!node || visible) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={`min-w-0 transition-[transform,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        visible
          ? "translate-y-0 opacity-100"
          : `${
              disableOnMobile
                ? "max-md:translate-y-0 max-md:opacity-100 md:translate-y-5 md:opacity-0"
                : "translate-y-5 opacity-0"
            } motion-reduce:translate-y-0 motion-reduce:opacity-100`
      } ${className}`}
    >
      {children}
    </div>
  );
}
