import {
  adminDb,
  FieldValue,
  verifyBearerIdentity,
} from "@/lib/firebaseAdmin";
import { ALL_ADMIN_PERMISSION_KEYS } from "@/lib/rbac";
import { noStoreJson } from "@/lib/cacheControl";

export async function POST(request) {
  const authResult = await verifyBearerIdentity(request);
  if (!authResult.ok) {
    return noStoreJson(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    let body = {};
    try {
      body = await request.json();
    } catch {
      body = {};
    }

    const superAdminSnap = await adminDb
      .collection("users")
      .where("role", "==", "super_admin")
      .limit(1)
      .get();
    const hasSuperAdmin = !superAdminSnap.empty;

    let profile = authResult.profile;

    // Allow an existing pre-RBAC legacy admin (not pending/rejected/revoked)
    // to claim initial Super Admin when no super_admin exists yet and SUPER_ADMIN_EMAIL is unset.
    if (
      body.action === "claim-initial-super-admin" &&
      !hasSuperAdmin &&
      !process.env.SUPER_ADMIN_EMAIL?.trim() &&
      profile?.role === "admin" &&
      profile?.status !== "pending" &&
      profile?.status !== "rejected" &&
      profile?.status !== "revoked"
    ) {
      const updatePayload = {
        role: "super_admin",
        status: "approved",
        isApproved: true,
        permissions: ALL_ADMIN_PERMISSION_KEYS,
        updatedAt: FieldValue.serverTimestamp(),
      };
      await adminDb
        .collection("users")
        .doc(authResult.uid)
        .set(updatePayload, { merge: true });
      profile = { ...profile, ...updatePayload };
    }

    return noStoreJson({
      ok: true,
      exists: authResult.exists,
      profile,
      hasSuperAdmin: hasSuperAdmin || profile?.role === "super_admin",
    });
  } catch (err) {
    return noStoreJson(
      { ok: false, error: err?.message || "Could not verify admin session." },
      { status: 500 }
    );
  }
}

