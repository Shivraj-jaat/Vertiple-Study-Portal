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
import CorbelThemeControls from "@/components/shared/CorbelThemeControls";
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
    <div className="relative z-10 flex min-h-screen items-center justify-center bg-transparent px-4 py-12 text-[var(--cb-text)]">
      <div className="bg-grid-pattern pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_80%)]" />

      <div className="cb-pane-strong relative w-full max-w-md p-7 sm:p-8">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-9 w-9 overflow-hidden rounded-xl border border-[var(--cb-line)] shadow-xs">
              <Image
                src={siteConfig.logo}
                alt={siteConfig.brandName}
                width={36}
                height={36}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[var(--cb-text)]">
              {siteConfig.brandName}
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <CorbelThemeControls compact />
            <Link
              href="/"
              className="cb-btn cb-btn-ghost gap-1 px-2.5 py-1.5 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
          </div>
        </div>

        {!isFirebaseConfigured && (
          <div className="cb-badge-warn mt-5 flex items-start gap-2.5 rounded-2xl p-3.5 text-xs">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Firebase keys are empty. Paste your Firebase credentials in{" "}
              <code className="cb-well rounded px-1 py-0.5 font-mono">
                .env.local
              </code>{" "}
              and restart the dev server.
            </span>
          </div>
        )}

        {loading || (user && !userProfile) ? (
          <div className="mt-8 flex flex-col items-center justify-center py-8 text-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--cb-primary)] border-t-transparent" />
            <p className="mt-3 text-sm font-medium text-[var(--cb-muted)]">
              Verifying your session...
            </p>
          </div>
        ) : user && userProfile ? (
          <div className="mt-7 space-y-5">
            <div className="cb-badge-up rounded-2xl p-4">
              <div className="flex items-center gap-2 text-sm font-bold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Signed in as {userProfile?.name || user.email}</span>
              </div>
              <p className="mt-1 text-xs opacity-85">
                Email:{" "}
                <span className="font-semibold">
                  {userProfile?.email || user.email}
                </span>
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {isApprovedAdmin(userProfile) && (
                <Link
                  href="/admin"
                  className="cb-btn cb-badge-warn gap-2 py-3 text-sm font-bold"
                >
                  <span>Open Owner Admin CMS</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
              <Link
                href="/dashboard"
                className="cb-btn cb-btn-ink gap-2 py-3 text-sm font-bold"
              >
                <span>Go to Learning Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="cb-btn cb-btn-ghost py-2.5 text-sm"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--cb-primary)]">
                {resetMode ? "Account Recovery" : "Student Learning Portal"}
              </p>
              <h1 className="mt-2 text-2xl font-extrabold text-[var(--cb-text)]">
                {resetMode ? "Reset Your Password" : "Welcome Back"}
              </h1>
              <p className="mt-1 text-sm text-[var(--cb-muted)]">
                {resetMode
                  ? "Enter your registered email and we will send a password reset link."
                  : "Sign in to access your courses, packages, and learning progress."}
              </p>
            </div>

            {displayedError && (
              <div className="cb-badge-down mt-5 rounded-xl px-3.5 py-2.5 text-xs font-medium">
                {displayedError}
              </div>
            )}

            {successMsg && (
              <div className="cb-badge-up mt-5 flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {resetMode ? (
              <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="cb-btn cb-btn-primary w-full gap-2 py-3 text-sm font-bold disabled:opacity-60"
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
                  className="w-full text-center text-xs font-bold text-[var(--cb-primary)] hover:underline"
                >
                  Back to Login
                </button>
              </form>
            ) : (
              <>
                <form onSubmit={handleLogin} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-[var(--cb-text)]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setResetMode(true);
                          setError("");
                          setSuccessMsg("");
                        }}
                        className="text-xs font-bold text-[var(--cb-primary)] hover:underline"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="cb-input w-full py-2.5 pl-10 pr-11 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--cb-muted)] hover:text-[var(--cb-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cb-primary)]"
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
                    className="cb-btn cb-btn-ink w-full gap-2 py-3 text-sm font-bold disabled:opacity-60"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>{submitting ? "Signing In..." : "Sign In"}</span>
                  </button>
                </form>

                <div className="my-5 flex items-center gap-3 text-xs font-semibold text-[var(--cb-muted)]">
                  <div className="h-px flex-1 bg-[var(--cb-line)]" />
                  <span>OR</span>
                  <div className="h-px flex-1 bg-[var(--cb-line)]" />
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleSignIn}
                  className="cb-btn cb-btn-ghost w-full gap-2.5 py-2.5 text-sm disabled:opacity-60"
                >
                  <GoogleGlyph />
                  <span>Continue with Google</span>
                </button>

                <p className="mt-6 text-center text-xs text-[var(--cb-muted)]">
                  Don&apos;t have an account yet?{" "}
                  <Link
                    href={
                      safeRedirect
                        ? `/register?redirect=${encodeURIComponent(safeRedirect)}`
                        : "/register"
                    }
                    className="font-bold text-[var(--cb-primary)] hover:underline"
                  >
                    Register Now
                  </Link>
                </p>
                <p className="mt-2 text-center text-[11px] text-[var(--cb-muted)]">
                  Team or Admin?{" "}
                  <Link
                    href="/admin/login"
                    className="font-semibold text-[var(--cb-text)] hover:text-[var(--cb-primary)]"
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
        <div className="flex min-h-screen items-center justify-center bg-transparent text-sm font-medium text-[var(--cb-muted)]">
          Loading login...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
