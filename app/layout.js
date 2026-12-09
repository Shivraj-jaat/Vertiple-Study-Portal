import { Suspense } from "react";
import { Urbanist, Geist_Mono } from "next/font/google";
import ReferralTracker from "@/components/auth/ReferralTracker";
import { AuthProvider } from "@/context/AuthContext";
import { CorbelThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "vertiple.co — Learn Digital Skills. Build a Life That Pays.",
  description:
    "Master high-income digital skills, join the creator economy, and build scalable online income streams with structured mentorship at vertiple.co.",
  icons: {
    icon: "/logo.png",
  },
};

const themeInitScript = `(() => {
  try {
    const t = localStorage.getItem("vertiple-cb-theme");
    const p = localStorage.getItem("vertiple-cb-palette");
    document.documentElement.setAttribute("data-theme", t === "dark" ? "dark" : "light");
    document.documentElement.setAttribute("data-palette", ["pastel","mono","ocean","sage"].includes(p) ? p : "pastel");
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const nav = window.performance && window.performance.getEntriesByType && window.performance.getEntriesByType("navigation")[0];
    if ((nav && nav.type === "reload") || !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  } catch (e) {}
})();`;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-palette="pastel"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${urbanist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link
          rel="preconnect"
          href="https://res.cloudinary.com"
          crossOrigin="anonymous"
        />
        <link
          rel="preconnect"
          href="https://firestore.googleapis.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://checkout.razorpay.com" />
      </head>
      <body className="relative min-h-full flex flex-col bg-[var(--cb-bg)] text-[var(--cb-text)] selection:bg-[var(--cb-primary)]/20 selection:text-[var(--cb-text)]">
        {/* Ambient Corbel Mesh Layer (Fixed & Non-Interactive) */}
        <div className="cb-mesh" aria-hidden="true">
          <div className="cb-mesh-orb" />
        </div>

        <CorbelThemeProvider>
          <AuthProvider>
            <Suspense fallback={null}>
              <ReferralTracker />
            </Suspense>
            <div className="relative z-10 flex min-h-full flex-1 flex-col">
              {children}
            </div>
          </AuthProvider>
        </CorbelThemeProvider>
      </body>
    </html>
  );
}
