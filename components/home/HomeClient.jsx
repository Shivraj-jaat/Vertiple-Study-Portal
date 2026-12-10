"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Navbar from "@/components/home/Navbar";

const CheckoutModal = dynamic(() => import("@/components/CheckoutModal"), {
  ssr: false,
});
import Hero from "@/components/home/Hero";
import MediaStrip from "@/components/home/MediaStrip";
import PackagesGrid from "@/components/home/PackagesGrid";
import SkillMarquee from "@/components/home/SkillMarquee";
import HowItWorks from "@/components/home/HowItWorks";
import CareerPaths from "@/components/home/CareerPaths";
import Testimonials from "@/components/home/Testimonials";
import FaqSection from "@/components/home/FaqSection";
import Footer from "@/components/home/Footer";
import { useAuth } from "@/context/AuthContext";
import { packageCategories as defaultPackageCategories } from "@/data/siteData";
import { useCmsStore } from "@/lib/useCmsStore";

export default function HomeClient() {
  const router = useRouter();
  const { user, userProfile, loading } = useAuth();
  const { data } = useCmsStore();

  const liveCategories =
    data.packageCategories?.length > 0
      ? data.packageCategories
      : defaultPackageCategories;

  const [selectedCategory, setSelectedCategory] = useState(
    liveCategories[0].id
  );
  const [highlightedPkgId, setHighlightedPkgId] = useState(null);
  const [checkoutPackage, setCheckoutPackage] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const nav = window.performance?.getEntriesByType?.("navigation")?.[0];
    if (nav?.type === "reload" || !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    if (loading || !user || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const checkoutId = params.get("checkout");
    if (!checkoutId) return;

    for (const cat of liveCategories) {
      const matched = (cat.packages || []).find((p) => p.id === checkoutId);
      if (matched) {
        setSelectedCategory(cat.id);
        if (!(userProfile?.purchasedPackages || []).includes(matched.id)) {
          setCheckoutPackage({ ...matched, categoryLabel: cat.label });
        }
        params.delete("checkout");
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ""}${window.location.hash}`;
        window.history.replaceState(null, "", nextUrl);
        break;
      }
    }
  }, [loading, user, userProfile, liveCategories]);

  const handleSelectPackage = (pkgId, categoryId) => {
    if (categoryId) setSelectedCategory(categoryId);
    setHighlightedPkgId(pkgId);
    setTimeout(() => setHighlightedPkgId(null), 2200);
  };

  const handleBuyPackage = (pkg) => {
    if (loading) return;
    if (!user) {
      const redirectTarget = `/?checkout=${encodeURIComponent(pkg.id)}#packages`;
      router.push(`/login?redirect=${encodeURIComponent(redirectTarget)}`);
      return;
    }
    setCheckoutPackage(pkg);
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col overflow-x-clip bg-transparent text-[var(--cb-text)]">
      <Navbar
        packageCategories={liveCategories}
        onSelectCategory={setSelectedCategory}
        onSelectPackage={handleSelectPackage}
      />

      <main className="min-w-0 flex-1 overflow-x-clip">
        <Hero courses={data.courses} />
        <MediaStrip />
        <PackagesGrid
          packageCategories={liveCategories}
          courses={data.courses}
          purchasedPackages={userProfile?.purchasedPackages || []}
          selectedCategory={selectedCategory}
          highlightedPkgId={highlightedPkgId}
          onSelectCategory={setSelectedCategory}
          onBuyPackage={handleBuyPackage}
        />
        <SkillMarquee />
        <HowItWorks />
        <CareerPaths careerPaths={data.careerPaths} />
        <Testimonials
          mentors={data.mentors}
          testimonials={data.testimonials}
        />
        <FaqSection />
      </main>

      <Footer packageCategories={liveCategories} />

      <CheckoutModal
        pkg={checkoutPackage}
        onClose={() => setCheckoutPackage(null)}
      />
    </div>
  );
}
