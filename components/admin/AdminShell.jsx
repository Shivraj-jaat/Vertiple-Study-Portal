"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Check,
  Clock,
  Copy,
  Database,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Receipt,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import CorbelThemeControls from "@/components/shared/CorbelThemeControls";
import { useAuth } from "@/context/AuthContext";
import { siteConfig } from "@/data/siteData";
import {
  hasAdminPermission,
  isApprovedAdmin,
  isPendingAdmin,
  isRevokedAdmin,
  isSuperAdmin,
} from "@/lib/rbac";

const sidebarLinks = [
  {
    label: "Dashboard Overview",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
    permission: null,
  },
  {
    label: "Manage Packages",
    href: "/admin/packages",
    icon: Package,
    exact: false,
    permission: "manage_packages",
  },
  {
    label: "Manage Courses & Videos",
    href: "/admin/courses",
    icon: BookOpen,
    exact: false,
    permission: "manage_courses",
  },
  {
    label: "Career Path Covers",
    href: "/admin/career-paths",
    icon: Briefcase,
    exact: false,
    permission: "manage_career_paths",
  },
  {
    label: "Mentors & Testimonials",
    href: "/admin/testimonials",
    icon: MessageSquareQuote,
    exact: false,
    permission: "manage_testimonials",
  },
  {
    label: "Orders & Revenue",
    href: "/admin/orders",
    icon: Receipt,
    exact: false,
    permission: "manage_orders",
  },
  {
    label: "Manage Admins",
    href: "/admin/users",
    icon: Users,
    exact: false,
    superAdminOnly: true,
  },
  {
    label: "Settings & Cloudinary",
    href: "/admin/settings",
    icon: Settings,
    exact: false,
    permission: "manage_settings",
  },
];

function getRequiredPermissionForPath(pathname) {
  if (!pathname) return null;
  if (pathname.startsWith("/admin/users")) return "super_admin_only";
  if (pathname.startsWith("/admin/packages")) return "manage_packages";
  if (pathname.startsWith("/admin/courses")) return "manage_courses";
  if (pathname.startsWith("/admin/career-paths")) return "manage_career_paths";
  if (pathname.startsWith("/admin/testimonials")) return "manage_testimonials";
  if (pathname.startsWith("/admin/orders")) return "manage_orders";
  if (pathname.startsWith("/admin/settings")) return "manage_settings";
  return null;
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    userProfile,
    loading,
    logout,
    refreshProfile,
    claimInitialSuperAdmin,
    registerProtectedMount,
  } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [claimingSuper, setClaimingSuper] = useState(false);

  const isAdminAuthRoute =
    pathname === "/admin/login" || pathname === "/admin/register";

  useEffect(() => {
    if (isAdminAuthRoute) return undefined;
    return registerProtectedMount();
  }, [isAdminAuthRoute, registerProtectedMount]);

  useEffect(() => {
    if (isAdminAuthRoute) return;
    if (!loading && !user) {
      router.replace(
        `/admin/login?redirect=${encodeURIComponent(pathname || "/admin")}`
      );
    }
  }, [isAdminAuthRoute, loading, user, pathname, router]);

  if (isAdminAuthRoute) {
    return children;
  }

  if (loading || !user || !userProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent text-sm font-medium text-[var(--cb-muted)]">
        Verifying admin access...
      </div>
    );
  }

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshProfile();
    } finally {
      setRefreshing(false);
    }
  };

  if (isPendingAdmin(userProfile)) {
    const isLegacyPreRbacAdmin =
      userProfile.role === "admin" &&
      userProfile.status === undefined &&
      userProfile.isApproved === undefined;

    const handleClaimSuperAdmin = async () => {
      setClaimingSuper(true);
      try {
        await claimInitialSuperAdmin();
      } finally {
        setClaimingSuper(false);
      }
    };

    return (
      <div className="relative flex min-h-screen items-center justify-center bg-transparent px-4 py-12 text-[var(--cb-text)]">
        <div className="fixed right-4 top-4 z-40">
          <CorbelThemeControls compact />
        </div>
        <div className="cb-pane-float relative w-full max-w-lg p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--cb-warn-soft)] text-[var(--cb-warn)] ring-1 ring-[var(--cb-line)]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[var(--cb-text)]">
                Pending Super Admin Approval
              </h1>
              <p className="text-xs text-[var(--cb-muted)]">
                Signed in as {userProfile?.email || user.email}
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[var(--cb-muted)]">
            Your admin account is registered with{" "}
            <code className="rounded bg-[var(--cb-warn-soft)] px-1.5 py-0.5 font-mono text-[var(--cb-warn)]">
              role: &quot;admin&quot;
            </code>{" "}
            and is waiting for Super Admin approval before you can open the
            Admin CMS.
          </p>

          {isLegacyPreRbacAdmin && (
            <div className="cb-well mt-4 p-4 text-xs text-[var(--cb-text)]">
              <p className="font-bold">Initial Super Admin Setup</p>
              <p className="mt-1 leading-relaxed text-[var(--cb-muted)]">
                If this is the primary owner account, you can claim initial
                Super Admin access now (or set <code>SUPER_ADMIN_EMAIL</code> in{" "}
                <code>.env.local</code>).
              </p>
              <button
                type="button"
                disabled={claimingSuper}
                onClick={handleClaimSuperAdmin}
                className="cb-btn cb-btn-primary mt-3 px-3.5 py-2 text-xs font-bold disabled:opacity-60"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>
                  {claimingSuper ? "Activating..." : "Claim Initial Super Admin"}
                </span>
              </button>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="cb-btn cb-btn-primary flex-1 px-4 py-2.5 text-sm font-bold disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>
                {refreshing ? "Checking..." : "Check Approval Status"}
              </span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/admin/login");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--cb-down)] hover:brightness-105"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isRevokedAdmin(userProfile)) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-transparent px-4 py-12 text-[var(--cb-text)]">
        <div className="fixed right-4 top-4 z-40">
          <CorbelThemeControls compact />
        </div>
        <div className="cb-pane-float relative w-full max-w-lg p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--cb-down-soft)] text-[var(--cb-down)] ring-1 ring-[var(--cb-line)]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[var(--cb-text)]">
                Admin Access{" "}
                {userProfile.status === "rejected" ? "Rejected" : "Revoked"}
              </h1>
              <p className="text-xs text-[var(--cb-muted)]">
                {userProfile?.email || user.email}
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-[var(--cb-muted)]">
            This admin account does not have active approval from the Super
            Admin.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/admin/login");
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--cb-down)] hover:brightness-105"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isApprovedAdmin(userProfile)) {
    const handleCopyUid = () => {
      if (typeof navigator !== "undefined" && user?.uid) {
        navigator.clipboard?.writeText(user.uid);
        setCopiedUid(true);
        setTimeout(() => setCopiedUid(false), 2000);
      }
    };

    return (
      <div className="relative flex min-h-screen items-center justify-center bg-transparent px-4 py-12 text-[var(--cb-text)]">
        <div className="fixed right-4 top-4 z-40">
          <CorbelThemeControls compact />
        </div>
        <div className="cb-pane-float relative w-full max-w-lg p-7 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--cb-warn-soft)] text-[var(--cb-warn)] ring-1 ring-[var(--cb-line)]">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[var(--cb-text)]">
                Admin Access Required
              </h1>
              <p className="text-xs text-[var(--cb-muted)]">
                Signed in as {userProfile?.email || user.email} (
                {userProfile?.role || "user"})
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[var(--cb-muted)]">
            Regular user accounts cannot access the Admin CMS. Sign in via the{" "}
            <Link
              href="/admin/login"
              className="font-bold text-[var(--cb-primary)] underline"
            >
              Admin Portal (/admin/login)
            </Link>{" "}
            or set your email in{" "}
            <code className="rounded bg-[var(--cb-well)] px-1.5 py-0.5 font-mono text-[var(--cb-primary)]">
              SUPER_ADMIN_EMAIL
            </code>
            .
          </p>

          <div className="cb-well mt-4 space-y-3 p-4 text-xs text-[var(--cb-muted)]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--cb-text)]">
                <Database className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
                User UID:
              </span>
              <button
                type="button"
                onClick={handleCopyUid}
                className="cb-btn cb-btn-ghost px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--cb-primary)]"
              >
                {copiedUid ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--cb-up)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    {user.uid}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={refreshing}
              className="cb-btn cb-btn-primary flex-1 px-4 py-2.5 text-sm font-bold disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              <span>{refreshing ? "Checking..." : "Refresh Role"}</span>
            </button>

            <Link
              href="/dashboard"
              className="cb-btn cb-btn-ghost px-4 py-2.5 text-sm font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Student Dashboard</span>
            </Link>

            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/admin/login");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-down-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--cb-down)] hover:brightness-105"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const superAdmin = isSuperAdmin(userProfile);
  const visibleSidebarLinks = sidebarLinks.filter((item) => {
    if (item.superAdminOnly) return superAdmin;
    return hasAdminPermission(userProfile, item.permission);
  });

  const requiredPerm = getRequiredPermissionForPath(pathname);
  const hasRouteAccess =
    requiredPerm === "super_admin_only"
      ? superAdmin
      : hasAdminPermission(userProfile, requiredPerm);

  const isLinkActive = (item) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  const activeNav =
    visibleSidebarLinks.find((item) => isLinkActive(item)) ||
    visibleSidebarLinks[0] ||
    sidebarLinks[0];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <Link href="/admin" className="flex items-center gap-3 px-2 py-1">
          <div className="h-9 w-9 overflow-hidden rounded-xl shadow-xs ring-1 ring-[var(--cb-line)]">
            <Image
              src={siteConfig.logo}
              alt={siteConfig.brandName}
              width={36}
              height={36}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-[var(--cb-text)]">
              {siteConfig.brandName}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--cb-primary)]">
              <Sparkles className="h-3 w-3 text-[var(--cb-warn)]" />
              {superAdmin ? "Super Admin CMS" : "Owner CMS"}
            </span>
          </div>
        </Link>

        <nav className="mt-8 space-y-1.5" aria-label="Admin Navigation">
          {visibleSidebarLinks.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`group flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? "bg-[var(--cb-well)] text-[var(--cb-primary)] ring-1 ring-[var(--cb-line)]"
                    : "text-[var(--cb-muted)] hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active
                      ? "text-[var(--cb-primary)]"
                      : "text-[var(--cb-muted)] group-hover:text-[var(--cb-primary)]"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2.5 border-t border-[var(--cb-line)] pt-5">
        <Link
          href="/dashboard"
          className="cb-btn cb-btn-ghost w-full justify-between px-3.5 py-2.5 text-xs"
        >
          <span>Student Dashboard</span>
          <GraduationCap className="h-3.5 w-3.5 text-[var(--cb-warn)]" />
        </Link>

        <Link
          href="/"
          className="cb-btn cb-btn-ghost w-full justify-between px-3.5 py-2.5 text-xs"
        >
          <span>View Live Homepage</span>
          <ExternalLink className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
        </Link>

        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace("/admin/login");
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--cb-line)] bg-[var(--cb-glass-2)] px-3.5 py-2.5 text-xs font-semibold text-[var(--cb-muted)] transition-colors hover:border-[var(--cb-down)] hover:bg-[var(--cb-down-soft)] hover:text-[var(--cb-down)]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-transparent text-[var(--cb-text)]">
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-[var(--cb-line)] bg-[var(--cb-float)] backdrop-blur-2xl lg:block">
        {SidebarContent}
      </aside>

      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] overflow-y-auto border-r border-[var(--cb-line)] bg-[var(--cb-float)] shadow-2xl backdrop-blur-2xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close admin sidebar"
              className="cb-btn cb-btn-ghost absolute right-3 top-3 h-11 w-11 p-0"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[var(--cb-line)] bg-[var(--cb-float)] px-4 backdrop-blur-2xl sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin sidebar"
              className="cb-btn cb-btn-ghost h-11 w-11 shrink-0 p-0 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[var(--cb-text)]">
                {activeNav.label}
              </p>
              <p className="hidden text-xs text-[var(--cb-muted)] sm:block">
                {superAdmin
                  ? "Super Admin Control • Full Access & Admin Approvals"
                  : "Approved Admin • Cloud Firestore Synced"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <CorbelThemeControls compact />

            <span
              className={`hidden items-center gap-2 text-xs font-semibold sm:inline-flex ${
                superAdmin ? "text-[var(--cb-primary)]" : "text-[var(--cb-up)]"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  superAdmin ? "bg-[var(--cb-primary)]" : "bg-[var(--cb-up)]"
                }`}
              />
              {superAdmin ? "Super Admin" : "Admin"}:{" "}
              {userProfile?.name || "Owner"}
            </span>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-clip p-4 sm:p-6 lg:p-8">
          {hasRouteAccess ? (
            children
          ) : (
            <div className="cb-pane p-10 text-center">
              <ShieldAlert className="mx-auto h-10 w-10 text-[var(--cb-warn)]" />
              <h2 className="mt-3 text-xl font-extrabold text-[var(--cb-text)]">
                Section Permission Required
              </h2>
              <p className="mt-1.5 text-sm text-[var(--cb-muted)]">
                Your Admin account does not currently have permission for{" "}
                <code>{requiredPerm}</code>. Ask the Super Admin to enable it in{" "}
                <strong>Manage Admins</strong>.
              </p>
              <Link
                href="/admin"
                className="cb-btn cb-btn-ink mt-5 px-5 py-2.5 text-xs font-bold"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Admin Overview</span>
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
