"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { saveReferralCode } from "@/lib/referral";

export default function ReferralTracker() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const refParam = searchParams.get("ref");
    if (refParam) {
      saveReferralCode(refParam);
    }
  }, [searchParams]);

  return null;
}

