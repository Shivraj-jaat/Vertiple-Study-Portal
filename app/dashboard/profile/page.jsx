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
        <h1 className="text-2xl font-extrabold text-[var(--cb-text)]">
          Profile &amp; Purchase History
        </h1>
        <p className="mt-1 text-sm text-[var(--cb-muted)]">
          Manage your student account details and view your enrolled course
          packages.
        </p>
      </div>

      {savedNotice && (
        <div className="cb-badge-up flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="cb-badge-down rounded-2xl px-4 py-3 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <div className="cb-pane p-6 sm:p-7">
        <div className="flex items-center justify-between border-b border-[var(--cb-line)] pb-4">
          <div className="flex items-center gap-3">
            <div className="cb-badge-primary flex h-11 w-11 items-center justify-center rounded-2xl">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--cb-text)]">
                Student Details
              </h2>
              <p className="text-xs text-[var(--cb-muted)]">
                Synced with your Firestore account profile
              </p>
            </div>
          </div>

          <span className="cb-badge-primary inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize">
            <ShieldCheck className="h-3.5 w-3.5" />
            {userProfile?.role || "student"}
          </span>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                Full Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
              Email Address (Read-only)
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
              <input
                type="email"
                readOnly
                value={userProfile?.email || user?.email || ""}
                className="cb-input w-full cursor-not-allowed py-2.5 pl-10 pr-4 text-sm opacity-65"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cb-btn cb-btn-ink gap-2 px-5 py-2.5 text-sm font-bold disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving..." : "Save Profile"}</span>
          </button>
        </form>
      </div>

      <div className="cb-pane p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cb-line)] pb-4">
          <div className="flex items-center gap-3">
            <div className="cb-badge-warn flex h-11 w-11 items-center justify-center rounded-2xl">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--cb-text)]">
                Purchased Packages
              </h2>
              <p className="text-xs text-[var(--cb-muted)]">
                Bundles active on your learning account
              </p>
            </div>
          </div>

          <Link
            href="/#packages"
            className="cb-btn cb-btn-ghost gap-1.5 px-3.5 py-2 text-xs"
          >
            <span>Browse Packages</span>
            <ArrowRight className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
          </Link>
        </div>

        {purchasedPackages.length === 0 && purchaseHistory.length === 0 ? (
          <div className="cb-well mt-6 border-dashed p-8 text-center">
            <p className="text-sm font-bold text-[var(--cb-text)]">
              No packages purchased yet
            </p>
            <p className="mt-1 text-xs text-[var(--cb-muted)]">
              Enroll in a Digital Income or Business Builder bundle to unlock
              full courses.
            </p>
            <Link
              href="/#packages"
              className="cb-btn cb-btn-ink mt-4 gap-2 px-5 py-2.5 text-xs font-bold"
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
                className="cb-well flex flex-wrap items-center justify-between gap-3 px-5 py-4"
              >
                <div>
                  <p className="text-base font-extrabold text-[var(--cb-text)]">
                    {pkg.name}
                  </p>
                  <p className="text-xs text-[var(--cb-muted)]">
                    {pkg.categoryLabel} • {pkg.access}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="cb-tabular text-sm font-bold text-[var(--cb-text)]">
                    {pkg.price}
                  </span>
                  <span className="cb-badge-up rounded-full px-3 py-1 text-[11px] font-bold">
                    Active
                  </span>
                </div>
              </div>
            ))}

            {purchaseHistory.map((item, idx) => (
              <div
                key={item.orderId || idx}
                className="cb-pane-soft flex flex-wrap items-center justify-between gap-3 !rounded-2xl px-5 py-3 text-xs text-[var(--cb-muted)]"
              >
                <span>
                  Order {item.orderId || `#${idx + 1}`} —{" "}
                  <strong className="text-[var(--cb-text)]">{item.packageName}</strong>
                </span>
                <span className="cb-tabular font-mono text-[var(--cb-muted)]">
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
