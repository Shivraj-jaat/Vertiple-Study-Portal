"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Database,
  Eye,
  Film,
  Layers,
  Package,
  Plus,
  Settings,
  Sparkles,
  Video,
} from "lucide-react";
import { flattenAllPackages, getCourseMetrics } from "@/lib/cmsHelpers";
import { useCmsStore } from "@/lib/useCmsStore";

export default function AdminDashboardPage() {
  const { data, loading, saving, error, seedStarterData } = useCmsStore();
  const [seedMessage, setSeedMessage] = useState("");
  const allPackages = flattenAllPackages(data.packageCategories);
  const metrics = getCourseMetrics(data.courses);

  const needsSeed = !data.firestoreHasPackages || !data.firestoreHasCourses;

  const handleSeed = async () => {
    setSeedMessage("");
    const res = await seedStarterData();
    if (res.ok) {
      setSeedMessage(
        "Seeded starter packages and 4 courses to Cloud Firestore!"
      );
    }
  };

  const kpis = [
    {
      label: "Total Packages",
      value: allPackages.length,
      sub: `${data.packageCategories.length} bundle categories`,
      icon: Package,
      accent: "bg-[var(--cb-well)] text-[var(--cb-primary)]",
    },
    {
      label: "Total Courses",
      value: metrics.totalCourses,
      sub: `${metrics.publishedCourses} published • ${metrics.draftCourses} draft`,
      icon: BookOpen,
      accent: "bg-[var(--cb-well)] text-[var(--cb-accent-2)]",
    },
    {
      label: "Total Video Lessons",
      value: metrics.totalLessons,
      sub: `Across ${metrics.totalModules} structured modules`,
      icon: Video,
      accent: "bg-[var(--cb-warn-soft)] text-[var(--cb-warn)]",
    },
    {
      label: "Free Preview Lessons",
      value: metrics.freePreviews,
      sub: "Accessible before upgrade",
      icon: Eye,
      accent: "bg-[var(--cb-up-soft)] text-[var(--cb-up)]",
    },
  ];

  return (
    <div className="space-y-8">
      {!loading && needsSeed && (
        <div className="cb-pane flex flex-col justify-between gap-4 border-[var(--cb-warn)]/35 bg-[var(--cb-warn-soft)] p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--cb-float)] text-[var(--cb-warn)] ring-1 ring-[var(--cb-line)]">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-[var(--cb-text)] sm:text-base">
                Firestore Collections Are Empty
              </h2>
              <p className="mt-0.5 text-xs text-[var(--cb-muted)]">
                Populate your Firestore <code>packages</code> (6 tiers) and{" "}
                <code>courses</code> (4 starter courses) collections in one
                click.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleSeed}
            className="cb-btn cb-btn-primary shrink-0 px-5 py-2.5 text-xs font-extrabold disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            <span>
              {saving ? "Seeding..." : "Seed Starter Data to Firestore"}
            </span>
          </button>
        </div>
      )}

      {seedMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-up-soft)] px-4 py-3 text-sm font-medium text-[var(--cb-up)]">
          <CheckCircle2 className="h-4 w-4" />
          <span>{seedMessage}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-3 text-sm font-medium text-[var(--cb-down)]">
          {error}
        </div>
      )}

      {/* Welcome Banner */}
      <div className="cb-pane-strong relative overflow-hidden p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[var(--cb-primary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--cb-warn)]" />
              vertiple.co EdTech CMS
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-[var(--cb-text)] sm:text-3xl">
              Owner Admin Dashboard
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[var(--cb-muted)]">
              Create and price course packages, manage multi-module video
              curriculums, and sync everything live via Cloud Firestore.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/packages"
              className="cb-btn cb-btn-ghost px-4 py-2.5 text-sm font-semibold"
            >
              <Package className="h-4 w-4 text-[var(--cb-primary)]" />
              <span>Manage Packages</span>
            </Link>
            <Link
              href="/admin/courses"
              className="cb-btn cb-btn-primary px-5 py-2.5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Add / Edit Courses</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="cb-pane p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--cb-muted)]">
                  {kpi.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-[var(--cb-line)] ${kpi.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="cb-tabular mt-3 text-3xl font-extrabold text-[var(--cb-text)]">
                {loading ? "—" : kpi.value}
              </p>
              <p className="mt-1 text-xs font-medium text-[var(--cb-muted)]">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-extrabold text-[var(--cb-text)]">
          Quick Actions
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/admin/packages"
            className="cb-pane group flex items-center justify-between p-5 transition-all hover:border-[var(--cb-primary)]/45"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--cb-well)] text-[var(--cb-primary)] ring-1 ring-[var(--cb-line)]">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--cb-text)]">
                  Edit Packages &amp; Pricing
                </p>
                <p className="text-xs text-[var(--cb-muted)]">
                  Update ₹ tiers, Most Popular &amp; features
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--cb-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--cb-primary)]" />
          </Link>

          <Link
            href="/admin/courses"
            className="cb-pane group flex items-center justify-between p-5 transition-all hover:border-[var(--cb-primary)]/45"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--cb-well)] text-[var(--cb-accent-2)] ring-1 ring-[var(--cb-line)]">
                <Film className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--cb-text)]">
                  Upload Course Videos
                </p>
                <p className="text-xs text-[var(--cb-muted)]">
                  Organize modules &amp; Cloudinary lessons
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--cb-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--cb-accent-2)]" />
          </Link>

          <Link
            href="/admin/career-paths"
            className="cb-pane group flex items-center justify-between p-5 transition-all hover:border-[var(--cb-up)]/45"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--cb-up-soft)] text-[var(--cb-up)] ring-1 ring-[var(--cb-line)]">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--cb-text)]">
                  Career Path Covers
                </p>
                <p className="text-xs text-[var(--cb-muted)]">
                  Upload 16:9 images for career cards
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--cb-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--cb-up)]" />
          </Link>

          <Link
            href="/admin/settings"
            className="cb-pane group flex items-center justify-between p-5 transition-all hover:border-[var(--cb-warn)]/45"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--cb-warn-soft)] text-[var(--cb-warn)] ring-1 ring-[var(--cb-line)]">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[var(--cb-text)]">
                  Cloudinary &amp; Export
                </p>
                <p className="text-xs text-[var(--cb-muted)]">
                  Check video storage keys &amp; Firestore seed
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--cb-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--cb-warn)]" />
          </Link>
        </div>
      </div>

      {/* Two-Column Overview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="cb-pane p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[var(--cb-text)]">
              Active Packages
            </h2>
            <Link
              href="/admin/packages"
              className="text-xs font-bold text-[var(--cb-primary)] hover:underline"
            >
              Manage all →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[var(--cb-line)]">
            {allPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-[var(--cb-text)]">
                      {pkg.name}
                    </p>
                    {pkg.popular && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--cb-warn)]">
                        • Popular
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--cb-muted)]">
                    {pkg.categoryLabel}
                  </p>
                </div>
                <div className="text-right">
                  <p className="cb-tabular text-sm font-extrabold text-[var(--cb-text)]">
                    {pkg.price}
                  </p>
                  <p className="cb-tabular text-[11px] text-[var(--cb-muted)]">
                    {pkg.coursesCount}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cb-pane p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[var(--cb-text)]">
              Courses &amp; Curriculum
            </h2>
            <Link
              href="/admin/courses"
              className="text-xs font-bold text-[var(--cb-primary)] hover:underline"
            >
              Open studio →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[var(--cb-line)]">
            {data.courses.map((course) => {
              const lessonCount = (course.modules || []).reduce(
                (acc, mod) => acc + (mod.lessons || []).length,
                0
              );
              return (
                <Link
                  key={course.id}
                  href={`/admin/courses/${course.id}`}
                  className="flex items-center justify-between gap-3 py-3 transition-colors hover:text-[var(--cb-primary)]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[var(--cb-text)]">
                      {course.title}
                    </p>
                    <p className="cb-tabular text-xs text-[var(--cb-muted)]">
                      {course.instructor} • {course.language} • {lessonCount}{" "}
                      lessons
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 text-[11px] font-bold ${
                      course.published ? "text-[var(--cb-up)]" : "text-[var(--cb-muted)]"
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {course.published ? "Published" : "Draft"}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
