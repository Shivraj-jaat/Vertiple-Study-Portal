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
    <div className="skeleton-shimmer aspect-video w-full rounded-2xl border border-slate-200" />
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
    }
    return () => document.removeEventListener("keydown", handleEsc);
  }, [activeVideo]);

  return (
    <section
      id="testimonials"
      className="relative overflow-x-clip border-t border-indigo-100/80 bg-white py-16 sm:py-24"
    >
      <div className="pointer-events-none absolute left-1/2 bottom-24 h-80 w-[min(640px,100vw)] -translate-x-1/2 rounded-full bg-purple-200/25 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Mentors Carousel Header */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700">
              <GraduationCap className="h-3.5 w-3.5" />
              Learn From Practitioners
            </span>
            <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-slate-900">
              Meet Your{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 bg-clip-text text-transparent">
                Industry Mentors
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrevMentor}
              aria-label="Previous mentors"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNextMentor}
              aria-label="Next mentors"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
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
              <div className="flex h-full flex-col rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.04)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-[0_20px_45px_rgba(99,102,241,0.14)]">
              <div className="flex items-center gap-4">
                <SafeImage
                  src={mentor.avatarUrl}
                  alt={mentor.name}
                  width={64}
                  height={64}
                  loading="lazy"
                  className="h-16 w-16 shrink-0 rounded-2xl object-cover shadow-md ring-1 ring-slate-200"
                  fallback={
                    <div
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${
                        mentor.gradient || "from-indigo-500 to-purple-600"
                      } text-lg font-extrabold text-white shadow-md`}
                    >
                      {mentor.initials}
                    </div>
                  }
                />
                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {mentor.name}
                  </h3>
                  <p className="text-xs font-bold text-indigo-600">
                    {mentor.role}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {mentor.experience}
                  </p>
                </div>
              </div>

              <p className="mt-5 flex-1 text-sm leading-relaxed text-slate-600">
                {mentor.bio}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-xs">
                <span className="rounded-lg bg-slate-50 px-2.5 py-1 font-semibold text-slate-700 ring-1 ring-slate-200">
                  {mentor.specialty}
                </span>
                <span className="font-bold text-amber-600">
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
                      ? "w-7 bg-indigo-600"
                      : "w-2 bg-slate-300"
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
                    ? "w-7 bg-indigo-600"
                    : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Student Video Testimonials */}
        <div className="mt-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-700">
              <Sparkles className="h-3.5 w-3.5" />
              Verified Learner Stories
            </span>
            <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900">
              Real Outcomes From{" "}
              <span className="bg-gradient-to-r from-indigo-600 to-amber-500 bg-clip-text text-transparent">
                vertiple.co Students
              </span>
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
                <div className="flex h-full flex-col rounded-3xl border border-slate-200/90 bg-white p-6 shadow-[0_6px_24px_rgba(15,23,42,0.04)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-purple-300 hover:shadow-[0_20px_45px_rgba(124,58,237,0.14)]">
                {/* Video Thumbnail Trigger */}
                <button
                  type="button"
                  onClick={() => setActiveVideo(item)}
                  className="group relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50 via-purple-50 to-amber-50 p-4 text-left"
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
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/20 to-slate-900/35" />
                  )}
                  <div className="relative z-10 flex w-full items-center justify-between gap-2">
                    <span className="max-w-[70%] truncate rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs ring-1 ring-indigo-200">
                      {item.packageTaken}
                    </span>
                    <span className="shrink-0 rounded-md bg-slate-900/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                      {item.videoDuration || "02:00"}
                    </span>
                  </div>

                  <div className="absolute inset-0 z-10 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl shadow-indigo-600/35 transition-transform duration-300 group-hover:scale-110">
                      <Play className="ml-0.5 h-6 w-6 fill-white" />
                    </span>
                  </div>

                  <div
                    className={`relative z-10 flex w-full items-center justify-between text-xs ${
                      item.thumbnailUrl && !failedVideoThumbs[item.id]
                        ? "text-white"
                        : "text-slate-700"
                    }`}
                  >
                    <span className="line-clamp-1 font-bold">
                      Watch Student Story
                    </span>
                    <Video
                      className={`h-4 w-4 ${
                        item.thumbnailUrl && !failedVideoThumbs[item.id]
                          ? "text-white"
                          : "text-indigo-600"
                      }`}
                    />
                  </div>
                </button>

                {/* Rating & Quote */}
                <div className="mt-5 flex items-center gap-1">
                  {Array.from({ length: item.rating || 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="h-4 w-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>

                <div className="relative mt-3 flex-1">
                  <Quote className="mb-1.5 h-5 w-5 text-indigo-300" />
                  <p className="text-sm leading-relaxed text-slate-600">
                    {item.quote}
                  </p>
                </div>

                {/* Student Meta */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <SafeImage
                      src={item.avatarUrl}
                      alt={item.name}
                      width={40}
                      height={40}
                      loading="lazy"
                      className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-slate-200"
                      fallback={
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-xs font-bold text-white">
                          {item.initials}
                        </div>
                      }
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500">{item.city}</p>
                    </div>
                  </div>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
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
                        ? "w-7 bg-indigo-600"
                        : "w-2 bg-slate-300"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  {activeVideo.packageTaken} • {activeVideo.name}
                </p>
                <h4 className="mt-0.5 text-base font-extrabold text-slate-900">
                  {activeVideo.videoTitle}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video modal"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {activeVideo.videoUrl ? (
                <VideoPlayer
                  lesson={{
                    title: activeVideo.videoTitle || activeVideo.name,
                    videoSourceType: "url",
                    videoUrl: activeVideo.videoUrl,
                  }}
                  poster={activeVideo.thumbnailUrl}
                  autoPlay
                />
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center rounded-2xl border border-dashed border-indigo-200 bg-slate-50 p-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200">
                    <Video className="h-6 w-6" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-slate-900">
                    Video Testimonial Ready
                  </p>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
                    Add a YouTube or <code className="text-indigo-600">.mp4</code>{" "}
                    video URL in{" "}
                    <strong className="text-slate-900">
                      Admin → Mentors &amp; Testimonials
                    </strong>{" "}
                    to stream this story directly here.
                  </p>
                </div>
              )}

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                &ldquo;{activeVideo.quote}&rdquo;
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
