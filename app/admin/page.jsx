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
      accent: "bg-indigo-50 text-indigo-600 ring-indigo-200",
    },
    {
      label: "Total Courses",
      value: metrics.totalCourses,
      sub: `${metrics.publishedCourses} published • ${metrics.draftCourses} draft`,
      icon: BookOpen,
      accent: "bg-purple-50 text-purple-600 ring-purple-200",
    },
    {
      label: "Total Video Lessons",
      value: metrics.totalLessons,
      sub: `Across ${metrics.totalModules} structured modules`,
      icon: Video,
      accent: "bg-amber-50 text-amber-600 ring-amber-200",
    },
    {
      label: "Free Preview Lessons",
      value: metrics.freePreviews,
      sub: "Accessible before upgrade",
      icon: Eye,
      accent: "bg-emerald-50 text-emerald-600 ring-emerald-200",
    },
  ];

  return (
    <div className="space-y-8">
      {!loading && needsSeed && (
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 sm:text-base">
                Firestore Collections Are Empty
              </h2>
              <p className="mt-0.5 text-xs text-amber-800">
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
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-md hover:brightness-110 disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            <span>
              {saving ? "Seeding..." : "Seed Starter Data to Firestore"}
            </span>
          </button>
        </div>
      )}

      {seedMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{seedMessage}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-white to-purple-50 p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              vertiple.co EdTech CMS
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Owner Admin Dashboard
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Create and price course packages, manage multi-module video
              curriculums, and sync everything live via Cloud Firestore.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/packages"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs hover:border-indigo-300"
            >
              <Package className="h-4 w-4 text-indigo-600" />
              <span>Manage Packages</span>
            </Link>
            <Link
              href="/admin/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 hover:brightness-110"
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
            <div
              key={kpi.label}
              className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {kpi.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${kpi.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">
                {loading ? "—" : kpi.value}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-extrabold text-slate-900">Quick Actions</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Link
            href="/admin/packages"
            className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-indigo-300 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Edit Packages &amp; Pricing
                </p>
                <p className="text-xs text-slate-500">
                  Update ₹ tiers, Most Popular &amp; features
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-indigo-600" />
          </Link>

          <Link
            href="/admin/courses"
            className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-purple-300 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Film className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Upload Course Videos
                </p>
                <p className="text-xs text-slate-500">
                  Organize modules &amp; Cloudinary lessons
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-purple-600" />
          </Link>

          <Link
            href="/admin/career-paths"
            className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-emerald-300 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Career Path Covers
                </p>
                <p className="text-xs text-slate-500">
                  Upload 16:9 images for career cards
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-emerald-600" />
          </Link>

          <Link
            href="/admin/settings"
            className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all hover:border-amber-300 hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Cloudinary &amp; Export
                </p>
                <p className="text-xs text-slate-500">
                  Check video storage keys &amp; Firestore seed
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-amber-600" />
          </Link>
        </div>
      </div>

      {/* Two-Column Overview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              Active Packages
            </h2>
            <Link
              href="/admin/packages"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
            >
              Manage all →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {allPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {pkg.name}
                    </p>
                    {pkg.popular && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                        Popular
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{pkg.categoryLabel}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-slate-900">
                    {pkg.price}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {pkg.coursesCount}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              Courses &amp; Curriculum
            </h2>
            <Link
              href="/admin/courses"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
            >
              Open studio →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data.courses.map((course) => {
              const lessonCount = (course.modules || []).reduce(
                (acc, mod) => acc + (mod.lessons || []).length,
                0
              );
              return (
                <Link
                  key={course.id}
                  href={`/admin/courses/${course.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 transition-colors hover:border-indigo-300 hover:bg-indigo-50/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {course.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {course.instructor} • {course.language} • {lessonCount}{" "}
                      lessons
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      course.published
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border border-slate-200 bg-slate-100 text-slate-600"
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
