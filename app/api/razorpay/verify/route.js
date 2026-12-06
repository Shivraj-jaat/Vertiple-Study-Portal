import crypto from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import {
  adminAuth,
  adminDb,
  isFirebaseAdminConfigured,
} from "@/lib/firebaseAdmin";
import { getAuthoritativePackage } from "@/lib/serverPackages";

function verifyRazorpaySignature({ orderId, paymentId, signature, secret }) {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export async function POST(request) {
  try {
    const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (!keySecret) {
      return Response.json(
        { error: "RAZORPAY_KEY_SECRET is not configured in .env.local." },
        { status: 503 }
      );
    }

    if (!isFirebaseAdminConfigured || !adminDb || !adminAuth) {
      return Response.json(
        {
          error:
            "Firebase Admin SDK credentials are missing in .env.local (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY).",
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      packageId,
    } = body;

    const authHeader = request.headers.get("authorization") || "";
    const bearerToken = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!bearerToken) {
      return Response.json(
        { error: "Authentication token missing." },
        { status: 401 }
      );
    }

    const decoded = await adminAuth.verifyIdToken(bearerToken);
    const uid = decoded.uid;

    const isSignatureValid = verifyRazorpaySignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
      secret: keySecret,
    });

    if (!isSignatureValid) {
      return Response.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const pkg = await getAuthoritativePackage(packageId);
    if (!pkg) {
      return Response.json(
        { error: "Purchased package not found." },
        { status: 404 }
      );
    }

    const orderRef = adminDb.collection("orders").doc(razorpay_order_id);
    const userRef = adminDb.collection("users").doc(uid);

    await adminDb.runTransaction(async (tx) => {
      const existingOrder = await tx.get(orderRef);
      const userSnap = await tx.get(userRef);

      const userData = userSnap.exists ? userSnap.data() : {};
      const userName =
        String(body.userName || userData.name || decoded.name || "Student").trim();
      const userEmail = String(
        body.userEmail || userData.email || decoded.email || ""
      ).trim();

      if (!existingOrder.exists) {
        tx.set(orderRef, {
          orderId: razorpay_order_id,
          userId: uid,
          userName,
          userEmail,
          packageId: pkg.id,
          packageTitle: pkg.name,
          amount: pkg.amount,
          baseAmount: pkg.baseAmount,
          gstAmount: pkg.gstAmount,
          currency: "INR",
          razorpayPaymentId: razorpay_payment_id,
          status: "paid",
          createdAt: FieldValue.serverTimestamp(),
        });
      }

      tx.set(
        userRef,
        {
          purchasedPackages: FieldValue.arrayUnion(pkg.id),
          purchaseHistory: FieldValue.arrayUnion({
            orderId: razorpay_order_id,
            packageId: pkg.id,
            packageName: pkg.name,
            amount: pkg.price,
            date: new Date().toISOString().slice(0, 10),
          }),
        },
        { merge: true }
      );
    });

    return Response.json({
      ok: true,
      orderId: razorpay_order_id,
      packageId: pkg.id,
      packageTitle: pkg.name,
    });
  } catch (error) {
    return Response.json(
      { error: error?.message || "Payment verification failed." },
      { status: 500 }
    );
  }
}

