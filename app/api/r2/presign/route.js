import { connection } from "next/server";
import { noStoreJson } from "@/lib/cacheControl";
import {
  firebaseAdminError,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from "@/lib/firebaseAdmin";
import { hasAdminPermission } from "@/lib/rbac";
import {
  createR2PresignedUpload,
  getR2Config,
  getR2PublicStatus,
} from "@/lib/r2";

async function authorizeR2UploadAdmin(request, { allowImageAdmins = false } = {}) {
  const authCheck = await verifyAdminRequest(request);
  if (!authCheck.ok) {
    return authCheck;
  }

  const hasCoursePerm = hasAdminPermission(authCheck.profile, "manage_courses");
  const hasImagePerm =
    allowImageAdmins &&
    (hasAdminPermission(authCheck.profile, "manage_career_paths") ||
      hasAdminPermission(authCheck.profile, "manage_testimonials") ||
      hasAdminPermission(authCheck.profile, "manage_packages"));

  if (!hasCoursePerm && !hasImagePerm) {
    return {
      ok: false,
      status: 403,
      error: "Permission denied: media management permission required.",
    };
  }

  return authCheck;
}

export async function GET() {
  await connection();
  return noStoreJson({
    ...getR2PublicStatus(),
    firebaseAdminConfigured: isFirebaseAdminConfigured,
    firebaseAdminError: firebaseAdminError || "",
  });
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return noStoreJson(
        { ok: false, error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const requestedKind = String(body.kind || "").trim().toLowerCase();
    const requestedType = String(body.contentType || "").trim().toLowerCase();
    const isImageRequest =
      requestedKind === "images" || requestedType.startsWith("image/");

    const authCheck = await authorizeR2UploadAdmin(request, {
      allowImageAdmins: isImageRequest,
    });
    if (!authCheck.ok) {
      return noStoreJson(
        { ok: false, error: authCheck.error },
        { status: authCheck.status }
      );
    }

    const r2Config = getR2Config();
    if (!r2Config.configured) {
      return noStoreJson(
        {
          ok: false,
          configured: false,
          mode: "r2-unconfigured",
          missingKeys: r2Config.missingKeys,
          error: `Cloudflare R2 is not configured. Missing environment variable(s): ${r2Config.missingKeys.join(", ")}.`,
        },
        { status: 503 }
      );
    }

    const presigned = await createR2PresignedUpload({
      filename: body.filename,
      contentType: body.contentType,
      fileSize: body.fileSize ?? body.size,
      kind: body.kind,
    });

    return noStoreJson({
      ok: true,
      mode: "r2-presigned",
      method: "PUT",
      ...presigned,
    });
  } catch (error) {
    const status =
      error?.code === "R2_NOT_CONFIGURED"
        ? 503
        : typeof error?.status === "number"
          ? error.status
          : 500;

    return noStoreJson(
      {
        ok: false,
        error: error?.message || "Failed to generate Cloudflare R2 upload URL.",
      },
      { status }
    );
  }
}
