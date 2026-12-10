import { connection } from "next/server";
import { noStoreJson } from "@/lib/cacheControl";
import {
  adminDb,
  firebaseAdminError,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from "@/lib/firebaseAdmin";

function serializeTimestamp(value) {
  if (!value) return null;
  if (typeof value?.toDate === "function") {
    return value.toDate().toISOString();
  }
  if (typeof value?.seconds === "number") {
    return new Date(value.seconds * 1000).toISOString();
  }
  return value;
}

export async function GET(request) {
  await connection();

  if (!isFirebaseAdminConfigured || !adminDb) {
    return noStoreJson(
      {
        ok: false,
        error:
          firebaseAdminError ||
          "Firebase Admin SDK is not configured on the server.",
      },
      { status: 503 }
    );
  }

  const authCheck = await verifyAdminRequest(request, "manage_orders");
  if (!authCheck.ok) {
    return noStoreJson(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    let snap;
    try {
      snap = await adminDb
        .collection("orders")
        .orderBy("createdAt", "desc")
        .get();
    } catch {
      snap = await adminDb.collection("orders").get();
    }

    const orders = snap.docs
      .map((doc) => {
        const data = doc.data() || {};
        return {
          id: doc.id,
          ...data,
          createdAt: serializeTimestamp(data.createdAt),
        };
      })
      .sort((a, b) => {
        const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return tb - ta;
      });

    return noStoreJson({ ok: true, orders });
  } catch (error) {
    return noStoreJson(
      {
        ok: false,
        error: error?.message || "Failed to load orders from Firestore.",
      },
      { status: 500 }
    );
  }
}
