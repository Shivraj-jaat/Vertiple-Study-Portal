"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";
import CorbelThemeControls from "@/components/shared/CorbelThemeControls";
import { siteConfig } from "@/data/siteData";

export default function AdminPasscodeGate({ onUnlock }) {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setChecking(true);
    try {
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify-passcode", passcode }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        onUnlock();
      } else if (res.status === 429) {
        setError(
          data?.message ||
            data?.error ||
            "Too many attempts. Please wait a moment and try again."
        );
      } else {
        setError(data?.error || "Invalid admin passcode. Please try again.");
      }
    } catch {
      setError("Could not verify passcode. Please retry.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center bg-transparent px-4 py-12 text-[var(--cb-text)]">
      <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_80%)]" />

      <div className="cb-pane-strong relative w-full max-w-md p-7 sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 overflow-hidden rounded-xl border border-[var(--cb-line)]">
              <Image
                src={siteConfig.logo}
                alt={siteConfig.brandName}
                width={40}
                height={40}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="text-base font-extrabold text-[var(--cb-text)]">
                {siteConfig.brandName}
              </p>
              <p className="text-xs font-medium text-[var(--cb-primary)]">
                Owner Admin CMS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CorbelThemeControls compact />
            <span className="cb-badge-warn inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold">
              <Lock className="h-3 w-3" />
              Protected
            </span>
          </div>
        </div>

        <div className="mt-7">
          <h1 className="text-2xl font-extrabold text-[var(--cb-text)]">
            Unlock Admin Panel
          </h1>
          <p className="mt-1.5 text-sm text-[var(--cb-muted)]">
            Enter your temporary owner passcode to manage packages, courses, and
            video lessons before Firebase Auth is connected.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-passcode-input"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--cb-text)]"
            >
              Admin Passcode
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
              <input
                id="admin-passcode-input"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                required
                autoFocus
                placeholder="Enter passcode..."
                className="cb-input w-full py-3 pl-10 pr-4 text-sm"
              />
            </div>
          </div>

          {error && (
            <p className="cb-badge-down rounded-xl px-3.5 py-2 text-xs font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={checking}
            className="cb-btn cb-btn-ink w-full gap-2 py-3 text-sm font-bold disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{checking ? "Verifying..." : "Enter Admin Dashboard"}</span>
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--cb-line)] pt-4 text-xs text-[var(--cb-muted)]">
          <span>
            Default passcode:{" "}
            <code className="cb-well rounded px-1.5 py-0.5 text-[var(--cb-primary)]">
              vertiple2026
            </code>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-[var(--cb-text)] hover:text-[var(--cb-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Live Site</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

