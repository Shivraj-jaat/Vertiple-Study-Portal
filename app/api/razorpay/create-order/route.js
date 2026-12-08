import Razorpay from "razorpay";
import { adminAuth } from "@/lib/firebaseAdmin";
import { getAuthoritativePackage } from "@/lib/serverPackages";
import { noStoreJson } from "@/lib/cacheControl";

export async function POST(request) {
  try {
    const keyId = (process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "").trim();
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();

    if (!keyId || !keySecret) {
      return noStoreJson(
        {
          error:
            "Razorpay keys are not configured yet. Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local and restart the dev server.",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const packageId = String(body.packageId || "").trim();
    if (!packageId) {
      return noStoreJson(
        { error: "packageId is required." },
        { status: 400 }
      );
    }

    // Verify Firebase user token if Admin Auth is configured
    let verifiedUid = String(body.userId || "").trim();
    const authHeader = request.headers.get("authorization") || "";
    const bearerToken = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (adminAuth) {
      if (!bearerToken) {
        return noStoreJson(
          { error: "Authentication required. Please log in again." },
          { status: 401 }
        );
      }
      const decoded = await adminAuth.verifyIdToken(bearerToken);
      verifiedUid = decoded.uid;
    } else if (!verifiedUid) {
      return noStoreJson(
        { error: "User authentication is required." },
        { status: 401 }
      );
    }

    // Authoritative server-side price lookup (never trust client amount)
    const pkg = await getAuthoritativePackage(packageId);
    if (!pkg || pkg.amountPaise <= 0) {
      return noStoreJson(
        { error: "Selected package not found or invalid price." },
        { status: 404 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const receipt = `vtp_${pkg.id.slice(0, 12)}_${Date.now()}`.slice(0, 40);
    const order = await razorpay.orders.create({
      amount: pkg.amountPaise,
      currency: "INR",
      receipt,
      notes: {
        packageId: pkg.id,
        packageTitle: pkg.name,
        userId: verifiedUid,
      },
    });

    return noStoreJson({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      packageId: pkg.id,
      packageTitle: pkg.name,
      displayAmount: pkg.amount,
      baseAmount: pkg.baseAmount,
      gstAmount: pkg.gstAmount,
    });
  } catch (error) {
    return noStoreJson(
      { error: error?.message || "Could not create Razorpay order." },
      { status: 500 }
    );
  }
}

