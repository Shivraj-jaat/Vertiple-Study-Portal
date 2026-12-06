"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Download,
  ShieldCheck,
  Video,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCmsStore } from "@/lib/useCmsStore";

export default function AdminSettingsPage() {
  const { userProfile } = useAuth();
  const { data, saving, error, seedStarterData } = useCmsStore();
  const [cloudinaryStatus, setCloudinaryStatus] = useState({
    configured: false,
    cloudName: "",
    firebaseAdminConfigured: true,
    firebaseAdminError: "",
  });
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    fetch("/api/cloudinary/upload")
      .then((res) => (res.ok ? res.json() : null))
      .then((info) => {
        if (info) setCloudinaryStatus(info);
      })
      .catch(() => {});
  }, []);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vertiple-firestore-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSeed = async () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(
        "Seed starter packages and 4 courses to Firestore (overwriting matching starter IDs)?"
      )
    ) {
      return;
    }
    const res = await seedStarterData();
    if (res.ok) {
      setStatusMessage(
        "Starter packages and courses successfully synced to Cloud Firestore."
      );
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Settings &amp; Cloudinary
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your Cloudinary video storage configuration, Firebase Admin
          access, and Firestore starter data tools.
        </p>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Video className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Cloudinary Video Storage Configuration
              </h2>
              <p className="text-xs text-slate-500">
                Powers permanent Admin video uploads and Student LMS playback.
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              cloudinaryStatus.configured
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-amber-200 bg-amber-50 text-amber-700"
            }`}
          >
            {cloudinaryStatus.configured
              ? `Cloud: ${cloudinaryStatus.cloudName}`
              : "Local Storage Fallback Mode"}
          </span>
        </div>

        <div className="mt-5 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">
            Add these 3 keys in{" "}
            <code className="font-mono text-indigo-600">.env.local</code> (and in{" "}
            <strong className="text-slate-900">
              Vercel → Project Settings → Environment Variables
            </strong>
            ) for permanent Cloudinary video uploads &amp; CDN streaming:
          </p>
          <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3 font-mono text-[11px] text-indigo-700">
{`CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret`}
          </pre>
          <p className="text-[11px] leading-relaxed text-slate-500">
            Uploaded course videos (<code>.mp4</code>, <code>.mov</code>,{" "}
            <code>.webm</code>) are saved permanently in your Cloudinary{" "}
            <strong className="text-slate-700">vertiple/courses</strong> folder
            and automatically removed from Cloudinary when an Admin deletes a
            lesson or course.
          </p>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Role-Based Admin Access
            </h2>
            <p className="text-xs text-slate-500">
              Protected by Firebase Auth &amp; Super Admin Approval (
              <code>{userProfile?.role || "admin"}</code>).
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          Signed in as <strong className="text-slate-900">{userProfile?.name}</strong>{" "}
          ({userProfile?.email}) — Role:{" "}
          <span className="font-bold text-emerald-700">
            {userProfile?.role}
          </span>
        </div>

        {!cloudinaryStatus.firebaseAdminConfigured && (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            <strong>Firebase Admin SDK Issue:</strong>{" "}
            {cloudinaryStatus.firebaseAdminError ||
              "FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY is missing in environment variables."}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Firestore Seed &amp; Backup
          </h3>
          <p className="text-xs text-slate-500">
            Seed starter packages/courses to Firestore or export a JSON backup.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 text-indigo-600" />
            <span>Export JSON Backup</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSeed}
            className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            <span>
              {saving ? "Seeding..." : "Seed Starter Data to Firestore"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
