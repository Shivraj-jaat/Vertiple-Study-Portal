"use client";

import { useState } from "react";

export function normalizeMediaSrc(src) {
  if (typeof src !== "string") return "";
  const trimmed = src.trim();
  if (!trimmed || trimmed.startsWith("blob:")) return "";
  return trimmed;
}

/**
 * Renders a resilient `<img>` with `referrerPolicy="no-referrer"` and an automatic
 * fallback placeholder whenever the source is missing or fails to load, preventing
 * broken browser image icons or overlapping `alt` text.
 */
export default function SafeImage({
  src,
  alt = "",
  fallback = null,
  onLoadError,
  className = "",
  ...rest
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const cleanSrc = normalizeMediaSrc(src);

  if (!cleanSrc || failedSrc === cleanSrc) {
    return fallback;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cleanSrc}
      alt={alt}
      decoding="async"
      referrerPolicy="no-referrer"
      className={className}
      onError={(e) => {
        setFailedSrc(cleanSrc);
        if (typeof onLoadError === "function") {
          onLoadError(e);
        }
      }}
      {...rest}
    />
  );
}
