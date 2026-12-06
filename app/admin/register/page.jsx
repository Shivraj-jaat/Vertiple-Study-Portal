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
    <div className="relative flex min-h-screen items-center justify-center bg-[#FAFAFF] px-4 py-12 text-slate-900">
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
              Firebase keys are missing in <code>.env.local</code>.
            </span>
          </div>
        )}

        {loading || (user && !userProfile) ? (
          <div className="mt-8 flex flex-col items-center justify-center py-8 text-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            <p className="mt-3 text-sm font-medium text-slate-500">
              Verifying session...
            </p>
          </div>
        ) : user && userProfile && pending ? (
          <div className="mt-7 space-y-5">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-center gap-2.5 text-sm font-extrabold text-amber-900">
                <Clock className="h-5 w-5 text-amber-600" />
                <span>Admin Request Submitted — Pending Approval</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-amber-800">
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
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-bold text-white"
              >
                <span>Go to Admin Login</span>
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
        ) : user && userProfile && approved ? (
          <div className="mt-7 space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
              Signed in as approved{" "}
              <strong>
                {userProfile.role === "super_admin" ? "Super Admin" : "Admin"}
              </strong>{" "}
              ({userProfile.email}).
            </div>
            <Link
              href="/admin"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3 text-sm font-bold text-white"
            >
              <span>Open Admin Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={logout}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Sign Out
            </button>
          </div>
        ) : user && userProfile ? (
          <div className="mt-7 space-y-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
              Currently signed in as <strong>{userProfile.email}</strong> (
              {userProfile.role}). Sign out first to register a new Admin
              account.
            </div>
            <button
              type="button"
              onClick={logout}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-[11px] font-bold text-purple-700 ring-1 ring-purple-200">
                <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                Team &amp; Admin Registration
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
                Request Admin Access
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                New admin accounts start in <strong>Pending</strong> status and
                require Super Admin approval before dashboard access is granted.
              </p>
            </div>

            {error && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleAdminRegister} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Work Email *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="team@vertiple.co"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Role / Team Note (Optional)
                </label>
                <div className="relative">
                  <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={adminNote}
                    onChange={(e) => setAdminNote(e.target.value)}
                    placeholder="e.g. Course Content Manager"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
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
                <span>
                  {submitting ? "Submitting Request..." : "Register as Admin"}
                </span>
                <ArrowRight className="h-4 w-4" />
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
              onClick={handleGoogleAdminRegister}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              <GoogleGlyph />
              <span>Request Access with Google</span>
            </button>

            <div className="mt-6 space-y-2 border-t border-slate-200/80 pt-4 text-center text-xs text-slate-500">
              <p>
                Already an approved Admin?{" "}
                <Link
                  href="/admin/login"
                  className="font-bold text-indigo-600 hover:text-indigo-700"
                >
                  Admin Sign In
                </Link>
              </p>
              <p>
                Looking for student signup?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-slate-700 hover:text-indigo-600"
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
        <div className="flex min-h-screen items-center justify-center bg-[#FAFAFF] text-sm font-medium text-slate-500">
          Loading Admin Registration...
        </div>
      }
    >
      <AdminRegisterContent />
    </Suspense>
  );
}

