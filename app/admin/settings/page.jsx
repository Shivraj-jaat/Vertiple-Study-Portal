"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Download,
  HardDriveUpload,
  ShieldCheck,
  Video,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCmsStore } from "@/lib/useCmsStore";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

export default function AdminSettingsPage() {
  const { userProfile } = useAuth();
  const { data, saving, error, seedStarterData } = useCmsStore();
  const [cloudinaryStatus, setCloudinaryStatus] = useState({
    configured: false,
    cloudName: "",
    firebaseAdminConfigured: true,
    firebaseAdminError: "",
  });
  const [r2Status, setR2Status] = useState({
    configured: false,
    publicCdnConfigured: false,
    deliveryMode: "private-signed-read",
    bucketName: "",
    publicUrl: "",
    missingKeys: [],
  });
  const [statusMessage, setStatusMessage] = useState("");
  const [confirmSeedOpen, setConfirmSeedOpen] = useState(false);

  useEffect(() => {
    fetch("/api/cloudinary/upload")
      .then((res) => {
        if (!res.ok) throw new Error("Unable to inspect Cloudinary status.");
        return res.json();
      })
      .then((info) => {
        if (info) setCloudinaryStatus(info);
      })
      .catch((err) => {
        setStatusMessage("");
        console.warn(err?.message || "Cloudinary status check failed.");
      });

    fetch("/api/r2/presign")
      .then((res) => {
        if (!res.ok) throw new Error("Unable to inspect R2 status.");
        return res.json();
      })
      .then((info) => {
        if (info) setR2Status(info);
      })
      .catch((err) => {
        console.warn(err?.message || "R2 status check failed.");
      });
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

  const handleSeed = () => {
    setConfirmSeedOpen(true);
  };

  const confirmSeedAction = async () => {
    setConfirmSeedOpen(false);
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
        <h1 className="text-2xl font-extrabold text-[var(--cb-text)]">
          Settings &amp; Cloudinary
        </h1>
        <p className="mt-1 text-sm text-[var(--cb-muted)]">
          Review your Cloudinary video storage configuration, Firebase Admin
          access, and Firestore starter data tools.
        </p>
      </div>

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-up-soft)] px-4 py-3 text-sm font-medium text-[var(--cb-up)]">
          <CheckCircle2 className="h-4 w-4" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-3 text-sm font-medium text-[var(--cb-down)]">
          {error}
        </div>
      )}

      <div className="cb-pane p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <HardDriveUpload className="h-5 w-5 text-[var(--cb-primary)]" />
            <div>
              <h2 className="text-lg font-bold text-[var(--cb-text)]">
                Cloudflare R2 Object Storage
              </h2>
              <p className="text-xs text-[var(--cb-muted)]">
                Direct presigned uploads for videos, course thumbnails, and
                public CDN delivery.
              </p>
            </div>
          </div>

          <span
            className={`cb-badge ${
              r2Status.configured ? "cb-badge-up" : "cb-badge-warn"
            }`}
          >
            {r2Status.configured
              ? `Bucket: ${r2Status.bucketName}`
              : "R2 Not Configured"}
          </span>
        </div>

        <div className="cb-well mt-5 space-y-3 p-4 text-xs text-[var(--cb-muted)]">
          {r2Status.configured ? (
            <p className="font-semibold text-[var(--cb-text)]">
              {r2Status.publicCdnConfigured ? (
                <>
                  Active Public CDN URL:{" "}
                  <code className="font-mono text-[var(--cb-up)]">
                    {r2Status.publicUrl}
                  </code>
                </>
              ) : (
                <>
                  Mode:{" "}
                  <code className="font-mono text-[var(--cb-up)]">
                    Private Bucket (Signed Read Proxy via /api/r2/file/...)
                  </code>{" "}
                  — Add <code className="font-mono">R2_PUBLIC_URL</code> later
                  when you want public CDN URLs.
                </>
              )}
            </p>
          ) : (
            <p className="font-semibold text-[var(--cb-text)]">
              Add these keys in{" "}
              <code className="font-mono text-[var(--cb-primary)]">
                .env.local
              </code>{" "}
              (and in{" "}
              <strong className="text-[var(--cb-text)]">
                Vercel → Project Settings → Environment Variables
              </strong>
              ) to enable Cloudflare R2 presigned uploads (leave{" "}
              <code className="font-mono">R2_PUBLIC_URL</code> blank for
              private bucket mode):
            </p>
          )}
          <pre className="overflow-x-auto rounded-xl border border-[var(--cb-line)] bg-[var(--cb-float)] p-3 font-mono text-[11px] text-[var(--cb-primary)]">
{`CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=your_r2_bucket_name
# Optional (leave blank for private /api/r2/file/... signed reads):
R2_PUBLIC_URL=`}
          </pre>
          <p className="text-[11px] leading-relaxed text-[var(--cb-muted)]">
            When configured, image and video uploads use{" "}
            <code className="font-mono">/api/r2/presign</code> and save
            permanent <code className="font-mono">https://</code> R2 CDN URLs
            into Firestore. Make sure your R2 bucket CORS policy allows{" "}
            <strong className="text-[var(--cb-text)]">PUT</strong> from your
            app origin.
          </p>
        </div>
      </div>

      <div className="cb-pane p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--cb-well)] text-[var(--cb-primary)] ring-1 ring-[var(--cb-line)]">
              <Video className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--cb-text)]">
                Cloudinary Video Storage Configuration
              </h2>
              <p className="text-xs text-[var(--cb-muted)]">
                Powers permanent Admin video uploads and Student LMS playback.
              </p>
            </div>
          </div>

          <span
            className={`cb-badge ${
              cloudinaryStatus.configured ? "cb-badge-up" : "cb-badge-warn"
            }`}
          >
            {cloudinaryStatus.configured
              ? `Cloud: ${cloudinaryStatus.cloudName}`
              : "Local Storage Fallback Mode"}
          </span>
        </div>

        <div className="cb-well mt-5 space-y-3 p-4 text-xs text-[var(--cb-muted)]">
          <p className="font-semibold text-[var(--cb-text)]">
            Add these 3 keys in{" "}
            <code className="font-mono text-[var(--cb-primary)]">.env.local</code>{" "}
            (and in{" "}
            <strong className="text-[var(--cb-text)]">
              Vercel → Project Settings → Environment Variables
            </strong>
            ) for permanent Cloudinary video uploads &amp; CDN streaming:
          </p>
          <pre className="overflow-x-auto rounded-xl border border-[var(--cb-line)] bg-[var(--cb-float)] p-3 font-mono text-[11px] text-[var(--cb-primary)]">
{`CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret`}
          </pre>
          <p className="text-[11px] leading-relaxed text-[var(--cb-muted)]">
            Uploaded course videos (<code>.mp4</code>, <code>.mov</code>,{" "}
            <code>.webm</code>) are saved permanently in your Cloudinary{" "}
            <strong className="text-[var(--cb-text)]">vertiple/courses</strong>{" "}
            folder and automatically removed from Cloudinary when an Admin
            deletes a lesson or course.
          </p>
        </div>
      </div>

      <div className="cb-pane p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--cb-up-soft)] text-[var(--cb-up)] ring-1 ring-[var(--cb-line)]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--cb-text)]">
              Role-Based Admin Access
            </h2>
            <p className="text-xs text-[var(--cb-muted)]">
              Protected by Firebase Auth &amp; Super Admin Approval (
              <code>{userProfile?.role || "admin"}</code>).
            </p>
          </div>
        </div>

        <div className="cb-well mt-4 px-4 py-3 text-xs text-[var(--cb-muted)]">
          Signed in as{" "}
          <strong className="text-[var(--cb-text)]">{userProfile?.name}</strong>{" "}
          ({userProfile?.email}) — Role:{" "}
          <span className="font-bold text-[var(--cb-up)]">
            {userProfile?.role}
          </span>
        </div>

        {!cloudinaryStatus.firebaseAdminConfigured && (
          <div className="mt-3 rounded-2xl border border-[var(--cb-line)] bg-[var(--cb-warn-soft)] px-4 py-3 text-xs text-[var(--cb-warn)]">
            <strong>Firebase Admin SDK Issue:</strong>{" "}
            {cloudinaryStatus.firebaseAdminError ||
              "FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY is missing in environment variables."}
          </div>
        )}
      </div>

      <div className="cb-pane flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h3 className="text-base font-bold text-[var(--cb-text)]">
            Firestore Seed &amp; Backup
          </h3>
          <p className="text-xs text-[var(--cb-muted)]">
            Seed starter packages/courses to Firestore or export a JSON backup.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="cb-btn cb-btn-ghost px-4 py-2 text-xs font-bold"
          >
            <Download className="h-4 w-4 text-[var(--cb-primary)]" />
            <span>Export JSON Backup</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSeed}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-warn-soft)] px-4 py-2 text-xs font-bold text-[var(--cb-warn)] hover:brightness-105 disabled:opacity-60"
          >
            <Database className="h-4 w-4" />
            <span>
              {saving ? "Seeding..." : "Seed Starter Data to Firestore"}
            </span>
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmSeedOpen}
        title="Seed Starter Data"
        message="Seed starter packages and 4 courses to Firestore (overwriting matching starter IDs)?"
        confirmLabel="Seed to Firestore"
        destructive={false}
        busy={saving}
        onCancel={() => setConfirmSeedOpen(false)}
        onConfirm={confirmSeedAction}
      />
    </div>
  );
}
