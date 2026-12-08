"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  Layers,
  Sparkles,
  TrendingUp,
  Video,
  X,
} from "lucide-react";
import RevealOnScroll from "@/components/shared/RevealOnScroll";
import {
  initialCourses as defaultCourses,
  packageCategories as defaultPackageCategories,
} from "@/data/siteData";
import { useMobileSlider } from "@/lib/useMobileSlider";

export default function PackagesGrid({
  packageCategories = defaultPackageCategories,
  courses = defaultCourses,
  purchasedPackages = [],
  selectedCategory,
  onSelectCategory,
  onBuyPackage,
}) {
  const [internalCategory, setInternalCategory] = useState(
    packageCategories[0]?.id || "digital-income"
  );
  const [previewPkg, setPreviewPkg] = useState(null);
  const [expandedFeatures, setExpandedFeatures] = useState({});

  const activeCategoryId = selectedCategory || internalCategory;
  const setActiveCategory = (id) => {
    setInternalCategory(id);
    if (onSelectCategory) {
      onSelectCategory(id);
    }
  };

  const activeCategory =
    packageCategories.find((cat) => cat.id === activeCategoryId) ||
    packageCategories[0];

  const {
    trackRef: packagesTrackRef,
    activeIndex: mobilePkgIdx,
    handleScroll: handlePackagesScroll,
    scrollToIndex: scrollToPackage,
  } = useMobileSlider(activeCategory.packages.length);

  const handleCategorySwitch = (id) => {
    setActiveCategory(id);
    if (packagesTrackRef.current) {
      packagesTrackRef.current.scrollTo({ left: 0, behavior: "auto" });
    }
  };

  return (
    <section
      id="packages"
      className="relative overflow-x-clip bg-[#FAFAFF] py-16 sm:py-24"
    >
      <div className="pointer-events-none absolute left-1/2 top-16 h-80 w-[min(640px,100vw)] -translate-x-1/2 rounded-full bg-indigo-300/25 blur-[130px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-[min(520px,100vw)] -translate-x-1/2 -translate-y-1/3 rounded-full bg-purple-300/20 blur-[140px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-purple-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-purple-700">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Curated Knowledge Bundles
          </span>
          <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-slate-900">
            Choose Your{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-500 bg-clip-text text-transparent">
              Skill &amp; Income Track
            </span>
          </h2>
          <p className="mt-3 text-base text-slate-600">
            {activeCategory.shortDesc}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label="Package Categories"
            className="inline-flex max-w-full flex-wrap justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm"
          >
            {packageCategories.map((category, idx) => {
              const isActive = category.id === activeCategory.id;
              return (
                <button
                  key={category.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => handleCategorySwitch(category.id)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-[background-color,color,box-shadow] sm:px-5 sm:text-sm ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-600/20"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {idx === 0 ? (
                    <Layers className="h-4 w-4" />
                  ) : (
                    <TrendingUp className="h-4 w-4" />
                  )}
                  <span>{category.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing Cards (Mobile Horizontal Slider / Desktop Grid) */}
        <div className="mt-8 flex items-center justify-between text-xs font-semibold text-indigo-600 md:hidden">
          <span className="inline-flex items-center gap-1.5">
            <span>Swipe to compare {activeCategory.packages.length} bundles</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {mobilePkgIdx + 1} / {activeCategory.packages.length}
          </span>
        </div>

        <div
          ref={packagesTrackRef}
          onScroll={handlePackagesScroll}
          className="mobile-snap-track no-scrollbar -mx-4 mt-1 flex snap-x snap-mandatory items-stretch gap-3.5 overflow-x-auto scroll-px-4 px-4 pb-3 pt-5 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:mt-12 md:grid md:grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] md:gap-7 md:overflow-visible md:px-0 md:py-0"
        >
          {activeCategory.packages.map((pkg, idx) => {
            const isEnrolled = (purchasedPackages || []).includes(pkg.id);
            const unlockedCourses = (courses || []).filter(
              (c) =>
                c.published && (c.assignedPackages || []).includes(pkg.id)
            );
            const featuresList = pkg.features || [];
            const isExpanded = Boolean(expandedFeatures[pkg.id]);
            const mobileVisibleCount = 4;
            const hiddenMobileCount = Math.max(
              0,
              featuresList.length - mobileVisibleCount
            );
            return (
              <RevealOnScroll
                key={pkg.id}
                delayMs={idx * 90}
                disableOnMobile
                className="box-border h-auto w-[84vw] max-w-[330px] shrink-0 snap-start md:h-full md:w-auto md:max-w-none md:shrink"
              >
                <div
                  className={`relative box-border flex h-full min-w-0 max-w-full flex-col rounded-3xl p-[1.5px] transition-[transform,box-shadow,background-color] duration-300 hover:-translate-y-1.5 ${
                    pkg.popular
                      ? "bg-gradient-to-b from-indigo-500 via-purple-500 to-amber-400 shadow-[0_18px_42px_rgba(79,70,229,0.18)] md:shadow-[0_22px_55px_rgba(79,70,229,0.20)] hover:shadow-[0_28px_65px_rgba(124,58,237,0.26)]"
                      : "bg-slate-200/90 shadow-[0_6px_24px_rgba(15,23,42,0.05)] hover:bg-gradient-to-b hover:from-indigo-400 hover:to-purple-500 hover:shadow-[0_20px_48px_rgba(99,102,241,0.16)]"
                  }`}
                >
                  {pkg.popular && (
                    <div className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-3.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-lg shadow-amber-500/30 md:gap-1.5 md:px-4 md:py-1 md:text-xs">
                        <Sparkles className="h-3 w-3 md:h-3.5 md:w-3.5" />
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div
                    className={`flex h-full min-w-0 flex-col rounded-[22.5px] p-4 sm:p-5 md:p-8 ${
                      pkg.popular
                        ? "bg-gradient-to-b from-indigo-50/75 via-white to-white"
                        : "bg-white"
                    }`}
                  >
                  <div className="flex min-w-0 items-start justify-between gap-2.5">
                    <div className="min-w-0">
                      <span className="inline-block max-w-full truncate rounded-lg bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200/80 md:px-2.5 md:py-1 md:text-xs">
                        {pkg.badge}
                      </span>
                      <h3 className="mt-2 text-xl font-extrabold leading-tight text-slate-900 md:mt-3 md:text-2xl">
                        {pkg.name}
                      </h3>
                    </div>
                    {pkg.discount && (
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200 md:px-2.5 md:py-1 md:text-xs">
                        {pkg.discount}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-slate-600 md:mt-2.5 md:line-clamp-none md:text-sm md:leading-relaxed">
                    {pkg.tagline}
                  </p>

                  {/* Price Block */}
                  <div className="mt-3.5 flex flex-wrap items-baseline gap-2 border-y border-slate-200/80 py-3 md:mt-6 md:gap-3 md:py-5">
                    <span className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
                      {pkg.price}
                    </span>
                    <span className="text-sm font-medium text-slate-400 line-through md:text-base">
                      {pkg.originalPrice}
                    </span>
                    <span className="ml-auto text-[11px] font-semibold text-slate-500 md:text-xs">
                      One-time
                    </span>
                  </div>

                  {/* Meta Badges */}
                  <div className="mt-3 flex flex-wrap gap-1.5 md:mt-4 md:gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 md:px-3 md:py-1.5 md:text-xs">
                      <BookOpen className="h-3 w-3 text-indigo-600 md:h-3.5 md:w-3.5" />
                      {pkg.coursesCount}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 md:px-3 md:py-1.5 md:text-xs">
                      <Clock className="h-3 w-3 text-amber-500 md:h-3.5 md:w-3.5" />
                      {pkg.access}
                    </span>
                  </div>

                  {unlockedCourses.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewPkg({ pkg, courses: unlockedCourses })
                      }
                      className="mt-2 inline-flex min-h-[36px] w-fit items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 md:mt-3 md:min-h-[44px]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>
                        Preview {unlockedCourses.length} included CMS course
                        {unlockedCourses.length === 1 ? "" : "s"} →
                      </span>
                    </button>
                  )}

                  {/* Feature Bullets */}
                  <ul className="mt-3 flex-1 space-y-2 md:mt-6 md:space-y-3">
                    {featuresList.map((feature, fIdx) => {
                      const hideOnMobile =
                        !isExpanded && fIdx >= mobileVisibleCount;
                      return (
                        <li
                          key={feature}
                          className={`items-start gap-2 text-xs leading-snug text-slate-700 md:gap-2.5 md:text-sm md:leading-normal ${
                            hideOnMobile ? "hidden md:flex" : "flex"
                          }`}
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 md:h-4 md:w-4" />
                          <span>{feature}</span>
                        </li>
                      );
                    })}
                  </ul>

                  {hiddenMobileCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedFeatures((prev) => ({
                          ...prev,
                          [pkg.id]: !prev[pkg.id],
                        }))
                      }
                      className="mt-1.5 inline-flex w-fit items-center py-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 md:hidden"
                    >
                      {isExpanded
                        ? "Show fewer features"
                        : `+ ${hiddenMobileCount} more feature${hiddenMobileCount === 1 ? "" : "s"}`}
                    </button>
                  )}

                  {/* Buy Now / Enrolled CTA */}
                  {isEnrolled ? (
                    <Link
                      href="/dashboard/courses"
                      className="group mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 transition-colors hover:bg-emerald-100 md:mt-8 md:min-h-[48px] md:px-5 md:py-3.5"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Enrolled • Open My Courses</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        onBuyPackage?.({
                          ...pkg,
                          categoryLabel: activeCategory.label,
                        })
                      }
                      className={`group mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-[transform,box-shadow,filter,background-color,border-color] duration-200 hover:scale-[1.02] active:scale-[0.98] md:mt-8 md:min-h-[48px] md:px-5 md:py-3.5 ${
                        pkg.popular
                          ? "btn-shimmer bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30 hover:shadow-xl hover:shadow-purple-600/35 hover:brightness-110"
                          : "border border-slate-200 bg-slate-900 text-white hover:border-indigo-600 hover:bg-gradient-to-r hover:from-indigo-600 hover:to-purple-600 hover:shadow-md hover:shadow-indigo-500/20"
                      }`}
                    >
                      <span>{pkg.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  )}
                </div>
              </div>
              </RevealOnScroll>
            );
          })}
        </div>

        {/* Mobile Package Indicator Dots */}
        {activeCategory.packages.length > 1 && (
          <div className="mt-3 flex justify-center gap-1 md:hidden">
            {activeCategory.packages.map((pkg, idx) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => scrollToPackage(idx)}
                aria-label={`View ${pkg.name}`}
                className="flex min-h-[44px] min-w-[24px] items-center justify-center p-1"
              >
                <span
                  className={`block h-2 rounded-full transition-[width,background-color] duration-200 ${
                    mobilePkgIdx === idx
                      ? "w-7 bg-indigo-600"
                      : "w-2 bg-slate-300"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Included Courses Preview Modal */}
      {previewPkg && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewPkg(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Curriculum Preview
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                  Courses Included in {previewPkg.pkg.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPkg(null)}
                aria-label="Close preview"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {previewPkg.courses.map((course) => {
                const lessonCount = (course.modules || []).reduce(
                  (acc, m) => acc + (m.lessons || []).length,
                  0
                );
                return (
                  <div
                    key={course.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-base font-bold text-slate-900">
                        {course.title}
                      </h4>
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                        {course.language} • {course.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      {course.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-500">
                      <span>Instructor: {course.instructor}</span>
                      <span className="inline-flex items-center gap-1">
                        <Video className="h-3.5 w-3.5 text-amber-500" />
                        {(course.modules || []).length} modules • {lessonCount}{" "}
                        lessons
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
