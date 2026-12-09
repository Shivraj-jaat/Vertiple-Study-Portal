"use client";

import { motion, useReducedMotion } from "motion/react";

const CORBEL_EASE = [0.16, 1, 0.3, 1];

export default function RevealOnScroll({
  children,
  delayMs = 0,
  className = "",
  disableOnMobile = false,
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={`min-w-0 ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08, margin: "0px 0px -20px 0px" }}
      transition={{
        duration: 0.56,
        delay: delayMs / 1000,
        ease: CORBEL_EASE,
      }}
      className={`min-w-0 ${
        disableOnMobile ? "max-md:!transform-none max-md:!opacity-100" : ""
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
