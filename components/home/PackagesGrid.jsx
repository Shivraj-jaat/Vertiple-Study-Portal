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
      className="relative overflow-x-clip bg-transparent py-16 sm:py-24"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="cb-badge-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5 text-[var(--cb-warn)]" />
            Curated Knowledge Bundles
          </span>
          <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-[var(--cb-text)]">
            Choose Your{" "}
            <span className="cb-text-gradient">
              Skill &amp; Income Track
            </span>
          </h2>
          <p className="mt-3 text-base text-[var(--cb-muted)]">
            {activeCategory.shortDesc}
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="mt-10 flex justify-center">
          <div
            role="tablist"
            aria-label="Package Categories"
            className="cb-pane-soft inline-flex max-w-full flex-wrap justify-center gap-2 !rounded-full p-1.5"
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
                  className={`cb-btn min-h-[44px] gap-2 px-4 py-2.5 text-xs sm:px-5 sm:text-sm ${
                    isActive
                      ? "cb-btn-ink"
                      : "text-[var(--cb-muted)] hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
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
        <div className="mt-8 flex items-center justify-between text-xs font-semibold text-[var(--cb-primary)] md:hidden">
          <span className="inline-flex items-center gap-1.5">
            <span>Swipe to compare {activeCategory.packages.length} bundles</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="cb-tabular font-mono text-[11px] text-[var(--cb-muted)]">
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
                  className={`relative box-border flex h-full min-w-0 max-w-full flex-col rounded-[24px] p-[1.5px] transition-[transform,box-shadow,background-color] duration-300 hover:-translate-y-1.5 ${
                    pkg.popular
                      ? "bg-gradient-to-b from-[var(--cb-primary)] via-[var(--cb-accent-2)] to-[var(--cb-primary)] shadow-[0_22px_55px_-16px_color-mix(in_srgb,var(--cb-primary)_35%,transparent)]"
                      : "bg-[var(--cb-line)] hover:bg-gradient-to-b hover:from-[var(--cb-primary)] hover:to-[var(--cb-accent-2)]"
                  }`}
                >
                  {pkg.popular && (
                    <div className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2">
                      <span className="cb-btn-primary inline-flex items-center gap-1 rounded-full px-3.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider md:gap-1.5 md:px-4 md:py-1 md:text-xs">
                        <Sparkles className="h-3 w-3 md:h-3.5 md:w-3.5" />
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div
                    className={`${
                      pkg.popular ? "cb-pane-strong" : "cb-pane"
                    } flex h-full min-w-0 flex-col !rounded-[22.5px] !border-0 p-4 sm:p-5 md:p-8`}
                  >
                    <div className="flex min-w-0 items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <span className="cb-badge-primary inline-block max-w-full truncate rounded-lg px-2 py-0.5 text-[11px] font-bold md:px-2.5 md:py-1 md:text-xs">
                          {pkg.badge}
                        </span>
                        <h3 className="mt-2 text-xl font-extrabold leading-tight text-[var(--cb-text)] md:mt-3 md:text-2xl">
                          {pkg.name}
                        </h3>
                      </div>
                      {pkg.discount && (
                        <span className="cb-badge-up shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold md:px-2.5 md:py-1 md:text-xs">
                          {pkg.discount}
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-[var(--cb-muted)] md:mt-2.5 md:line-clamp-none md:text-sm md:leading-relaxed">
                      {pkg.tagline}
                    </p>

                    {/* Price Block */}
                    <div className="mt-3.5 flex flex-wrap items-baseline gap-2 border-y border-[var(--cb-line)] py-3 md:mt-6 md:gap-3 md:py-5">
                      <span className="cb-tabular text-3xl font-extrabold tracking-tight text-[var(--cb-text)] md:text-4xl">
                        {pkg.price}
                      </span>
                      <span className="cb-tabular text-sm font-medium text-[var(--cb-muted)] line-through opacity-75 md:text-base">
                        {pkg.originalPrice}
                      </span>
                      <span className="ml-auto text-[11px] font-semibold text-[var(--cb-muted)] md:text-xs">
                        One-time
                      </span>
                    </div>

                    {/* Meta Badges */}
                    <div className="mt-3 flex flex-wrap gap-1.5 md:mt-4 md:gap-2">
                      <span className="cb-well inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-[var(--cb-text)] md:px-3 md:py-1.5 md:text-xs">
                        <BookOpen className="h-3 w-3 text-[var(--cb-primary)] md:h-3.5 md:w-3.5" />
                        {pkg.coursesCount}
                      </span>
                      <span className="cb-well inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-semibold text-[var(--cb-text)] md:px-3 md:py-1.5 md:text-xs">
                        <Clock className="h-3 w-3 text-[var(--cb-warn)] md:h-3.5 md:w-3.5" />
                        {pkg.access}
                      </span>
                    </div>

                    {unlockedCourses.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewPkg({ pkg, courses: unlockedCourses })
                        }
                        className="mt-2 inline-flex min-h-[36px] w-fit items-center gap-1.5 text-xs font-bold text-[var(--cb-primary)] hover:underline md:mt-3 md:min-h-[44px]"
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
                            className={`items-start gap-2 text-xs leading-snug text-[var(--cb-text)] md:gap-2.5 md:text-sm md:leading-normal ${
                              hideOnMobile ? "hidden md:flex" : "flex"
                            }`}
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cb-primary)] md:h-4 md:w-4" />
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
                        className="mt-1.5 inline-flex w-fit items-center py-1 text-xs font-bold text-[var(--cb-primary)] hover:underline md:hidden"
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
                        className="cb-btn cb-badge-up group mt-4 min-h-[44px] w-full gap-2 px-4 py-3 text-sm font-bold md:mt-8 md:min-h-[48px] md:px-5 md:py-3.5"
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
                        className={`cb-btn group mt-4 min-h-[44px] w-full gap-2 px-4 py-3 text-sm font-bold md:mt-8 md:min-h-[48px] md:px-5 md:py-3.5 ${
                          pkg.popular
                            ? "cb-btn-primary btn-shimmer"
                            : "cb-btn-ink"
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
                      ? "w-7 bg-[var(--cb-primary)]"
                      : "w-2 bg-[var(--cb-line)]"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cb-pane-float max-h-[85vh] w-full max-w-2xl overflow-y-auto p-6"
          >
            <div className="flex items-start justify-between border-b border-[var(--cb-line)] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--cb-primary)]">
                  Curriculum Preview
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-[var(--cb-text)]">
                  Courses Included in {previewPkg.pkg.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPkg(null)}
                aria-label="Close preview"
                className="cb-btn cb-btn-ghost h-11 w-11 shrink-0 p-0"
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
                    className="cb-well p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-base font-bold text-[var(--cb-text)]">
                        {course.title}
                      </h4>
                      <span className="cb-badge-primary rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                        {course.language} • {course.level}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--cb-muted)]">
                      {course.description}
                    </p>
                    <div className="cb-tabular mt-3 flex flex-wrap items-center gap-4 text-[11px] font-medium text-[var(--cb-muted)]">
                      <span>Instructor: {course.instructor}</span>
                      <span className="inline-flex items-center gap-1">
                        <Video className="h-3.5 w-3.5 text-[var(--cb-warn)]" />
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
