import { packageCategories as defaultPackageCategories } from "@/data/siteData";
import { flattenAllPackages, parseInrValue } from "@/lib/cmsHelpers";
import { adminDb } from "@/lib/firebaseAdmin";

export function computeGstInclusiveBreakdown(totalAmountInr) {
  const amount = Math.max(0, Math.round(Number(totalAmountInr) || 0));
  const baseAmount = Math.round((amount / 1.18) * 100) / 100;
  const gstAmount = Math.round((amount - baseAmount) * 100) / 100;
  return {
    amount,
    baseAmount,
    gstAmount,
    amountPaise: amount * 100,
  };
}

export async function getAuthoritativePackage(packageId) {
  if (!packageId) return null;
  const cleanId = String(packageId).trim();

  // 1. Authoritative lookup from Firestore packages collection via Admin SDK
  if (adminDb) {
    try {
      const snap = await adminDb.collection("packages").doc(cleanId).get();
      if (snap.exists) {
        const pkgData = { id: snap.id, ...snap.data() };
        const priceInr = parseInrValue(pkgData.price);
        return {
          ...pkgData,
          ...computeGstInclusiveBreakdown(priceInr),
        };
      }
    } catch {
      // Fall back to siteData seed if Firestore read fails
    }
  }

  // 2. Fallback to starter siteData.js if packages collection isn't seeded yet
  const fallbackList = flattenAllPackages(defaultPackageCategories);
  const found = fallbackList.find((p) => p.id === cleanId);
  if (!found) return null;

  const priceInr = parseInrValue(found.price);
  return {
    ...found,
    ...computeGstInclusiveBreakdown(priceInr),
  };
}

