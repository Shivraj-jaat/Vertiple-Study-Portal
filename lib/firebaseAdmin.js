import { createRequire } from "node:module";
import {
  ALL_ADMIN_PERMISSION_KEYS,
  hasAdminPermission,
  isApprovedAdmin,
  isSuperAdmin,
} from "@/lib/rbac";

const require = createRequire(import.meta.url);

function normalizePrivateKey(raw) {
  let value = String(raw || "").trim();
  if (!value) return "";

  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }

  return value
    .replace(/\\\\n/g, "\n")
    .replace(/\\n/g, "\n")
    .replace(/\r\n/g, "\n");
}

function resolveServiceAccountCredentials() {
  const serviceJson = String(process.env.FIREBASE_SERVICE_ACCOUNT_KEY || "").trim();
  if (serviceJson) {
    try {
      const parsed = JSON.parse(serviceJson);
      return {
        projectId: String(parsed.project_id || parsed.projectId || "").trim(),
        clientEmail: String(parsed.client_email || parsed.clientEmail || "").trim(),
        privateKey: normalizePrivateKey(
          parsed.private_key || parsed.privateKey || ""
        ),
      };
    } catch {
      // Fall through to individual FIREBASE_* env vars
    }
  }

  return {
    projectId: String(
      process.env.FIREBASE_PROJECT_ID ||
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
        ""
    ).trim(),
    clientEmail: String(process.env.FIREBASE_CLIENT_EMAIL || "").trim(),
    privateKey: normalizePrivateKey(process.env.FIREBASE_PRIVATE_KEY || ""),
  };
}

const credentials = resolveServiceAccountCredentials();
const hasServiceAccountCreds = Boolean(
  credentials.projectId && credentials.clientEmail && credentials.privateKey
);

let adminApp = null;
let adminDb = null;
let adminAuth = null;
let FieldValue = null;
let firebaseAdminError = "";

try {
  const { cert, getApp, getApps, initializeApp } = require("firebase-admin/app");
  const { getAuth } = require("firebase-admin/auth");
  const firestoreMod = require("firebase-admin/firestore");
  const { getFirestore } = firestoreMod;
  FieldValue = firestoreMod.FieldValue;

  if (hasServiceAccountCreds) {
    adminApp =
      getApps().length > 0
        ? getApp()
        : initializeApp({
            credential: cert({
              projectId: credentials.projectId,
              clientEmail: credentials.clientEmail,
              privateKey: credentials.privateKey,
            }),
          });
    adminDb = getFirestore(adminApp);
    adminAuth = getAuth(adminApp);
  }
} catch (err) {
  firebaseAdminError =
    err?.message || "Failed to load or initialize Firebase Admin SDK.";
  adminApp = null;
  adminDb = null;
  adminAuth = null;
}

export const isFirebaseAdminConfigured = Boolean(
  adminApp && adminDb && adminAuth
);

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
      error:
        firebaseAdminError ||
        "Firebase Admin SDK is not configured on the server.",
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

export { adminApp, adminDb, adminAuth, FieldValue, firebaseAdminError };

