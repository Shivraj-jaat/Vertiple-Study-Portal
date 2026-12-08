"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, KeyRound, Lock, ShieldCheck } from "lucide-react";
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
    <div className="relative flex min-h-screen items-center justify-center bg-[#0B0F19] px-4 py-12 text-slate-50">
      <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_80%)]" />
      <div className="pointer-events-none absolute left-1/3 top-1/4 h-72 w-72 rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/3 h-72 w-72 rounded-full bg-purple-600/20 blur-[120px]" />

      <div className="relative w-full max-w-md rounded-3xl border border-white/15 bg-[#111827]/95 p-7 shadow-2xl shadow-black/70 backdrop-blur-xl sm:p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 overflow-hidden rounded-xl ring-1 ring-white/20">
              <Image
                src={siteConfig.logo}
                alt={siteConfig.brandName}
                width={40}
                height={40}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="text-base font-extrabold text-white">
                {siteConfig.brandName}
              </p>
              <p className="text-xs font-medium text-indigo-300">
                Owner Admin CMS
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-400/30">
            <Lock className="h-3 w-3" />
            Protected
          </span>
        </div>

        <div className="mt-7">
          <h1 className="text-2xl font-extrabold text-white">
            Unlock Admin Panel
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Enter your temporary owner passcode to manage packages, courses, and
            video lessons before Firebase Auth is connected.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-passcode-input"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Admin Passcode
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="admin-passcode-input"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                required
                autoFocus
                placeholder="Enter passcode..."
                className="w-full rounded-xl border border-white/15 bg-[#0B0F19] py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={checking}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{checking ? "Verifying..." : "Enter Admin Dashboard"}</span>
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
          <span>
            Default passcode:{" "}
            <code className="rounded bg-white/5 px-1.5 py-0.5 text-indigo-300">
              vertiple2026
            </code>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Live Site</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

