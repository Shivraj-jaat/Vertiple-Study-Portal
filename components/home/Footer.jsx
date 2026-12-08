"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Mail } from "lucide-react";
import {
  packageCategories as defaultPackageCategories,
  siteConfig,
} from "@/data/siteData";

function InstagramIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export default function Footer({
  packageCategories = defaultPackageCategories,
}) {
  const [openSections, setOpenSections] = useState({
    platform: true,
    bundles: false,
    connect: false,
  });

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allPackages = packageCategories.flatMap((cat) => cat.packages || []);

  return (
    <footer
      id="contact"
      className="relative box-border w-full max-w-full overflow-x-clip border-t border-indigo-100 bg-white pb-6 pt-8 md:pb-8 md:pt-12 lg:pt-14"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 md:gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Brand Column */}
          <div className="min-w-0 pb-4 md:pb-0 lg:col-span-5">
            <a href="#" className="inline-flex max-w-full items-center gap-2.5 sm:gap-3">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl shadow-xs ring-1 ring-slate-200 sm:h-10 sm:w-10">
                <Image
                  src={siteConfig.logo}
                  alt={`${siteConfig.brandName} logo`}
                  width={40}
                  height={40}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <span className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
                  {siteConfig.brandName}
                </span>
                <p className="truncate text-[11px] font-medium text-slate-500 sm:whitespace-normal sm:text-xs">
                  {siteConfig.tagline}
                </p>
              </div>
            </a>

            <p className="mt-2.5 max-w-md text-[13px] leading-snug text-slate-600 md:mt-4 md:text-sm md:leading-relaxed">
              {siteConfig.description}
            </p>

            {/* Socials & Email */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2 md:mt-5 md:gap-2.5">
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 sm:min-h-[38px] sm:gap-2 sm:px-3.5 sm:py-2"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-600 sm:h-4 sm:w-4" />
                <span className="truncate">{siteConfig.contact.email}</span>
              </a>

              <a
                href={siteConfig.contact.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="vertiple.co on Instagram"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 sm:min-h-[38px] sm:gap-2 sm:px-3.5 sm:py-2"
              >
                <InstagramIcon className="h-3.5 w-3.5 shrink-0 text-rose-500 sm:h-4 sm:w-4" />
                <span>Instagram</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </a>

              <a
                href={siteConfig.contact.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="vertiple.co on LinkedIn"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 sm:min-h-[38px] sm:gap-2 sm:px-3.5 sm:py-2"
              >
                <LinkedInIcon className="h-3.5 w-3.5 shrink-0 text-sky-600 sm:h-4 sm:w-4" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="min-w-0 border-t border-slate-200/80 md:border-t-0 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 md:text-sm">
              <span className="hidden md:block">Platform</span>
              <button
                type="button"
                onClick={() => toggleSection("platform")}
                aria-expanded={openSections.platform}
                aria-controls="footer-platform-links"
                className="flex min-h-[44px] w-full items-center justify-between gap-2 py-2 text-left md:hidden"
              >
                <span>Platform</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                    openSections.platform ? "rotate-180 text-indigo-600" : ""
                  }`}
                />
              </button>
            </h3>
            <ul
              id="footer-platform-links"
              className={`${
                openSections.platform ? "grid" : "hidden"
              } grid-cols-2 gap-x-4 gap-y-0.5 pb-2.5 text-[13px] text-slate-600 md:mt-3.5 md:block md:space-y-2 md:pb-0 md:text-sm`}
            >
              <li>
                <a
                  href="#packages"
                  className="inline-flex min-h-[38px] items-center py-1 transition-colors hover:text-indigo-600 md:min-h-0 md:py-0"
                >
                  All Packages
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-[38px] items-center py-1 transition-colors hover:text-indigo-600 md:min-h-0 md:py-0"
                >
                  How It Works
                </a>
              </li>
              <li>
                <a
                  href="#career-paths"
                  className="inline-flex min-h-[38px] items-center py-1 transition-colors hover:text-indigo-600 md:min-h-0 md:py-0"
                >
                  Career Paths
                </a>
              </li>
              <li>
                <a
                  href="#testimonials"
                  className="inline-flex min-h-[38px] items-center py-1 transition-colors hover:text-indigo-600 md:min-h-0 md:py-0"
                >
                  Mentors &amp; Stories
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="inline-flex min-h-[38px] items-center py-1 transition-colors hover:text-indigo-600 md:min-h-0 md:py-0"
                >
                  FAQs
                </a>
              </li>
            </ul>
          </div>

          {/* Packages Column */}
          <div className="min-w-0 border-t border-slate-200/80 md:border-t-0 lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 md:text-sm">
              <span className="hidden md:block">Skill Bundles</span>
              <button
                type="button"
                onClick={() => toggleSection("bundles")}
                aria-expanded={openSections.bundles}
                aria-controls="footer-bundle-links"
                className="flex min-h-[44px] w-full items-center justify-between gap-2 py-2 text-left md:hidden"
              >
                <span className="inline-flex items-center gap-2">
                  <span>Skill Bundles</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                    {allPackages.length}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                    openSections.bundles ? "rotate-180 text-indigo-600" : ""
                  }`}
                />
              </button>
            </h3>
            <ul
              id="footer-bundle-links"
              className={`${
                openSections.bundles ? "block" : "hidden"
              } space-y-0.5 pb-2.5 text-[13px] text-slate-600 md:mt-3.5 md:block md:space-y-2 md:pb-0 md:text-sm`}
            >
              {allPackages.map((pkg) => (
                <li key={pkg.id}>
                  <a
                    href="#packages"
                    className="flex min-h-[40px] items-center justify-between gap-2 py-1 transition-colors hover:text-indigo-600 md:inline-flex md:min-h-0 md:justify-start md:py-0"
                  >
                    <span className="truncate">{pkg.name}</span>
                    <span className="shrink-0 text-xs font-semibold text-slate-400">
                      {pkg.price}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Column */}
          <div className="min-w-0 border-t border-slate-200/80 md:border-t-0 lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 md:text-sm">
              <span className="hidden md:block">Connect</span>
              <button
                type="button"
                onClick={() => toggleSection("connect")}
                aria-expanded={openSections.connect}
                aria-controls="footer-connect-links"
                className="flex min-h-[44px] w-full items-center justify-between gap-2 py-2 text-left md:hidden"
              >
                <span>Connect</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                    openSections.connect ? "rotate-180 text-indigo-600" : ""
                  }`}
                />
              </button>
            </h3>
            <ul
              id="footer-connect-links"
              className={`${
                openSections.connect ? "block" : "hidden"
              } space-y-0.5 pb-2.5 text-[13px] text-slate-600 md:mt-3.5 md:block md:space-y-2 md:pb-0 md:text-sm`}
            >
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="inline-flex min-h-[40px] items-center py-1 transition-colors hover:text-indigo-600 md:min-h-0 md:py-0"
                >
                  Email Support
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center py-1 transition-colors hover:text-indigo-600 md:min-h-0 md:py-0"
                >
                  Instagram ({siteConfig.contact.instagram.handle})
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center py-1 transition-colors hover:text-indigo-600 md:min-h-0 md:py-0"
                >
                  LinkedIn Page
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-4 flex flex-col items-center justify-between gap-2.5 border-t border-slate-200 pt-4 text-xs text-slate-500 sm:flex-row sm:gap-3 md:mt-8 md:pt-6">
          <p className="text-center sm:text-left">
            © {siteConfig.copyrightYear} {siteConfig.brandName}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 text-center sm:justify-end sm:gap-3">
            <span>Crafted for modern digital creators &amp; freelancers.</span>
            <Link
              href="/admin/login"
              className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700 sm:min-h-[32px] sm:px-2.5"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
