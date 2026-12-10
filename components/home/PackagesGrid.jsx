"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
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
  highlightedPkgId,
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

  useEffect(() => {
    if (!previewPkg) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e) => {
      if (e.key === "Escape") setPreviewPkg(null);
    };
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleEsc);
    };
  }, [previewPkg]);

  const handleCategorySwitch = (id) => {
    setActiveCategory(id);
    if (packagesTrackRef.current) {
      packagesTrackRef.current.scrollTo({ left: 0, behavior: "auto" });
    }
  };

  const handleTabKeyDown = (e, idx) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const nextIdx =
      (idx + dir + packageCategories.length) % packageCategories.length;
    handleCategorySwitch(packageCategories[nextIdx].id);
  };

  return (
    <section
      id="packages"
      className="relative overflow-x-clip bg-transparent py-14 sm:py-20"
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--cb-primary)]">
            Curated Knowledge Bundles
          </p>
          <h2 className="mt-2.5 text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold tracking-tight text-[var(--cb-text)]">
            Choose Your{" "}
            <span className="cb-text-gradient">
              Skill &amp; Income Track
            </span>
          </h2>
          <p className="mt-2.5 text-sm text-[var(--cb-muted)] sm:text-base">
            {activeCategory.shortDesc}
          </p>
        </div>

        {/* Minimal Tab Switcher */}
        <div className="mt-8 flex justify-center">
          <div
            role="tablist"
            aria-label="Package Categories"
            className="inline-flex max-w-full flex-wrap justify-center gap-2 border-b border-[var(--cb-line)] pb-1"
          >
            {packageCategories.map((category, idx) => {
              const isActive = category.id === activeCategory.id;
              return (
                <button
                  key={category.id}
                  id={`tab-${category.id}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="packages-panel"
                  type="button"
                  onClick={() => handleCategorySwitch(category.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`min-h-[44px] border-b-2 px-4 py-2 text-xs font-bold transition-colors sm:px-5 sm:text-sm ${
                    isActive
                      ? "border-[var(--cb-primary)] text-[var(--cb-text)]"
                      : "border-transparent text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing Cards (Mobile Horizontal Slider / Desktop Grid) */}
        <div className="mt-6 flex items-center justify-between text-xs font-semibold text-[var(--cb-primary)] md:hidden">
          <span className="inline-flex items-center gap-1.5">
            <span>Swipe to compare {activeCategory.packages.length} bundles</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
          <span className="cb-tabular font-mono text-[11px] text-[var(--cb-muted)]">
            {mobilePkgIdx + 1} / {activeCategory.packages.length}
          </span>
        </div>

        <div
          id="packages-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeCategory.id}`}
          ref={packagesTrackRef}
          onScroll={handlePackagesScroll}
          className="mobile-snap-track no-scrollbar -mx-4 mt-1 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-px-4 px-4 pb-3 pt-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:mt-10 md:grid md:grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] md:gap-6 md:overflow-visible md:px-0 md:py-0"
        >
          {activeCategory.packages.map((pkg, idx) => {
            const isEnrolled = (purchasedPackages || []).includes(pkg.id);
            const isHighlighted = highlightedPkgId === pkg.id;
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
                delayMs={idx * 75}
                disableOnMobile
                className="box-border h-auto w-[84vw] max-w-[330px] shrink-0 snap-start md:h-full md:w-auto md:max-w-none md:shrink"
              >
                <div
                  id={`pkg-${pkg.id}`}
                  className={`${
                    pkg.popular ? "cb-pane-strong" : "cb-pane"
                  } box-border flex h-full min-w-0 max-w-full flex-col p-5 transition-[border-color,box-shadow] duration-200 sm:p-6 md:p-7 ${
                    pkg.popular
                      ? "border-[color-mix(in_srgb,var(--cb-primary)_45%,var(--cb-line))]"
                      : ""
                  } ${
                    isHighlighted
                      ? "ring-2 ring-[var(--cb-primary)] ring-offset-2"
                      : ""
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider">
                      <span className="truncate text-[var(--cb-primary)]">
                        {pkg.popular ? `Popular • ${pkg.badge}` : pkg.badge}
                      </span>
                      {pkg.discount && (
                        <span className="cb-tabular shrink-0 text-[var(--cb-up)]">
                          {pkg.discount}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold leading-tight text-[var(--cb-text)] md:text-2xl">
                      {pkg.name}
                    </h3>
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-[var(--cb-muted)] md:mt-2 md:line-clamp-none md:text-sm md:leading-relaxed">
                    {pkg.tagline}
                  </p>

                  {/* Price Block */}
                  <div className="mt-4 flex flex-wrap items-baseline gap-2.5 border-y border-[var(--cb-line)] py-3.5 md:mt-5 md:py-4">
                    <span className="cb-tabular text-3xl font-extrabold tracking-tight text-[var(--cb-text)] md:text-4xl">
                      {pkg.price}
                    </span>
                    <span className="cb-tabular text-sm font-medium text-[var(--cb-muted)] line-through opacity-75">
                      {pkg.originalPrice}
                    </span>
                    <span className="ml-auto text-[11px] font-medium text-[var(--cb-muted)]">
                      Incl. 18% GST
                    </span>
                  </div>

                  {/* Clean Inline Metadata */}
                  <p className="mt-3 text-xs font-medium text-[var(--cb-muted)]">
                    {pkg.coursesCount} • {pkg.access}
                  </p>

                  {unlockedCourses.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewPkg({ pkg, courses: unlockedCourses })
                      }
                      className="mt-1.5 inline-flex min-h-[36px] w-fit items-center gap-1.5 text-xs font-bold text-[var(--cb-primary)] hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>
                        View {unlockedCourses.length} included course
                        {unlockedCourses.length === 1 ? "" : "s"} →
                      </span>
                    </button>
                  )}

                  {/* Feature Bullets */}
                  <ul className="mt-3 flex-1 space-y-2 md:mt-5 md:space-y-2.5">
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
                      className="cb-btn cb-btn-ghost group mt-5 min-h-[44px] w-full gap-2 px-4 py-3 text-sm font-bold text-[var(--cb-up)] md:mt-7 md:min-h-[48px]"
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
                      className={`cb-btn group mt-5 min-h-[44px] w-full gap-2 px-4 py-3 text-sm font-bold md:mt-7 md:min-h-[48px] ${
                        pkg.popular
                          ? "cb-btn-primary"
                          : "cb-btn-ink"
                      }`}
                    >
                      <span>{pkg.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </button>
                  )}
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
          aria-label={`Courses included in ${previewPkg.pkg.name}`}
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

            <div className="mt-2 divide-y divide-[var(--cb-line)]">
              {previewPkg.courses.map((course) => {
                const lessonCount = (course.modules || []).reduce(
                  (acc, m) => acc + (m.lessons || []).length,
                  0
                );
                return (
                  <div key={course.id} className="py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-base font-bold text-[var(--cb-text)]">
                        {course.title}
                      </h4>
                      <span className="text-xs font-semibold text-[var(--cb-primary)]">
                        {course.language} • {course.level}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--cb-muted)]">
                      {course.description}
                    </p>
                    <p className="cb-tabular mt-2 text-[11px] font-medium text-[var(--cb-muted)]">
                      Instructor: {course.instructor} •{" "}
                      {(course.modules || []).length} modules • {lessonCount}{" "}
                      lessons
                    </p>
                  </div>
                );
              })}
            </div>

            {!(purchasedPackages || []).includes(previewPkg.pkg.id) && (
              <div className="mt-4 border-t border-[var(--cb-line)] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    const chosen = previewPkg.pkg;
                    setPreviewPkg(null);
                    onBuyPackage?.({
                      ...chosen,
                      categoryLabel: activeCategory.label,
                    });
                  }}
                  className="cb-btn cb-btn-primary w-full gap-2 py-3 text-sm font-bold"
                >
                  <span>
                    Enroll in {previewPkg.pkg.name} — {previewPkg.pkg.price}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
