"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Tracks active snapped card index and scrolls smoothly to a target card
 * inside a responsive horizontal snap slider on mobile viewports.
 */
export function useMobileSlider(itemCount) {
  const trackRef = useRef(null);
  const rafRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = useCallback(() => {
    if (typeof window === "undefined" || rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || track.children.length === 0) return;

      const paddingLeft =
        parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
      const trackLeftEdge = track.getBoundingClientRect().left + paddingLeft;

      let nearestIdx = 0;
      let smallestDist = Infinity;

      for (let i = 0; i < track.children.length; i += 1) {
        const child = track.children[i];
        if (!child || child.offsetParent === null) continue;
        const dist = Math.abs(
          child.getBoundingClientRect().left - trackLeftEdge
        );
        if (dist < smallestDist) {
          smallestDist = dist;
          nearestIdx = i;
        }
      }

      setActiveIndex(Math.min(nearestIdx, Math.max(0, itemCount - 1)));
    });
  }, [itemCount]);

  const scrollToIndex = useCallback(
    (index) => {
      const track = trackRef.current;
      if (!track || itemCount <= 0 || typeof window === "undefined") return;
      const bounded = ((index % itemCount) + itemCount) % itemCount;
      const target = track.children[bounded];
      if (!target) return;

      const paddingLeft =
        parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
      const trackRect = track.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const nextLeft = Math.max(
        0,
        track.scrollLeft + (targetRect.left - trackRect.left) - paddingLeft
      );

      track.scrollTo({
        left: nextLeft,
        behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")
          ?.matches
          ? "auto"
          : "smooth",
      });
      setActiveIndex(bounded);
    },
    [itemCount]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return { trackRef, activeIndex, handleScroll, scrollToIndex };
}
