"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Layers,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  TrendingUp,
  UserCheck,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { isApprovedAdmin } from "@/lib/rbac";
import {
  navLinks,
  packageCategories as defaultPackageCategories,
  siteConfig,
} from "@/data/siteData";

export default function Navbar({
  packageCategories = defaultPackageCategories,
  onSelectCategory,
}) {
  const { user, userProfile, loading, logout } = useAuth();
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePackagesOpen, setMobilePackagesOpen] = useState(true);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMegaMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMegaMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handlePackageNavigate = (categoryId) => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    if (onSelectCategory) {
      onSelectCategory(categoryId);
    }
    const target = document.getElementById("packages");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-indigo-200/60 bg-white/80 shadow-[0_4px_24px_rgba(79,70,229,0.05)] backdrop-blur-xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label={`${siteConfig.brandName} home`}
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-xl shadow-sm ring-1 ring-slate-200 transition-transform duration-200 group-hover:scale-105">
            <Image
              src={siteConfig.logo}
              alt={`${siteConfig.brandName} logo`}
              width={36}
              height={36}
              className="h-full w-full object-cover"
              priority
              fetchPriority="high"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {siteConfig.brandName}
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-indigo-600 sm:block">
              Skill &amp; Creator Hub
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setMegaMenuOpen(true)}
            onMouseLeave={() => setMegaMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMegaMenuOpen((prev) => !prev)}
              aria-expanded={megaMenuOpen}
              className="flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-indigo-700"
            >
              <span>Packages</span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                  megaMenuOpen ? "rotate-180 text-indigo-600" : ""
                }`}
              />
            </button>

            {megaMenuOpen && (
              <div className="absolute left-1/2 top-full w-[min(680px,calc(100vw-2rem))] -translate-x-1/2 pt-3">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/98 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur-2xl">
                  <div className="grid grid-cols-2 gap-5">
                    {packageCategories.map((category, idx) => (
                      <div
                        key={category.id}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4"
                      >
                        <button
                          type="button"
                          onClick={() => handlePackageNavigate(category.id)}
                          className="group mb-3 flex w-full items-start justify-between text-left"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-indigo-600">
                              {idx === 0 ? (
                                <Layers className="h-4 w-4 text-indigo-600" />
                              ) : (
                                <TrendingUp className="h-4 w-4 text-amber-600" />
                              )}
                              <span>{category.label}</span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                              {category.shortDesc}
                            </p>
                          </div>
                          <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                        </button>

                        <div className="space-y-1.5 border-t border-slate-200/80 pt-3">
                          {category.packages.map((pkg) => (
                            <button
                              key={pkg.id}
                              type="button"
                              onClick={() => handlePackageNavigate(category.id)}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white hover:shadow-xs"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-slate-700">
                                  {pkg.name}
                                </span>
                                {pkg.popular && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700 ring-1 ring-amber-200">
                                    <Sparkles className="h-2.5 w-2.5" />
                                    Popular
                                  </span>
                                )}
                              </div>
                              <span className="text-xs font-bold text-indigo-600">
                                {pkg.price}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-3 lg:flex">
          {loading ? (
            <div
              aria-label="Checking session"
              className="flex items-center gap-2"
            >
              <div className="h-9 w-28 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
              <div className="h-9 w-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
            </div>
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-xs font-bold text-white shadow-sm shadow-indigo-600/20 hover:brightness-110"
              >
                <UserCheck className="h-4 w-4 text-emerald-300" />
                <span className="max-w-[130px] truncate">
                  {userProfile?.name || "Dashboard"}
                </span>
              </Link>
              {isApprovedAdmin(userProfile) && (
                <Link
                  href="/admin"
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 hover:bg-amber-100"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                <LogOut className="h-3.5 w-3.5 text-rose-500" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-2xs transition-all hover:border-indigo-300 hover:bg-indigo-50/40 hover:text-indigo-700"
              >
                <LogIn className="h-4 w-4 text-indigo-600" />
                <span>Login</span>
              </Link>
              <Link
                href="/register"
                className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-indigo-600/25 hover:brightness-110"
              >
                <span>Register Now</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-slate-200 bg-white/98 px-4 pb-6 pt-4 shadow-xl backdrop-blur-2xl lg:hidden">
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <button
                type="button"
                onClick={() => setMobilePackagesOpen((prev) => !prev)}
                className="flex min-h-[44px] w-full items-center justify-between text-sm font-bold text-slate-900"
              >
                <span>Packages</span>
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform ${
                    mobilePackagesOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {mobilePackagesOpen && (
                <div className="mt-2 space-y-2 border-t border-slate-200 pt-3">
                  {packageCategories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => handlePackageNavigate(category.id)}
                      className="flex min-h-[44px] w-full items-center justify-between rounded-lg bg-white px-3 py-2 text-left text-sm font-medium text-slate-700 ring-1 ring-slate-200/70 hover:bg-indigo-50/50"
                    >
                      <span>{category.label}</span>
                      <ArrowRight className="h-4 w-4 text-indigo-600" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-3">
                <div className="h-10 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
                <div className="h-10 animate-pulse rounded-xl border border-slate-200 bg-slate-100" />
              </div>
            ) : user ? (
              <div className="space-y-2 border-t border-slate-200 pt-3">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-3.5 py-2.5 text-sm font-bold text-white"
                >
                  <span>My Learning Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {isApprovedAdmin(userProfile) && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full rounded-xl border border-amber-200 bg-amber-50 py-2 text-center text-xs font-bold text-amber-700"
                  >
                    Open Owner Admin CMS
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white py-2.5 text-center text-sm font-semibold text-slate-700"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Register Now
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
