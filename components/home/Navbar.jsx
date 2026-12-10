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
import CorbelThemeControls from "@/components/shared/CorbelThemeControls";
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
  onSelectPackage,
}) {
  const { user, userProfile, loading, logout } = useAuth();
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobilePackagesOpen, setMobilePackagesOpen] = useState(true);
  const dropdownRef = useRef(null);
  const mobileMenuBtnRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMegaMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMegaMenuOpen(false);
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          mobileMenuBtnRef.current?.focus();
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const handlePackageNavigate = (categoryId, pkgId = null) => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    if (onSelectCategory) {
      onSelectCategory(categoryId);
    }
    if (pkgId && onSelectPackage) {
      onSelectPackage(pkgId, categoryId);
    }
    const target =
      (pkgId && document.getElementById(`pkg-${pkgId}`)) ||
      document.getElementById("packages");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--cb-line)] bg-[var(--cb-float)] backdrop-blur-2xl">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#"
          className="group flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cb-primary)] focus-visible:ring-offset-2"
          aria-label={`${siteConfig.brandName} home`}
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-[var(--cb-line)] shadow-sm transition-transform duration-200 group-hover:scale-105">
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
            <span className="text-lg font-extrabold tracking-tight text-[var(--cb-text)]">
              {siteConfig.brandName}
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-[var(--cb-primary)] sm:block">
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
            onBlur={(e) => {
              if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.relatedTarget)
              ) {
                setMegaMenuOpen(false);
              }
            }}
          >
            <button
              type="button"
              onClick={() => setMegaMenuOpen((prev) => !prev)}
              aria-expanded={megaMenuOpen}
              aria-controls="packages-mega-menu"
              className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-[var(--cb-muted)] transition-colors hover:text-[var(--cb-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cb-primary)]"
            >
              <span>Packages</span>
              <ChevronDown
                className={`h-4 w-4 text-[var(--cb-muted)] transition-transform duration-200 ${
                  megaMenuOpen ? "rotate-180 text-[var(--cb-primary)]" : ""
                }`}
              />
            </button>

            {megaMenuOpen && (
              <div
                id="packages-mega-menu"
                className="absolute left-1/2 top-full w-[min(680px,calc(100vw-2rem))] -translate-x-1/2 pt-3"
              >
                <div className="cb-pane-float overflow-hidden p-5">
                  <div className="grid grid-cols-2 gap-6 divide-x divide-[var(--cb-line)]">
                    {packageCategories.map((category, idx) => (
                      <div
                        key={category.id}
                        className={idx > 0 ? "pl-6" : ""}
                      >
                        <button
                          type="button"
                          onClick={() => handlePackageNavigate(category.id)}
                          className="group mb-3 flex w-full items-start justify-between text-left"
                        >
                          <div>
                            <div className="flex items-center gap-2 text-sm font-bold text-[var(--cb-text)] group-hover:text-[var(--cb-primary)]">
                              {idx === 0 ? (
                                <Layers className="h-4 w-4 text-[var(--cb-primary)]" />
                              ) : (
                                <TrendingUp className="h-4 w-4 text-[var(--cb-warn)]" />
                              )}
                              <span>{category.label}</span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[var(--cb-muted)]">
                              {category.shortDesc}
                            </p>
                          </div>
                          <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cb-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--cb-primary)]" />
                        </button>

                        <div className="divide-y divide-[var(--cb-line)] border-t border-[var(--cb-line)] pt-2">
                          {category.packages.map((pkg) => (
                            <button
                              key={pkg.id}
                              type="button"
                              onClick={() =>
                                handlePackageNavigate(category.id, pkg.id)
                              }
                              className="flex w-full items-center justify-between py-2.5 text-left transition-colors hover:text-[var(--cb-primary)]"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-[var(--cb-text)]">
                                  {pkg.name}
                                </span>
                                {pkg.popular && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--cb-warn)]">
                                    • Popular
                                  </span>
                                )}
                              </div>
                              <span className="cb-tabular text-xs font-bold text-[var(--cb-primary)]">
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
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-[var(--cb-muted)] transition-colors hover:bg-[var(--cb-well)] hover:text-[var(--cb-text)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <CorbelThemeControls />
          {loading ? (
            <div
              aria-label="Checking session"
              className="flex items-center gap-2"
            >
              <div className="skeleton-shimmer h-9 w-28 rounded-full border border-[var(--cb-line)]" />
              <div className="skeleton-shimmer h-9 w-20 rounded-full border border-[var(--cb-line)]" />
            </div>
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="cb-btn cb-btn-ink gap-2 px-4 py-2 text-xs"
              >
                <UserCheck className="h-4 w-4 text-[var(--cb-up)]" />
                <span className="max-w-[130px] truncate">
                  {userProfile?.name || "Dashboard"}
                </span>
              </Link>
              {isApprovedAdmin(userProfile) && (
                <Link
                  href="/admin"
                  className="px-2.5 py-2 text-xs font-bold text-[var(--cb-warn)] hover:underline"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                className="cb-btn cb-btn-ghost gap-1.5 px-3.5 py-2 text-xs"
              >
                <LogOut className="h-3.5 w-3.5 text-[var(--cb-down)]" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="cb-btn cb-btn-ghost gap-2 px-4 py-2 text-sm"
              >
                <LogIn className="h-4 w-4 text-[var(--cb-primary)]" />
                <span>Login</span>
              </Link>
              <Link
                href="/register"
                className="cb-btn cb-btn-ink group gap-2 px-4 py-2 text-sm"
              >
                <span>Register Now</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Controls + Menu Button */}
        <div className="flex items-center gap-2 lg:hidden">
          <CorbelThemeControls compact />
          <button
            ref={mobileMenuBtnRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="cb-btn cb-btn-ghost h-11 w-11 p-0"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-18 z-40 bg-black/35 backdrop-blur-xs lg:hidden"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="relative z-50 max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-[var(--cb-line)] bg-[var(--cb-float)] px-4 pb-6 pt-4 shadow-xl backdrop-blur-2xl lg:hidden"
          >
            <div className="space-y-3">
              <div className="border-b border-[var(--cb-line)] pb-3">
                <button
                  type="button"
                  onClick={() => setMobilePackagesOpen((prev) => !prev)}
                  className="flex min-h-[44px] w-full items-center justify-between text-sm font-bold text-[var(--cb-text)]"
                >
                  <span>Packages</span>
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--cb-muted)] transition-transform ${
                      mobilePackagesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {mobilePackagesOpen && (
                  <div className="mt-1 divide-y divide-[var(--cb-line)]">
                    {packageCategories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => handlePackageNavigate(category.id)}
                        className="flex min-h-[44px] w-full items-center justify-between py-2.5 text-left text-sm font-medium text-[var(--cb-text)] hover:text-[var(--cb-primary)]"
                      >
                        <span>{category.label}</span>
                        <ArrowRight className="h-4 w-4 text-[var(--cb-primary)]" />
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
                    className="flex min-h-[44px] items-center rounded-xl px-2 py-2.5 text-sm font-semibold text-[var(--cb-muted)] hover:text-[var(--cb-text)]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              {loading ? (
                <div className="grid grid-cols-2 gap-3 border-t border-[var(--cb-line)] pt-3">
                  <div className="skeleton-shimmer h-10 rounded-full border border-[var(--cb-line)]" />
                  <div className="skeleton-shimmer h-10 rounded-full border border-[var(--cb-line)]" />
                </div>
              ) : user ? (
                <div className="space-y-2 border-t border-[var(--cb-line)] pt-3">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="cb-btn cb-btn-ink w-full justify-between px-4 py-2.5 text-sm"
                  >
                    <span>My Learning Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {isApprovedAdmin(userProfile) && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full py-2 text-center text-xs font-bold text-[var(--cb-warn)] hover:underline"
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
                    className="cb-btn cb-btn-ghost w-full py-2.5 text-sm"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="cb-btn cb-btn-ghost py-2.5 text-center text-sm"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="cb-btn cb-btn-ink py-2.5 text-center text-sm"
                  >
                    Register Now
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </header>
  );
}
