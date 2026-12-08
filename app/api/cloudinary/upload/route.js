import { Readable } from "node:stream";
import { connection } from "next/server";
import {
  createCloudinaryImageSignature,
  createCloudinaryVideoSignature,
  deleteCloudinaryVideos,
  getCloudinaryPublicStatus,
  uploadStreamToCloudinary,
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

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
]);

function isSupportedImageFile(file) {
  if (!file || typeof file === "string") return false;
  const type = String(file.type || "").toLowerCase();
  const name = String(file.name || "").toLowerCase();
  const extMatch = name.match(/\.[a-z0-9]+$/);
  const ext = extMatch ? extMatch[0] : "";
  return type.startsWith("image/") || ALLOWED_IMAGE_EXTENSIONS.has(ext);
}

async function authorizeMediaAdmin(request, { allowImageAdmins = false } = {}) {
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
    ...getCloudinaryPublicStatus(),
    firebaseAdminConfigured: isFirebaseAdminConfigured,
    firebaseAdminError: firebaseAdminError || "",
  });
}

export async function POST(request) {
  try {
    const status = getCloudinaryPublicStatus();
    const contentType = (request.headers.get("content-type") || "").toLowerCase();
    const isMultipart = contentType.includes("multipart/form-data");

    let bodyPayload = {};
    let formData = null;
    if (isMultipart) {
      formData = await request.formData();
      bodyPayload = {
        kind: formData.get("kind"),
        resourceType: formData.get("resourceType"),
      };
    } else {
      bodyPayload = await request.json().catch(() => ({}));
    }

    const requestedImage =
      bodyPayload?.kind === "images" ||
      bodyPayload?.resourceType === "image" ||
      bodyPayload?.action === "sign-image";

    const authCheck = await authorizeMediaAdmin(request, {
      allowImageAdmins: requestedImage,
    });
    if (!authCheck.ok) {
      return noStoreJson(
        { ok: false, error: authCheck.error },
        { status: authCheck.status }
      );
    }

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
          "Cloudinary environment variables are not set. Using local server media storage.",
      });
    }

    // Handle direct multipart/form-data upload to backend -> Cloudinary
    if (isMultipart && formData) {
      const file = formData.get("file");

      if (requestedImage) {
        if (!isSupportedImageFile(file)) {
          return noStoreJson(
            {
              ok: false,
              error:
                "Please provide a valid image file (.jpg, .png, .webp, .gif, .avif) in the 'file' FormData field.",
            },
            { status: 400 }
          );
        }

        const nodeStream =
          typeof file.stream === "function"
            ? Readable.fromWeb(file.stream())
            : Readable.from(Buffer.from(await file.arrayBuffer()));

        const uploaded = await uploadStreamToCloudinary(nodeStream, {
          resourceType: "image",
        });

        return noStoreJson({
          ok: true,
          mode: "cloudinary",
          url: uploaded.secure_url,
          secureUrl: uploaded.secure_url,
          cloudinaryPublicId: uploaded.public_id,
          publicId: uploaded.public_id,
          format: uploaded.format || "",
          bytes: uploaded.bytes || 0,
        });
      }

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

      const uploaded = await uploadStreamToCloudinary(nodeStream, {
        resourceType: "video",
      });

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
    const signedPayload = requestedImage
      ? createCloudinaryImageSignature()
      : createCloudinaryVideoSignature();

    return noStoreJson({
      ok: true,
      mode: "cloudinary-signed",
      ...signedPayload,
    });
  } catch (error) {
    return noStoreJson(
      { ok: false, error: error?.message || "Cloudinary upload failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const authCheck = await authorizeMediaAdmin(request);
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

