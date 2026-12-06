import { FieldValue } from "firebase-admin/firestore";
import { adminDb, verifySuperAdminRequest } from "@/lib/firebaseAdmin";
import { ADMIN_PERMISSIONS, ALL_ADMIN_PERMISSION_KEYS } from "@/lib/rbac";

function serializeTimestamp(val) {
  if (!val) return null;
  if (typeof val.toDate === "function") {
    return val.toDate().toISOString();
  }
  return String(val);
}

function sanitizePermissions(input) {
  if (!Array.isArray(input)) return [];
  const allowed = new Set(ALL_ADMIN_PERMISSION_KEYS);
  return Array.from(new Set(input.filter((p) => allowed.has(p))));
}

export async function GET(request) {
  const authCheck = await verifySuperAdminRequest(request);
  if (!authCheck.ok) {
    return Response.json(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const snap = await adminDb
      .collection("users")
      .where("role", "in", ["super_admin", "admin"])
      .get();

    const admins = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          name: data.name || "Admin",
          email: data.email || "",
          phone: data.phone || "",
          adminNote: data.adminNote || "",
          role: data.role || "admin",
          status:
            data.role === "super_admin"
              ? "approved"
              : data.status || (data.isApproved ? "approved" : "pending"),
          isApproved:
            data.role === "super_admin" ||
            data.status === "approved" ||
            data.isApproved === true,
          permissions:
            data.role === "super_admin"
              ? ALL_ADMIN_PERMISSION_KEYS
              : Array.isArray(data.permissions)
                ? data.permissions
                : [],
          createdAt: serializeTimestamp(data.createdAt),
          approvedAt: serializeTimestamp(data.approvedAt),
        };
      })
      .sort((a, b) => {
        const rank = (u) => {
          if (u.role === "super_admin") return 0;
          if (u.status === "pending") return 1;
          if (u.status === "approved") return 2;
          return 3;
        };
        const rDiff = rank(a) - rank(b);
        if (rDiff !== 0) return rDiff;
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      });

    return Response.json({
      ok: true,
      admins,
      permissionsCatalog: ADMIN_PERMISSIONS,
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err?.message || "Failed to load admin list." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const authCheck = await verifySuperAdminRequest(request);
  if (!authCheck.ok) {
    return Response.json(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const body = await request.json();
    const targetUid = String(body.targetUid || "").trim();
    const action = String(body.action || "").trim();

    if (!targetUid) {
      return Response.json(
        { ok: false, error: "targetUid is required." },
        { status: 400 }
      );
    }

    if (targetUid === authCheck.uid) {
      return Response.json(
        {
          ok: false,
          error: "You cannot modify or revoke your own Super Admin access.",
        },
        { status: 400 }
      );
    }

    const targetRef = adminDb.collection("users").doc(targetUid);
    const targetSnap = await targetRef.get();
    if (!targetSnap.exists) {
      return Response.json(
        { ok: false, error: "Target user account not found." },
        { status: 404 }
      );
    }

    const targetData = targetSnap.data();
    if (targetData.role === "super_admin") {
      return Response.json(
        { ok: false, error: "Cannot modify another Super Admin account." },
        { status: 403 }
      );
    }

    if (targetData.role !== "admin") {
      return Response.json(
        {
          ok: false,
          error: "Only accounts registered as Admin can be approved or managed here.",
        },
        { status: 400 }
      );
    }

    const validPermissions = sanitizePermissions(body.permissions);

    if (action === "approve") {
      const grantedPerms =
        validPermissions.length > 0
          ? validPermissions
          : ALL_ADMIN_PERMISSION_KEYS;
      await targetRef.update({
        role: "admin",
        status: "approved",
        isApproved: true,
        permissions: grantedPerms,
        approvedBy: authCheck.uid,
        approvedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else if (action === "reject") {
      await targetRef.update({
        status: "rejected",
        isApproved: false,
        permissions: [],
        reviewedBy: authCheck.uid,
        reviewedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else if (action === "revoke") {
      await targetRef.update({
        status: "revoked",
        isApproved: false,
        permissions: [],
        revokedBy: authCheck.uid,
        revokedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else if (action === "permissions") {
      await targetRef.update({
        permissions: validPermissions,
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else {
      return Response.json(
        { ok: false, error: "Unsupported action." },
        { status: 400 }
      );
    }

    const updatedSnap = await targetRef.get();
    const updatedData = updatedSnap.data();
    return Response.json({
      ok: true,
      admin: {
        uid: updatedSnap.id,
        name: updatedData.name || "Admin",
        email: updatedData.email || "",
        role: updatedData.role,
        status: updatedData.status,
        isApproved: Boolean(updatedData.isApproved),
        permissions: updatedData.permissions || [],
      },
    });
  } catch (err) {
    return Response.json(
      { ok: false, error: err?.message || "Failed to update admin status." },
      { status: 500 }
    );
  }
}

