import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import {
  ALL_ADMIN_PERMISSION_KEYS,
  hasAdminPermission,
  isApprovedAdmin,
  isSuperAdmin,
} from "@/lib/rbac";

const projectId =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
  "";
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || "";
const rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY || "";
const privateKey = rawPrivateKey.replace(/\\n/g, "\n");

export const isFirebaseAdminConfigured = Boolean(
  projectId.trim() && clientEmail.trim() && privateKey.trim()
);

let adminApp = null;
let adminDb = null;
let adminAuth = null;

if (isFirebaseAdminConfigured) {
  adminApp =
    getApps().length > 0
      ? getApp()
      : initializeApp({
          credential: cert({
            projectId: projectId.trim(),
            clientEmail: clientEmail.trim(),
            privateKey,
          }),
        });
  adminDb = getFirestore(adminApp);
  adminAuth = getAuth(adminApp);
}

export function isConfiguredSuperAdminEmail(email) {
  const configured = (process.env.SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
  const normalized = String(email || "").trim().toLowerCase();
  return Boolean(configured && normalized && configured === normalized);
}

export async function syncSuperAdminByEnv(uid, email, existingData) {
  if (!adminDb || !uid || !isConfiguredSuperAdminEmail(email)) {
    return existingData;
  }
  if (
    existingData?.role === "super_admin" &&
    existingData?.status === "approved" &&
    existingData?.isApproved === true
  ) {
    return existingData;
  }

  const updatePayload = {
    role: "super_admin",
    status: "approved",
    isApproved: true,
    permissions: ALL_ADMIN_PERMISSION_KEYS,
    updatedAt: FieldValue.serverTimestamp(),
  };

  await adminDb.collection("users").doc(uid).set(updatePayload, { merge: true });
  return { ...(existingData || {}), ...updatePayload };
}

async function authenticateBearerUser(request) {
  if (!isFirebaseAdminConfigured || !adminAuth || !adminDb) {
    return {
      ok: false,
      status: 500,
      error: "Firebase Admin SDK is not configured on the server.",
    };
  }

  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.startsWith("Bearer ")) {
    return {
      ok: false,
      status: 401,
      error: "Missing authorization token. Please sign in as admin.",
    };
  }

  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return { ok: false, status: 401, error: "Invalid authorization token." };
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken);
    const userRef = adminDb.collection("users").doc(decoded.uid);
    const userSnap = await userRef.get();
    const rawData = userSnap.exists ? userSnap.data() : null;
    const syncedData = rawData
      ? await syncSuperAdminByEnv(decoded.uid, decoded.email, rawData)
      : null;

    return {
      ok: true,
      uid: decoded.uid,
      decoded,
      profile: syncedData,
      exists: Boolean(syncedData),
    };
  } catch (err) {
    return {
      ok: false,
      status: 401,
      error: err?.message || "Invalid or expired session token.",
    };
  }
}

export async function verifyBearerIdentity(request) {
  return authenticateBearerUser(request);
}

export async function verifyAdminRequest(request, requiredPermission = null) {
  const authResult = await authenticateBearerUser(request);
  if (!authResult.ok) return authResult;

  if (!authResult.exists || !isApprovedAdmin(authResult.profile)) {
    const isPending =
      authResult.profile?.role === "admin" &&
      authResult.profile?.status === "pending";
    return {
      ok: false,
      status: 403,
      error: isPending
        ? "Your admin account is pending Super Admin approval."
        : "Approved admin role required to perform this action.",
    };
  }

  if (
    requiredPermission &&
    !hasAdminPermission(authResult.profile, requiredPermission)
  ) {
    return {
      ok: false,
      status: 403,
      error: `Missing required permission: ${requiredPermission}.`,
    };
  }

  return {
    ok: true,
    uid: authResult.uid,
    profile: authResult.profile,
  };
}

export async function verifySuperAdminRequest(request) {
  const authResult = await authenticateBearerUser(request);
  if (!authResult.ok) return authResult;

  if (!authResult.exists || !isSuperAdmin(authResult.profile)) {
    return {
      ok: false,
      status: 403,
      error: "Super Admin role required to manage admin access.",
    };
  }

  return {
    ok: true,
    uid: authResult.uid,
    profile: authResult.profile,
  };
}

export { adminApp, adminDb, adminAuth };

