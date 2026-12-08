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
          <div className="h-9 w-9 overflow-hidden rounded-xl shadow-xs ring-1 ring-slate-200">
            <Image
              src={siteConfig.logo}
              alt={siteConfig.brandName}
              width={36}
              height={36}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-slate-900">
              {siteConfig.brandName}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600">
              <Sparkles className="h-3 w-3 text-amber-500" />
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
                className={`group flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${active
                  ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active
                    ? "text-indigo-600"
                    : "text-indigo-500/80 group-hover:text-indigo-600"
                    }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2.5 border-t border-slate-200/80 pt-5">
        {isApprovedAdmin(userProfile) && (
          <Link
            href="/admin"
            className="flex w-full items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-bold text-amber-800 transition-colors hover:bg-amber-100"
          >
            <span>Owner Admin CMS</span>
            <ShieldCheck className="h-3.5 w-3.5 text-amber-600" />
          </Link>
        )}

        <Link
          href="/#packages"
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700"
        >
          <span>Browse Packages</span>
          <Compass className="h-3.5 w-3.5 text-indigo-600" />
        </Link>

        <button
          type="button"
          onClick={async () => {
            await logout();
            router.replace("/login");
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900">
      <aside className="sticky top-0 hidden h-screen w-68 shrink-0 border-r border-slate-200/90 bg-white shadow-[1px_0_16px_rgba(15,23,42,0.03)] lg:block">
        {SidebarContent}
      </aside>

      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close sidebar"
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open student menu"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900 sm:text-base">
                {activeNav.label}
              </p>
              <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Welcome back, {userProfile?.name || user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {primaryPackage ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>{primaryPackage.name}</span>
              </span>
            ) : (
              <Link
                href="/#packages"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 hover:bg-amber-100"
              >
                <span>Free Plan • Upgrade</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
            )}

            <Link
              href="/dashboard/profile"
              className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:inline-flex"
            >
              <User className="h-3.5 w-3.5 text-indigo-600" />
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
