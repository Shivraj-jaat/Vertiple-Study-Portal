"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  Package,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { doc, updateDoc } from "firebase/firestore";
import { useAuth } from "@/context/AuthContext";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import { getPurchasedPackageDetails } from "@/lib/lmsHelpers";
import { useCmsStore } from "@/lib/useCmsStore";

export default function DashboardProfilePage() {
  const { user, userProfile, refreshProfile } = useAuth();
  const { data } = useCmsStore();

  const [draftName, setDraftName] = useState(null);
  const [draftPhone, setDraftPhone] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const name = draftName ?? userProfile?.name ?? "";
  const phone = draftPhone ?? userProfile?.phone ?? "";

  const purchasedPackages = getPurchasedPackageDetails(
    userProfile,
    data.packageCategories
  );
  const purchaseHistory = userProfile?.purchaseHistory || [];

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !db || !user) return;
    setSaving(true);
    setSavedNotice("");
    setErrorMsg("");

    try {
      await updateDoc(doc(db, "users", user.uid), {
        name: name.trim(),
        phone: phone.trim(),
      });
      await refreshProfile();
      setSavedNotice("Profile details updated successfully.");
    } catch (err) {
      setErrorMsg(err?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Profile &amp; Purchase History
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your student account details and view your enrolled course
          packages.
        </p>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {errorMsg}
        </div>
      )}

      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Student Details
              </h2>
              <p className="text-xs text-slate-500">
                Synced with your Firestore account profile
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold capitalize text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            {userProfile?.role || "student"}
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email Address (Read-only)
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                readOnly
                value={userProfile?.email || user?.email || ""}
                className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-2.5 pl-10 pr-4 text-sm text-slate-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:brightness-110 disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Profile"}</span>
          </button>
        </form>
      </div>

      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Purchased Packages
              </h2>
              <p className="text-xs text-slate-500">
                Bundles active on your learning account
              </p>
            </div>
          </div>

          <Link
            href="/#packages"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <span>Browse Packages</span>
            <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
          </Link>
        </div>

        {purchasedPackages.length === 0 && purchaseHistory.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
            <p className="text-sm font-bold text-slate-900">
              No packages purchased yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Enroll in a Digital Income or Business Builder bundle to unlock
              full courses.
            </p>
            <Link
              href="/#packages"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-xs font-bold text-white"
            >
              <span>Explore Packages</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {purchasedPackages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4"
              >
                <div>
                  <p className="text-base font-extrabold text-slate-900">
                    {pkg.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {pkg.categoryLabel} • {pkg.access}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900">
                    {pkg.price}
                  </span>
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                    Active
                  </span>
                </div>
              </div>
            ))}

            {purchaseHistory.map((item, idx) => (
              <div
                key={item.orderId || idx}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-5 py-3 text-xs text-slate-600"
              >
                <span>
                  Order {item.orderId || `#${idx + 1}`} —{" "}
                  <strong className="text-slate-900">{item.packageName}</strong>
                </span>
                <span className="font-mono text-slate-500">
                  {item.amount} • {item.date}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
