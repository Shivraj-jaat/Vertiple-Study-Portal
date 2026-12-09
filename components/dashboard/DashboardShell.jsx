"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Compass,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import CorbelThemeControls from "@/components/shared/CorbelThemeControls";
import { ProtectedRoute, useAuth } from "@/context/AuthContext";
import { siteConfig } from "@/data/siteData";
import { getPurchasedPackageDetails } from "@/lib/lmsHelpers";
import { isApprovedAdmin } from "@/lib/rbac";
import { useCmsStore } from "@/lib/useCmsStore";

const studentLinks = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "My Courses",
    href: "/dashboard/courses",
    icon: BookOpen,
    exact: false,
  },
  {
    label: "Profile & Purchases",
    href: "/dashboard/profile",
    icon: User,
    exact: false,
  },
];

function DashboardShellInner({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userProfile, logout } = useAuth();
  const { data } = useCmsStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activePackages = getPurchasedPackageDetails(
    userProfile,
    data.packageCategories
  );
  const primaryPackage = activePackages[activePackages.length - 1] || null;

  const isLinkActive = (item) => {
    if (item.exact) return pathname === item.href;
    return pathname.startsWith(item.href);
  };

  const activeNav =
    studentLinks.find((item) => isLinkActive(item)) || studentLinks[0];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <Link href="/" className="flex items-center gap-3 px-2 py-1">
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
              Learning Portal
            </span>
          </div>
        </Link>

        <nav className="mt-8 space-y-1.5" aria-label="Student Navigation">
          {studentLinks.map((item) => {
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
        {isApprovedAdmin(userProfile) && (
          <Link
            href="/admin"
            className="flex w-full items-center justify-between rounded-xl border border-[var(--cb-line)] bg-[var(--cb-warn-soft)] px-3.5 py-2.5 text-xs font-bold text-[var(--cb-warn)] transition-colors hover:brightness-105"
          >
            <span>Owner Admin CMS</span>
            <ShieldCheck className="h-3.5 w-3.5" />
          </Link>
        )}

        <Link
          href="/#packages"
          className="cb-btn cb-btn-ghost w-full justify-between px-3.5 py-2.5 text-xs"
        >
          <span>Browse Packages</span>
          <Compass className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
        </Link>

        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace("/login");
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
              aria-label="Close sidebar"
              className="cb-btn cb-btn-ghost absolute right-3 top-3 h-11 w-11 p-0"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-[var(--cb-line)] bg-[var(--cb-float)] px-4 backdrop-blur-2xl sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open student menu"
              className="cb-btn cb-btn-ghost h-11 w-11 shrink-0 p-0 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[var(--cb-text)] sm:text-base">
                {activeNav.label}
              </p>
              <p className="hidden text-[11px] font-medium text-[var(--cb-muted)] sm:block">
                Welcome back, {userProfile?.name || user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <CorbelThemeControls compact />

            {primaryPackage ? (
              <span className="cb-badge cb-badge-primary hidden sm:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-[var(--cb-warn)]" />
                <span>{primaryPackage.name}</span>
              </span>
            ) : (
              <Link
                href="/#packages"
                className="cb-badge cb-badge-warn hidden hover:brightness-105 sm:inline-flex"
              >
                <span>Free Plan • Upgrade</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            )}

            <Link
              href="/dashboard/profile"
              className="cb-btn cb-btn-ghost hidden px-3 py-1.5 text-xs sm:inline-flex"
            >
              <User className="h-3.5 w-3.5 text-[var(--cb-primary)]" />
              <span className="max-w-[120px] truncate">
                {userProfile?.name || "Student"}
              </span>
            </Link>
          </div>
        </header>

        <main className="min-w-0 flex-1 overflow-x-clip p-4 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardShell({ children }) {
  return (
    <ProtectedRoute>
      <DashboardShellInner>{children}</DashboardShellInner>
    </ProtectedRoute>
  );
}
