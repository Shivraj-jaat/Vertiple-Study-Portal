import { FieldValue } from "firebase-admin/firestore";
import {
  adminDb,
  isConfiguredSuperAdminEmail,
  verifyBearerIdentity,
} from "@/lib/firebaseAdmin";
import { ALL_ADMIN_PERMISSION_KEYS } from "@/lib/rbac";

export async function POST(request) {
  const authResult = await verifyBearerIdentity(request);
  if (!authResult.ok) {
    return Response.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const body = await request.json();
    const { uid, decoded, exists, profile } = authResult;
    const email = decoded.email || "";

    if (exists && profile) {
      if (profile.role === "user" || profile.role === "student") {
        return Response.json(
          {
            ok: false,
            error:
              "An account with this email already exists as a regular student account. Use a separate email for Admin registration.",
          },
          { status: 409 }
        );
      }

      return Response.json({ ok: true, profile });
    }

    const isSuper = isConfiguredSuperAdminEmail(email);
    const name =
      String(body.name || decoded.name || "Vertiple Admin").trim() ||
      "Vertiple Admin";
    const phone = String(body.phone || decoded.phone_number || "").trim();
    const adminNote = String(body.adminNote || "").trim().slice(0, 240);

    const newAdminDoc = {
      uid,
      name,
      email,
      phone,
      adminNote,
      role: isSuper ? "super_admin" : "admin",
      status: isSuper ? "approved" : "pending",
      isApproved: isSuper,
      permissions: isSuper ? ALL_ADMIN_PERMISSION_KEYS : [],
      purchasedPackages: [],
      walletBalance: 0,
      totalEarnings: 0,
      activeSession: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await adminDb.collection("users").doc(uid).set(newAdminDoc);

    const savedSnap = await adminDb.collection("users").doc(uid).get();
    return Response.json({
      ok: true,
      profile: savedSnap.data(),
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err?.message || "Failed to register admin account." },
      { status: 500 }
    );
  }
}

