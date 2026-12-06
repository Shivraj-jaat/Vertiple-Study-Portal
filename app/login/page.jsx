"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { siteConfig } from "@/data/siteData";
import { isApprovedAdmin, isPendingAdmin } from "@/lib/rbac";

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect") || "";
  const safeRedirect =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
      ? rawRedirect
      : "";

  const {
    user,
    userProfile,
    loading,
    authError,
    clearAuthError,
    isFirebaseConfigured,
    loginWithEmail,
    loginWithGoogle,
    resetPassword,
    logout,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const displayedError = error || authError;
  const resolvedDestination =
    safeRedirect ||
    (isApprovedAdmin(userProfile)
      ? "/admin"
      : isPendingAdmin(userProfile)
        ? "/admin/login"
        : "/dashboard");

  useEffect(() => {
    if (!loading && user && userProfile) {
      router.replace(resolvedDestination);
    }
  }, [loading, user, userProfile, resolvedDestination, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    clearAuthError();
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const result = await loginWithEmail({ email, password });
      const target =
        safeRedirect ||
        (isApprovedAdmin(result?.profile)
          ? "/admin"
          : isPendingAdmin(result?.profile)
            ? "/admin/login"
            : "/dashboard");
      router.push(target);
    } catch (err) {
      setError(err?.message || "Failed to sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    clearAuthError();
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const result = await loginWithGoogle("", { createIfMissing: false });
      const target =
        safeRedirect ||
        (isApprovedAdmin(result?.profile)
          ? "/admin"
          : isPendingAdmin(result?.profile)
            ? "/admin/login"
            : "/dashboard");
      router.push(target);
    } catch (err) {
      setError(err?.message || "Google sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    clearAuthError();
    setSuccessMsg("");
    setSubmitting(true);
    try {
      await resetPassword(email);
      setSuccessMsg(
        `Password reset email sent to ${email}. Check your inbox (and spam folder).`
      );
    } catch (err) {
      setError(err?.message || "Could not send password reset email.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-12 text-slate-900">
      <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_80%)]" />
      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-indigo-200/45 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-16 h-80 w-80 rounded-full bg-purple-200/45 blur-[120px]" />

      <div className="relative w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-7 shadow-xl shadow-slate-900/8 sm:p-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-9 w-9 overflow-hidden rounded-xl shadow-xs ring-1 ring-slate-200">
              <Image
                src={siteConfig.logo}
                alt={siteConfig.brandName}
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {siteConfig.brandName}
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
        </div>

        {!isFirebaseConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              Firebase keys are empty. Paste your Firebase credentials in{" "}
              <code className="rounded bg-white px-1 py-0.5 font-mono">
                .env.local
              </code>{" "}
              and restart the dev server.
            </span>
          </div>
        )}

        {loading || (user && !userProfile) ? (
          <div className="mt-8 flex flex-col items-center justify-center py-8 text-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            <p className="mt-3 text-sm font-medium text-slate-500">
              Verifying your session...
            </p>
          </div>
        ) : user && userProfile ? (
          <div className="mt-7 space-y-5">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Signed in as {userProfile?.name || user.email}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Email:{" "}
                <span className="font-semibold text-slate-900">
                  {userProfile?.email || user.email}
                </span>
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {isApprovedAdmin(userProfile) && (
                <Link
                  href="/admin"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 py-3 text-sm font-bold text-amber-800 hover:bg-amber-100"
                >
                  <span>Open Owner Admin CMS</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20"
              >
                <span>Go to Learning Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700 ring-1 ring-indigo-200">
                <Sparkles className="h-3 w-3 text-amber-500" />
                {resetMode ? "Account Recovery" : "Student Learning Portal"}
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
                {resetMode ? "Reset Your Password" : "Welcome Back"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {resetMode
                  ? "Enter your registered email and we will send a password reset link."
                  : "Sign in to access your courses, packages, and learning progress."}
              </p>
            </div>

            {displayedError && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {displayedError}
              </div>
            )}

            {successMsg && (
              <div className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            {resetMode ? (
              <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-bold text-white shadow-md shadow-indigo-600/20 hover:brightness-110 disabled:opacity-60"
                >
                  <span>{submitting ? "Sending..." : "Send Reset Link"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setError("");
                    setSuccessMsg("");
                  }}
                  className="w-full text-center text-xs font-bold text-indigo-600 hover:text-indigo-700"
                >
                  Back to Login
                </button>
              </form>
            ) : (
              <>
                <form onSubmit={handleLogin} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetMode(true);
                          setError("");
                          setSuccessMsg("");
                        }}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 hover:brightness-110 disabled:opacity-60"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>{submitting ? "Signing In..." : "Sign In"}</span>
                  </button>
                </form>

                <div className="my-5 flex items-center gap-3 text-xs font-semibold text-slate-400">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span>OR</span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleSignIn}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-60"
                >
                  <GoogleGlyph />
                  <span>Continue with Google</span>
                </button>

                <p className="mt-6 text-center text-xs text-slate-500">
                  Don&apos;t have an account yet?{" "}
                  <Link
                    href="/register"
                    className="font-bold text-indigo-600 hover:text-indigo-700"
                  >
                    Register Now
                  </Link>
                </p>
                <p className="mt-2 text-center text-[11px] text-slate-400">
                  Team or Admin?{" "}
                  <Link
                    href="/admin/login"
                    className="font-semibold text-slate-600 hover:text-indigo-600"
                  >
                    Admin Portal Login →
                  </Link>
                </p>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm font-medium text-slate-500">
          Loading login...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
