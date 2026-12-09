"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, Video } from "lucide-react";

const WATERMARK_POSITIONS = [
  "top-4 left-4",
  "top-4 right-4",
  "bottom-14 left-4",
  "bottom-14 right-4",
  "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
];

function extractYouTubeId(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "").split("/")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/shorts/")[1]?.split("/")[0] || null;
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/embed/")[1]?.split("/")[0] || null;
      }
      return parsed.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

export default function VideoPlayer({
  lesson,
  poster,
  autoPlay = false,
  emptyHint,
  watermarkText,
}) {
  const [slotIndex, setSlotIndex] = useState(0);

  useEffect(() => {
    if (!watermarkText) return undefined;
    const timer = setInterval(() => {
      setSlotIndex((prev) => (prev + 1) % WATERMARK_POSITIONS.length);
    }, 12000);
    return () => clearInterval(timer);
  }, [watermarkText]);

  if (!lesson) return null;

  const rawUrl = lesson.videoUrl || "";
  const directUrl = rawUrl.startsWith("blob:") ? "" : rawUrl;
  const youtubeId = extractYouTubeId(directUrl);
  const isPlayableVideo = Boolean(directUrl) && !youtubeId;
  const isCloudinaryMov =
    directUrl.includes("res.cloudinary.com/") &&
    /\.mov(\?.*)?$/i.test(directUrl);

  const handleBlockedShortcut = (e) => {
    if (
      (e.ctrlKey || e.metaKey) &&
      ["s", "u", "p"].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
    }
  };

  const renderProtectedFrame = (mediaNode) => (
    <div className="space-y-2">
      <div
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onKeyDown={handleBlockedShortcut}
        className="relative aspect-video w-full select-none overflow-hidden rounded-2xl border border-[var(--cb-line)] bg-black shadow-xl"
      >
        {mediaNode}
        {watermarkText && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute z-20 select-none rounded-md bg-slate-950/55 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wide text-white/70 backdrop-blur-[1px] transition-all duration-700 ${WATERMARK_POSITIONS[slotIndex]}`}
          >
            {watermarkText}
          </div>
        )}
      </div>
      {watermarkText && (
        <p className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--cb-muted)]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--cb-up)]" />
          <span>
            Protected stream licensed to {watermarkText}. Downloading or
            re-distributing is strictly prohibited.
          </span>
        </p>
      )}
    </div>
  );

  if (youtubeId) {
    return renderProtectedFrame(
      <iframe
        src={`https://www.youtube.com/embed/${youtubeId}?rel=0&modestbranding=1${autoPlay ? "&autoplay=1" : ""}`}
        title={lesson.title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="h-full w-full border-0"
      />
    );
  }

  if (isPlayableVideo) {
    return renderProtectedFrame(
      isCloudinaryMov ? (
        <video
          key={directUrl}
          poster={poster || undefined}
          controls
          controlsList="nodownload"
          disablePictureInPicture
          autoPlay={autoPlay}
          playsInline
          preload="metadata"
          onContextMenu={(e) => e.preventDefault()}
          className="h-full w-full bg-black object-contain"
        >
          <source
            src={directUrl.replace(/\.mov(\?.*)?$/i, ".mp4$1")}
            type="video/mp4"
          />
          <source src={directUrl} />
        </video>
      ) : (
        <video
          key={directUrl}
          src={directUrl}
          poster={poster || undefined}
          controls
          controlsList="nodownload"
          disablePictureInPicture
          autoPlay={autoPlay}
          playsInline
          preload="metadata"
          onContextMenu={(e) => e.preventDefault()}
          className="h-full w-full bg-black object-contain"
        />
      )
    );
  }

  return (
    <div className="cb-well flex aspect-video w-full flex-col items-center justify-center rounded-2xl border-dashed p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--cb-float)] text-[var(--cb-primary)] ring-1 ring-[var(--cb-line)]">
        <Video className="h-6 w-6" />
      </div>
      <p className="mt-4 text-sm font-bold text-[var(--cb-text)]">
        Video Lesson Ready for Upload
      </p>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[var(--cb-muted)]">
        {emptyHint ||
          "Upload a video to Cloudinary or add a direct MP4 / YouTube video URL in the Admin Curriculum Builder to play this lecture."}
      </p>
    </div>
  );
}
