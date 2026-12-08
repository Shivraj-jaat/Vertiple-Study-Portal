import { Readable } from "node:stream";
import { connection } from "next/server";
import {
  createCloudinaryVideoSignature,
  deleteCloudinaryVideos,
  getCloudinaryPublicStatus,
  uploadVideoStreamToCloudinary,
} from "@/lib/cloudinary";
import {
  firebaseAdminError,
  isFirebaseAdminConfigured,
  verifyAdminRequest,
} from "@/lib/firebaseAdmin";
import { hasAdminPermission } from "@/lib/rbac";
import { noStoreJson } from "@/lib/cacheControl";

const ALLOWED_VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".webm", ".m4v"]);

function isSupportedVideoFile(file) {
  if (!file || typeof file === "string") return false;
  const type = String(file.type || "").toLowerCase();
  const name = String(file.name || "").toLowerCase();
  const extMatch = name.match(/\.[a-z0-9]+$/);
  const ext = extMatch ? extMatch[0] : "";
  return type.startsWith("video/") || ALLOWED_VIDEO_EXTENSIONS.has(ext);
}

async function authorizeCourseAdmin(request) {
  const authCheck = await verifyAdminRequest(request);
  if (!authCheck.ok) {
    return authCheck;
  }
  if (!hasAdminPermission(authCheck.profile, "manage_courses")) {
    return {
      ok: false,
      status: 403,
      error: "Permission denied: manage_courses required.",
    };
  }
  return authCheck;
}

export async function GET() {
  await connection();
  return noStoreJson({
    ...getCloudinaryPublicStatus(),
    firebaseAdminConfigured: isFirebaseAdminConfigured,
    firebaseAdminError: firebaseAdminError || "",
  });
}

export async function POST(request) {
  const authCheck = await authorizeCourseAdmin(request);
  if (!authCheck.ok) {
    return noStoreJson(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const status = getCloudinaryPublicStatus();
    const contentType = (request.headers.get("content-type") || "").toLowerCase();

    if (!status.configured) {
      if (status.isVercel) {
        return noStoreJson(
          {
            ok: false,
            mode: "cloudinary-required",
            error:
              "Cloudinary keys are missing in Vercel. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in Vercel Environment Variables.",
          },
          { status: 503 }
        );
      }

      return noStoreJson({
        ok: true,
        mode: "local",
        message:
          "Cloudinary environment variables are not set. Using local server video storage.",
      });
    }

    // Handle direct multipart/form-data video upload to backend -> Cloudinary
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");

      if (!isSupportedVideoFile(file)) {
        return noStoreJson(
          {
            ok: false,
            error:
              "Please provide a valid video file (.mp4, .mov, or .webm) in the 'file' FormData field.",
          },
          { status: 400 }
        );
      }

      const nodeStream =
        typeof file.stream === "function"
          ? Readable.fromWeb(file.stream())
          : Readable.from(Buffer.from(await file.arrayBuffer()));

      const uploaded = await uploadVideoStreamToCloudinary(nodeStream);

      return noStoreJson({
        ok: true,
        mode: "cloudinary",
        videoUrl: uploaded.secure_url,
        secureUrl: uploaded.secure_url,
        cloudinaryPublicId: uploaded.public_id,
        publicId: uploaded.public_id,
        duration: uploaded.duration || null,
        format: uploaded.format || "",
        bytes: uploaded.bytes || 0,
      });
    }

    // Generate a short-lived signature for direct browser -> Cloudinary FormData upload
    // (bypasses Vercel serverless body size limits for multi-hundred MB / GB videos)
    const signedPayload = createCloudinaryVideoSignature();
    return noStoreJson({
      ok: true,
      mode: "cloudinary-signed",
      ...signedPayload,
    });
  } catch (error) {
    return noStoreJson(
      { ok: false, error: error?.message || "Cloudinary video upload failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const authCheck = await authorizeCourseAdmin(request);
  if (!authCheck.ok) {
    return noStoreJson(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const publicIds = Array.isArray(body.publicIds)
      ? body.publicIds
      : body.publicId
        ? [body.publicId]
        : [];

    if (publicIds.length === 0) {
      return noStoreJson(
        { ok: false, error: "publicId or publicIds is required." },
        { status: 400 }
      );
    }

    const results = await deleteCloudinaryVideos(publicIds);
    return noStoreJson({ ok: true, results });
  } catch (error) {
    return noStoreJson(
      { ok: false, error: error?.message || "Failed to delete video from Cloudinary." },
      { status: 500 }
    );
  }
}

