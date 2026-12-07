import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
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
  return (
    <footer
      id="contact"
      className="relative border-t border-indigo-100 bg-white pb-10 pt-16"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="min-w-0 lg:col-span-5">
            <a href="#" className="inline-flex max-w-full items-center gap-3">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl shadow-xs ring-1 ring-slate-200">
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
                <span className="text-xl font-extrabold tracking-tight text-slate-900">
                  {siteConfig.brandName}
                </span>
                <p className="text-xs font-medium text-slate-500">
                  {siteConfig.tagline}
                </p>
              </div>
            </a>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-600">
              {siteConfig.description}
            </p>

            {/* Socials & Email */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Mail className="h-4 w-4 text-indigo-600" />
                <span>{siteConfig.contact.email}</span>
              </a>

              <a
                href={siteConfig.contact.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="vertiple.co on Instagram"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
              >
                <InstagramIcon className="h-4 w-4 text-rose-500" />
                <span>Instagram</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
              </a>

              <a
                href={siteConfig.contact.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="vertiple.co on LinkedIn"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
              >
                <LinkedInIcon className="h-4 w-4 text-sky-600" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <a href="#packages" className="hover:text-indigo-600">
                  All Packages
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-indigo-600">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#career-paths" className="hover:text-indigo-600">
                  Career Paths
                </a>
              </li>
              <li>
                <a href="#testimonials" className="hover:text-indigo-600">
                  Mentors &amp; Stories
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-indigo-600">
                  FAQs
                </a>
              </li>
            </ul>
          </div>

          {/* Packages Column */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Skill Bundles
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              {packageCategories.flatMap((cat) =>
                cat.packages.map((pkg) => (
                  <li key={pkg.id}>
                    <a
                      href="#packages"
                      className="inline-flex items-center gap-2 hover:text-indigo-600"
                    >
                      <span>{pkg.name}</span>
                      <span className="text-xs font-semibold text-slate-400">
                        {pkg.price}
                      </span>
                    </a>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Support Column */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-indigo-600"
                >
                  Email Support
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-indigo-600"
                >
                  Instagram ({siteConfig.contact.instagram.handle})
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.contact.linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-indigo-600"
                >
                  LinkedIn Page
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            © {siteConfig.copyrightYear} {siteConfig.brandName}. All rights
            reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-center sm:justify-end">
            <span>Crafted for modern digital creators &amp; freelancers.</span>
            <Link
              href="/admin/login"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
