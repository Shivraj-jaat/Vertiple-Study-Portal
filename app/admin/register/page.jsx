"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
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

function AdminRegisterContent() {
  const router = useRouter();
  const {
    user,
    userProfile,
    loading,
    clearAuthError,
    isFirebaseConfigured,
    registerAdminWithEmail,
    loginAdminWithGoogle,
    logout,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [adminNote, setAdminNote] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleAdminRegister = async (e) => {
    e.preventDefault();
    setError("");
    clearAuthError();
    setSubmitting(true);
    try {
      const result = await registerAdminWithEmail({
        name,
        email,
        phone,
        password,
        adminNote,
      });
      if (isApprovedAdmin(result.profile)) {
        router.push("/admin");
      }
    } catch (err) {
      setError(err?.message || "Admin registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleAdminRegister = async () => {
    setError("");
    clearAuthError();
    setSubmitting(true);
    try {
      const result = await loginAdminWithGoogle({
        allowCreate: true,
        adminNote,
      });
      if (isApprovedAdmin(result.profile)) {
        router.push("/admin");
      }
    } catch (err) {
      setError(err?.message || "Google Admin registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const approved = isApprovedAdmin(userProfile);
  const pending = isPendingAdmin(userProfile);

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
              Firebase keys are missing in <code>.env.local</code>.
            </span>
          </div>
        )}

        {loading || (user && !userProfile) ? (
          <div className="mt-8 flex flex-col items-center justify-center py-8 text-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--cb-primary)] border-t-transparent" />
            <p className="mt-3 text-sm font-medium text-[var(--cb-muted)]">
              Verifying session...
            </p>
          </div>
        ) : user && userProfile && pending ? (
          <div className="mt-7 space-y-5">
            <div className="cb-badge-warn rounded-2xl p-5">
              <div className="flex items-center gap-2.5 text-sm font-extrabold">
                <Clock className="h-5 w-5 shrink-0" />
                <span>Admin Request Submitted — Pending Approval</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed opacity-90">
                Your admin request for <strong>{userProfile.email}</strong> has
                been saved with <code>role: &quot;admin&quot;</code> and{" "}
                <code>status: &quot;pending&quot;</code>. Once the Super Admin
                approves your account, you can sign in at{" "}
                <Link
                  href="/admin/login"
                  className="font-bold underline"
                >
                  /admin/login
                </Link>
                .
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href="/admin/login"
                className="cb-btn cb-btn-ink gap-2 py-3 text-sm font-bold"
              >
                <span>Go to Admin Login</span>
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
        ) : user && userProfile && approved ? (
          <div className="mt-7 space-y-4">
            <div className="cb-badge-up rounded-2xl p-4 text-xs">
              Signed in as approved{" "}
              <strong>
                {userProfile.role === "super_admin" ? "Super Admin" : "Admin"}
              </strong>{" "}
              ({userProfile.email}).
            </div>
            <Link
              href="/admin"
              className="cb-btn cb-btn-ink w-full gap-2 py-3 text-sm font-bold"
            >
              <span>Open Admin Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="cb-btn cb-btn-ghost w-full py-2.5 text-sm"
            >
              Sign Out
            </button>
          </div>
        ) : user && userProfile ? (
          <div className="mt-7 space-y-4">
            <div className="cb-badge-warn rounded-2xl p-4 text-xs">
              Currently signed in as <strong>{userProfile.email}</strong> (
              {userProfile.role}). Sign out first to register a new Admin
              account.
            </div>
            <button
              type="button"
              onClick={logout}
              className="cb-btn cb-btn-ghost w-full py-2.5 text-sm"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6">
              <span className="cb-badge-primary inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold">
                <ShieldCheck className="h-3.5 w-3.5" />
                Team &amp; Admin Registration
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-[var(--cb-text)]">
                Request Admin Access
              </h1>
              <p className="mt-1 text-sm text-[var(--cb-muted)]">
                New admin accounts start in <strong>Pending</strong> status and
                require Super Admin approval before dashboard access is granted.
              </p>
            </div>

            {error && (
              <div className="cb-badge-down mt-5 rounded-xl px-3.5 py-2.5 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleAdminRegister} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                  Work Email *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="team@vertiple.co"
                    className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                  Role / Team Note (Optional)
                </label>
                <div className="relative">
                  <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                  <input
                    type="text"
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="e.g. Course Content Manager"
                    className="cb-input w-full py-2.5 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--cb-text)]">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cb-muted)]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="cb-input w-full py-2.5 pl-10 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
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
                <span>
                  {submitting ? "Submitting Request..." : "Register as Admin"}
                </span>
                <ArrowRight className="h-4 w-4" />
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
              onClick={handleGoogleAdminRegister}
              className="cb-btn cb-btn-ghost w-full gap-2.5 py-2.5 text-sm disabled:opacity-60"
            >
              <GoogleGlyph />
              <span>Request Access with Google</span>
            </button>

            <div className="mt-6 space-y-2 border-t border-[var(--cb-line)] pt-4 text-center text-xs text-[var(--cb-muted)]">
              <p>
                Already an approved Admin?{" "}
                <Link
                  href="/admin/login"
                  className="font-bold text-[var(--cb-primary)] hover:underline"
                >
                  Admin Sign In
                </Link>
              </p>
              <p>
                Looking for student signup?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[var(--cb-text)] hover:text-[var(--cb-primary)]"
                >
                  Student Registration
                </Link>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function AdminRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-transparent text-sm font-medium text-[var(--cb-muted)]">
          Loading Admin Registration...
        </div>
      }
    >
      <AdminRegisterContent />
    </Suspense>
  );
}

