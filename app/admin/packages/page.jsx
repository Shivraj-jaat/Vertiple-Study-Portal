"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Database,
  Edit3,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  cloneData,
  computeDiscountPercent,
  formatInrValue,
  parseInrValue,
  slugifyId,
} from "@/lib/cmsHelpers";
import { useCmsStore } from "@/lib/useCmsStore";

const emptyPackageForm = {
  id: "",
  categoryId: "digital-income",
  name: "",
  badge: "Skill Bundle",
  popular: false,
  tagline: "",
  priceNumber: 2999,
  originalPriceNumber: 6999,
  coursesCount: "8 Core Courses",
  access: "Lifetime Access",
  features: ["Lifetime Course Updates", "Certificate Included"],
  ctaLabel: "Buy Now",
};

export default function AdminPackagesPage() {
  const { data, loading, saving, error, saveCmsData, seedStarterData } =
    useCmsStore();
  const [filterCategory, setFilterCategory] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOriginCategoryId, setEditingOriginCategoryId] = useState(null);
  const [form, setForm] = useState(emptyPackageForm);
  const [newFeatureInput, setNewFeatureInput] = useState("");
  const [expandedAdminPkg, setExpandedAdminPkg] = useState({});
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const openCreateModal = () => {
    setEditingOriginCategoryId(null);
    setForm({
      ...emptyPackageForm,
      categoryId:
        filterCategory !== "all"
          ? filterCategory
          : data.packageCategories[0]?.id || "digital-income",
    });
    setNewFeatureInput("");
    setModalOpen(true);
  };

  const openEditModal = (pkg, categoryId) => {
    setEditingOriginCategoryId(categoryId);
    setForm({
      id: pkg.id,
      categoryId,
      name: pkg.name,
      badge: pkg.badge || "",
      popular: Boolean(pkg.popular),
      tagline: pkg.tagline || "",
      priceNumber: parseInrValue(pkg.price),
      originalPriceNumber: parseInrValue(pkg.originalPrice),
      coursesCount: pkg.coursesCount || "",
      access: pkg.access || "",
      features: [...(pkg.features || [])],
      ctaLabel: pkg.ctaLabel || "Buy Now",
    });
    setNewFeatureInput("");
    setModalOpen(true);
  };

  const handleAddFeature = () => {
    const trimmed = newFeatureInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      features: [...prev.features, trimmed],
    }));
    setNewFeatureInput("");
  };

  const handleRemoveFeature = (idx) => {
    setForm((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx),
    }));
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    const nextCategories = cloneData(data.packageCategories);

    const priceNum = Number(form.priceNumber) || 0;
    const origNum = Number(form.originalPriceNumber) || priceNum;
    const pkgPayload = {
      id: form.id || slugifyId(form.name, "pkg"),
      name: form.name.trim(),
      badge: form.badge.trim() || "Package",
      popular: Boolean(form.popular),
      tagline: form.tagline.trim(),
      price: formatInrValue(priceNum),
      originalPrice: formatInrValue(origNum),
      discount: computeDiscountPercent(priceNum, origNum),
      coursesCount: form.coursesCount.trim() || "Included Courses",
      access: form.access.trim() || "Lifetime Access",
      features: form.features.filter(Boolean),
      ctaLabel: form.ctaLabel.trim() || "Buy Now",
    };

    if (form.id && editingOriginCategoryId) {
      const originCat = nextCategories.find(
        (c) => c.id === editingOriginCategoryId
      );
      if (originCat) {
        originCat.packages = originCat.packages.filter((p) => p.id !== form.id);
      }
    }

    const targetCat = nextCategories.find((c) => c.id === form.categoryId);
    if (targetCat) {
      const existingIdx = targetCat.packages.findIndex(
        (p) => p.id === pkgPayload.id
      );
      if (existingIdx >= 0) {
        targetCat.packages[existingIdx] = pkgPayload;
      } else {
        targetCat.packages.push(pkgPayload);
      }
    }

    const res = await saveCmsData({ packageCategories: nextCategories });
    if (res.ok) {
      setModalOpen(false);
      showToast(`Saved "${pkgPayload.name}" to Firestore & homepage.`);
    }
  };

  const handleDeletePackage = async (pkgId, pkgName, categoryId) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete package "${pkgName}"?`)
    ) {
      return;
    }

    const nextCategories = cloneData(data.packageCategories).map((cat) =>
      cat.id === categoryId
        ? { ...cat, packages: cat.packages.filter((p) => p.id !== pkgId) }
        : cat
    );

    const res = await saveCmsData({ packageCategories: nextCategories });
    if (res.ok) showToast(`Deleted "${pkgName}".`);
  };

  const handleTogglePopular = async (pkgId, categoryId) => {
    const nextCategories = cloneData(data.packageCategories).map((cat) => {
      if (cat.id !== categoryId) return cat;
      return {
        ...cat,
        packages: cat.packages.map((p) =>
          p.id === pkgId ? { ...p, popular: !p.popular } : p
        ),
      };
    });

    await saveCmsData({ packageCategories: nextCategories });
  };

  const visibleCategories =
    filterCategory === "all"
      ? data.packageCategories
      : data.packageCategories.filter((c) => c.id === filterCategory);

  return (
    <div className="space-y-6 overflow-x-clip">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Package Manager
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, and price skill bundles in Cloud Firestore. Updates
            sync live to the homepage.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {!loading && !data.firestoreHasPackages && (
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                const res = await seedStarterData();
                if (res.ok) showToast("Seeded starter packages to Firestore!");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-100"
            >
              <Database className="h-4 w-4" />
              <span>Seed Starter Data</span>
            </button>
          )}
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Package</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterCategory("all")}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
            filterCategory === "all"
              ? "bg-indigo-600 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
          }`}
        >
          All Categories
        </button>
        {data.packageCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setFilterCategory(cat.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
              filterCategory === cat.id
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:text-slate-900"
            }`}
          >
            {cat.label} ({cat.packages.length})
          </button>
        ))}
      </div>

      <div className="space-y-8">
        {visibleCategories.map((category) => (
          <div key={category.id} className="space-y-4">
            <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3">
              <Layers className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-extrabold text-slate-900">
                {category.label}
              </h2>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {category.packages.length} tiers
              </span>
            </div>

            {category.packages.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                No packages in this category yet. Click &ldquo;Create New
                Package&rdquo; to add one.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
                {category.packages.map((pkg) => {
                  const isExpanded = Boolean(expandedAdminPkg[pkg.id]);
                  const featuresList = pkg.features || [];
                  const visibleFeatures = isExpanded
                    ? featuresList
                    : featuresList.slice(0, 3);
                  const hiddenCount = Math.max(0, featuresList.length - 3);
                  return (
                  <div
                    key={pkg.id}
                    className={`box-border flex min-w-0 max-w-full flex-col rounded-3xl border bg-white p-4 shadow-xs transition-[border-color,box-shadow] sm:p-5 lg:p-6 ${
                      pkg.popular
                        ? "border-amber-400 shadow-md shadow-amber-500/10"
                        : "border-slate-200/90"
                    }`}
                  >
                    <div className="flex min-w-0 items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <span className="inline-block max-w-full truncate rounded-lg bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                          {pkg.badge}
                        </span>
                        <h3 className="mt-1.5 text-lg font-extrabold leading-snug text-slate-900 sm:mt-2.5 sm:text-xl">
                          {pkg.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTogglePopular(pkg.id, category.id)}
                        title="Toggle Most Popular"
                        className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition-colors ${
                          pkg.popular
                            ? "bg-amber-500 text-white"
                            : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{pkg.popular ? "Most Popular" : "Standard"}</span>
                      </button>
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-xs leading-snug text-slate-600 sm:mt-2 sm:line-clamp-none sm:leading-relaxed">
                      {pkg.tagline}
                    </p>

                    <div className="mt-3 flex flex-wrap items-baseline gap-2 border-y border-slate-200/80 py-2.5 sm:mt-4 sm:gap-2.5 sm:py-3.5">
                      <span className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                        {pkg.price}
                      </span>
                      <span className="text-xs text-slate-400 line-through">
                        {pkg.originalPrice}
                      </span>
                      {pkg.discount && (
                        <span className="ml-auto shrink-0 rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          {pkg.discount}
                        </span>
                      )}
                    </div>

                    <ul className="mt-3 flex-1 space-y-1.5 text-xs text-slate-700 sm:mt-4">
                      {visibleFeatures.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />
                          <span className={isExpanded ? "" : "line-clamp-1"}>
                            {feat}
                          </span>
                        </li>
                      ))}
                      {hiddenCount > 0 && (
                        <li>
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedAdminPkg((prev) => ({
                                ...prev,
                                [pkg.id]: !prev[pkg.id],
                              }))
                            }
                            className="py-0.5 text-[11px] font-bold text-indigo-600 hover:text-indigo-700"
                          >
                            {isExpanded
                              ? "Show fewer features"
                              : `+ ${hiddenCount} more feature${hiddenCount === 1 ? "" : "s"}`}
                          </button>
                        </li>
                      )}
                    </ul>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-200/80 pt-3 sm:mt-5 sm:pt-4">
                      <button
                        type="button"
                        onClick={() => openEditModal(pkg, category.id)}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit Package</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleDeletePackage(pkg.id, pkg.name, category.id)
                        }
                        aria-label={`Delete ${pkg.name}`}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Create / Edit Package Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  {form.id ? `Edit Package: ${form.name}` : "Create New Package"}
                </h2>
                <p className="text-xs text-slate-500">
                  Saves to Firestore <code>packages</code> collection.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm({ ...form, categoryId: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  >
                    {data.packageCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Package Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Creator Pro"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Subtitle / Tagline *
                </label>
                <input
                  type="text"
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  placeholder="Short one-line pitch for this bundle"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Discounted Price (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.priceNumber}
                    onChange={(e) =>
                      setForm({ ...form, priceNumber: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Original MRP (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.originalPriceNumber}
                    onChange={(e) =>
                      setForm({ ...form, originalPriceNumber: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) =>
                      setForm({ ...form, badge: e.target.value })
                    }
                    placeholder="Career Accelerator"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Courses Summary
                  </label>
                  <input
                    type="text"
                    value={form.coursesCount}
                    onChange={(e) =>
                      setForm({ ...form, coursesCount: e.target.value })
                    }
                    placeholder="14 Practical Courses"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Access Type
                  </label>
                  <input
                    type="text"
                    value={form.access}
                    onChange={(e) =>
                      setForm({ ...form, access: e.target.value })
                    }
                    placeholder="Lifetime Access"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Mark as &ldquo;Most Popular&rdquo;
                  </p>
                  <p className="text-xs text-slate-500">
                    Highlights this tier with an amber badge and gradient frame.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.popular}
                  onChange={(e) =>
                    setForm({ ...form, popular: e.target.checked })
                  }
                  className="h-5 w-5 accent-amber-500"
                />
              </label>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700">
                  Features Bullet List
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newFeatureInput}
                    onChange={(e) => setNewFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    placeholder="Add a feature bullet and press Add..."
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    Add
                  </button>
                </div>

                <div className="mt-3 space-y-2">
                  {form.features.map((feat, idx) => (
                    <div
                      key={`${feat}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700"
                    >
                      <span className="truncate">{feat}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-slate-400 hover:text-rose-600"
                        aria-label="Remove feature"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-110 disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
