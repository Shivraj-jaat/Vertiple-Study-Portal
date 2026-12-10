"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

const defaultFormat = (n) => Math.round(n).toLocaleString("en-IN");

export default function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  duration = 0.85,
  format = defaultFormat,
  className = "",
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const prefersReduced = useReducedMotion();
  const numericValue = Number(value);
  const isValid = Number.isFinite(numericValue);
  const formatRef = useRef(format);
  formatRef.current = format;
  const hasAnimatedRef = useRef(false);

  const [display, setDisplay] = useState(() =>
    isValid ? format(numericValue) : String(value ?? "")
  );

  useEffect(() => {
    if (!isValid || !inView || prefersReduced) return undefined;
    if (hasAnimatedRef.current) {
      setDisplay(formatRef.current(numericValue));
      return undefined;
    }
    hasAnimatedRef.current = true;

    const controls = animate(0, numericValue, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(latest) {
        setDisplay(formatRef.current(latest));
      },
    });

    return () => controls.stop();
  }, [isValid, numericValue, inView, prefersReduced, duration]);

  if (!isValid) {
    return <span className={`cb-tabular ${className}`}>{value}</span>;
  }

  return (
    <span ref={ref} className={`cb-tabular ${className}`}>
      {prefix}
      {prefersReduced || !inView ? formatRef.current(numericValue) : display}
      {suffix}
    </span>
  );
}
