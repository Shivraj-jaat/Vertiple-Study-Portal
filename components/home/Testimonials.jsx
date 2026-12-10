"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Play,
  Quote,
  Sparkles,
  Star,
  Video,
  X,
} from "lucide-react";
import { mentorsData, studentTestimonials } from "@/data/siteData";
import RevealOnScroll from "@/components/shared/RevealOnScroll";
import { useMobileSlider } from "@/lib/useMobileSlider";
import SafeImage from "@/components/shared/SafeImage";

const VideoPlayer = dynamic(() => import("@/components/shared/VideoPlayer"), {
  ssr: false,
  loading: () => (
    <div className="skeleton-shimmer aspect-video w-full rounded-2xl border border-[var(--cb-line)]" />
  ),
});

export default function Testimonials({
  mentors = mentorsData,
  testimonials = studentTestimonials,
}) {
  const mentorList =
    Array.isArray(mentors) && mentors.length > 0 ? mentors : mentorsData;
  const testimonialList =
    Array.isArray(testimonials) && testimonials.length > 0
      ? testimonials
      : studentTestimonials;

  const [mentorIndex, setMentorIndex] = useState(0);
  const [activeVideo, setActiveVideo] = useState(null);
  const [failedVideoThumbs, setFailedVideoThumbs] = useState({});

  const visibleMentorsCount = Math.min(3, mentorList.length);
  const maxIndex = Math.max(0, mentorList.length - visibleMentorsCount);
  const clampedIndex = Math.min(mentorIndex, maxIndex);

  const {
    trackRef: mentorTrackRef,
    activeIndex: mobileMentorIdx,
    handleScroll: handleMentorScroll,
    scrollToIndex: scrollToMentor,
  } = useMobileSlider(mentorList.length);

  const {
    trackRef: storyTrackRef,
    activeIndex: mobileStoryIdx,
    handleScroll: handleStoryScroll,
    scrollToIndex: scrollToStory,
  } = useMobileSlider(testimonialList.length);

  const handlePrevMentor = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      scrollToMentor(mobileMentorIdx - 1);
      return;
    }
    setMentorIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNextMentor = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      scrollToMentor(mobileMentorIdx + 1);
      return;
    }
    setMentorIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === "Escape") {
        setActiveVideo(null);
      }
    };
    if (activeVideo) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [activeVideo]);

  return (
    <section
      id="testimonials"
      className="relative overflow-x-clip border-t border-[var(--cb-line)] bg-transparent py-16 sm:py-24"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Mentors Carousel Header */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[var(--cb-primary)]">
              <GraduationCap className="h-3.5 w-3.5" />
              Learn From Practitioners
            </span>
            <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-[var(--cb-text)]">
              Meet Your{" "}
              <span className="cb-text-gradient">Industry Mentors</span>
            </h2>
          </div>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={handlePrevMentor}
              aria-label="Previous mentors"
              className="cb-btn cb-btn-ghost h-11 w-11 p-0"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNextMentor}
              aria-label="Next mentors"
              className="cb-btn cb-btn-ghost h-11 w-11 p-0"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mentor Cards Carousel (Mobile Horizontal Slider / Desktop Grid) */}
        <div
          ref={mentorTrackRef}
          onScroll={handleMentorScroll}
          className="mobile-snap-track no-scrollbar -mx-4 -my-3 mt-8 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-4 px-4 py-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:my-0 md:mt-10 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:py-0"
        >
          {mentorList.map((mentor, idx) => {
            const isDesktopVisible =
              idx >= clampedIndex && idx < clampedIndex + visibleMentorsCount;
            return (
              <RevealOnScroll
                key={mentor.id}
                delayMs={(idx % visibleMentorsCount) * 90}
                disableOnMobile
                className={`h-auto w-[84vw] max-w-[335px] shrink-0 snap-start md:h-full md:w-auto md:max-w-none md:shrink ${
                  isDesktopVisible ? "" : "md:hidden"
                }`}
              >
              <div className="cb-pane flex h-full flex-col p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-[color-mix(in_srgb,var(--cb-primary)_40%,var(--cb-line))]">
              <div className="flex items-center gap-4">
                <SafeImage
                  src={mentor.avatarUrl}
                  alt={mentor.name}
                  width={64}
                  height={64}
                  loading="lazy"
                  className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--cb-line)] object-cover shadow-md"
                  fallback={
                    <div
                      className={`cb-btn-primary flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold shadow-md`}
                    >
                      {mentor.initials}
                    </div>
                  }
                />
                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold text-[var(--cb-text)]">
                    {mentor.name}
                  </h3>
                  <p className="text-xs font-bold text-[var(--cb-primary)]">
                    {mentor.role}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[var(--cb-muted)]">
                    {mentor.experience}
                  </p>
                </div>
              </div>

              <p className="mt-5 flex-1 text-sm leading-relaxed text-[var(--cb-muted)]">
                {mentor.bio}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--cb-line)] pt-4 text-xs">
                <span className="font-semibold text-[var(--cb-text)]">
                  {mentor.specialty}
                </span>
                <span className="cb-tabular font-bold text-[var(--cb-warn)]">
                  {mentor.studentsMentored}
                </span>
              </div>
              </div>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Mobile Mentor Indicator Dots */}
        {mentorList.length > 1 && (
          <div className="mt-4 flex justify-center gap-1 md:hidden">
            {mentorList.map((mentor, idx) => (
              <button
                key={mentor.id}
                type="button"
                onClick={() => scrollToMentor(idx)}
                aria-label={`Show mentor ${mentor.name}`}
                className="flex min-h-[44px] min-w-[24px] items-center justify-center p-1"
              >
                <span
                  className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                    mobileMentorIdx === idx
                      ? "w-7 bg-[var(--cb-primary)]"
                      : "w-2 bg-[var(--cb-line)]"
                  }`}
                />
              </button>
            ))}
          </div>
        )}

        {/* Desktop Carousel Indicator Dots */}
        <div className="mt-5 hidden justify-center gap-1 md:flex">
          {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setMentorIndex(idx)}
              aria-label={`Show mentor slide ${idx + 1}`}
              className="flex min-h-[44px] min-w-[28px] items-center justify-center p-1"
            >
              <span
                className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                  mentorIndex === idx
                    ? "w-7 bg-[var(--cb-primary)]"
                    : "w-2 bg-[var(--cb-line)]"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Student Video Testimonials */}
        <div className="mt-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[var(--cb-warn)]">
              <Sparkles className="h-3.5 w-3.5" />
              Verified Learner Stories
            </span>
            <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--cb-text)]">
              Real Outcomes From{" "}
              <span className="cb-text-gradient">vertiple.co Students</span>
            </h3>
          </div>

          <div
            ref={storyTrackRef}
            onScroll={handleStoryScroll}
            className="mobile-snap-track no-scrollbar -mx-4 -my-3 mt-8 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-4 px-4 py-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:my-0 md:mt-10 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:py-0"
          >
            {testimonialList.map((item, idx) => (
              <RevealOnScroll
                key={item.id}
                delayMs={idx * 90}
                disableOnMobile
                className="h-auto w-[84vw] max-w-[335px] shrink-0 snap-start md:h-full md:w-auto md:max-w-none md:shrink"
              >
                <div className="cb-pane flex h-full flex-col p-6 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--cb-primary)_40%,var(--cb-line))]">
                {/* Video Thumbnail Trigger (only interactive when videoUrl exists) */}
                {item.videoUrl ? (
                  <button
                    type="button"
                    onClick={() => setActiveVideo(item)}
                    className="group relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-xl border border-[var(--cb-line)] p-4 text-left"
                  >
                    <SafeImage
                      src={item.thumbnailUrl}
                      alt={item.videoTitle || item.name}
                      width={640}
                      height={360}
                      loading="lazy"
                      onLoadError={() =>
                        setFailedVideoThumbs((prev) => ({
                          ...prev,
                          [item.id]: true,
                        }))
                      }
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      fallback={null}
                    />
                    {item.thumbnailUrl && !failedVideoThumbs[item.id] && (
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/40" />
                    )}
                    <div className="relative z-10 flex w-full items-center justify-between gap-2 text-[11px] font-semibold text-white">
                      <span className="max-w-[70%] truncate drop-shadow">
                        {item.packageTaken}
                      </span>
                      <span className="cb-tabular shrink-0 font-mono drop-shadow">
                        {item.videoDuration || "02:00"}
                      </span>
                    </div>

                    <div className="absolute inset-0 z-10 flex items-center justify-center">
                      <span className="cb-btn-primary flex h-12 w-12 items-center justify-center rounded-full shadow-xl transition-transform duration-300 group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </div>

                    <div
                      className={`relative z-10 flex w-full items-center justify-between text-xs ${
                        item.thumbnailUrl && !failedVideoThumbs[item.id]
                          ? "text-white"
                          : "text-[var(--cb-text)]"
                      }`}
                    >
                      <span className="line-clamp-1 font-bold">
                        Watch Student Story
                      </span>
                      <Video
                        className={`h-4 w-4 ${
                          item.thumbnailUrl && !failedVideoThumbs[item.id]
                            ? "text-white"
                            : "text-[var(--cb-primary)]"
                        }`}
                      />
                    </div>
                  </button>
                ) : (
                  <div className="flex items-center justify-between border-b border-[var(--cb-line)] pb-3 text-xs">
                    <span className="font-bold text-[var(--cb-primary)]">
                      {item.packageTaken}
                    </span>
                    <span className="font-medium text-[var(--cb-muted)]">
                      Verified Learner
                    </span>
                  </div>
                )}

                {/* Rating & Quote */}
                <div className="mt-5 flex items-center gap-1">
                  {Array.from({ length: item.rating || 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-[var(--cb-warn)] text-[var(--cb-warn)]"
                    />
                  ))}
                </div>

                <div className="relative mt-3 flex-1">
                  <Quote className="mb-1.5 h-5 w-5 text-[var(--cb-primary)] opacity-45" />
                  <p className="text-sm leading-relaxed text-[var(--cb-muted)]">
                    {item.quote}
                  </p>
                </div>

                {/* Student Meta */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--cb-line)] pt-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <SafeImage
                      src={item.avatarUrl}
                      alt={item.name}
                      width={40}
                      height={40}
                      loading="lazy"
                      className="h-10 w-10 shrink-0 rounded-xl border border-[var(--cb-line)] object-cover"
                      fallback={
                        <div className="cb-btn-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold">
                          {item.initials}
                        </div>
                      }
                    />
                    <div>
                      <p className="text-sm font-bold text-[var(--cb-text)]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--cb-muted)]">{item.city}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[var(--cb-up)]">
                    {item.outcome}
                  </span>
                </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>

          {/* Mobile Story Indicator Dots */}
          {testimonialList.length > 1 && (
            <div className="mt-4 flex justify-center gap-1 md:hidden">
              {testimonialList.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToStory(idx)}
                  aria-label={`Show story from ${item.name}`}
                  className="flex min-h-[44px] min-w-[24px] items-center justify-center p-1"
                >
                  <span
                    className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                      mobileStoryIdx === idx
                        ? "w-7 bg-[var(--cb-primary)]"
                        : "w-2 bg-[var(--cb-line)]"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Accessible Video Testimonial Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.videoTitle}
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cb-pane-float w-full max-w-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-[var(--cb-line)] px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
                  {activeVideo.packageTaken} • {activeVideo.name}
                </p>
                <h4 className="mt-0.5 text-base font-extrabold text-[var(--cb-text)]">
                  {activeVideo.videoTitle}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video modal"
                className="cb-btn cb-btn-ghost h-11 w-11 shrink-0 p-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <VideoPlayer
                lesson={{
                  title: activeVideo.videoTitle || activeVideo.name,
                  videoSourceType: "url",
                  videoUrl: activeVideo.videoUrl,
                }}
                poster={activeVideo.thumbnailUrl}
                autoPlay
              />

              <p className="mt-4 text-sm leading-relaxed text-[var(--cb-muted)]">
                &ldquo;{activeVideo.quote}&rdquo;
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
