import { v2 as cloudinary } from "cloudinary";

export const CLOUDINARY_VIDEO_FOLDER = "vertiple/courses";
export const CLOUDINARY_IMAGE_FOLDER = "vertiple/images";

function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || "").trim();

  return {
    cloudName,
    apiKey,
    apiSecret,
    configured: Boolean(cloudName && apiKey && apiSecret),
  };
}

export function getConfiguredCloudinary() {
  const cfg = getCloudinaryConfig();
  if (!cfg.configured) return null;

  cloudinary.config({
    cloud_name: cfg.cloudName,
    api_key: cfg.apiKey,
    api_secret: cfg.apiSecret,
    secure: true,
  });

  return { cloudinary, ...cfg, folder: CLOUDINARY_VIDEO_FOLDER };
}

export function getCloudinaryPublicStatus() {
  const cfg = getCloudinaryConfig();
  return {
    configured: cfg.configured,
    cloudName: cfg.cloudName,
    folder: CLOUDINARY_VIDEO_FOLDER,
    isVercel: process.env.VERCEL === "1",
  };
}

export function createCloudinaryUploadSignature({
  folder = CLOUDINARY_VIDEO_FOLDER,
  resourceType = "video",
} = {}) {
  const client = getConfiguredCloudinary();
  if (!client) {
    throw new Error(
      "Cloudinary keys (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured."
    );
  }

  const normalizedType = resourceType === "image" ? "image" : "video";
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = client.cloudinary.utils.api_sign_request(
    { folder, timestamp },
    client.apiSecret
  );

  return {
    cloudName: client.cloudName,
    apiKey: client.apiKey,
    timestamp,
    signature,
    folder,
    resourceType: normalizedType,
    uploadUrl: `https://api.cloudinary.com/v1_1/${client.cloudName}/${normalizedType}/upload`,
  };
}

export function createCloudinaryVideoSignature(options = {}) {
  return createCloudinaryUploadSignature({
    folder: options.folder || CLOUDINARY_VIDEO_FOLDER,
    resourceType: "video",
  });
}

export function createCloudinaryImageSignature(options = {}) {
  return createCloudinaryUploadSignature({
    folder: options.folder || CLOUDINARY_IMAGE_FOLDER,
    resourceType: "image",
  });
}

export async function uploadStreamToCloudinary(
  nodeReadableStream,
  options = {}
) {
  const client = getConfiguredCloudinary();
  if (!client) {
    throw new Error(
      "Cloudinary keys (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured."
    );
  }

  const resourceType = options.resourceType === "image" ? "image" : "video";
  const folder =
    options.folder ||
    (resourceType === "image"
      ? CLOUDINARY_IMAGE_FOLDER
      : CLOUDINARY_VIDEO_FOLDER);

  return new Promise((resolve, reject) => {
    const uploadStream = client.cloudinary.uploader.upload_stream(
      {
        resource_type: resourceType,
        folder,
      },
      (error, result) => {
        if (error) {
          reject(
            new Error(error.message || `Cloudinary ${resourceType} upload failed.`)
          );
          return;
        }
        resolve(result);
      }
    );

    nodeReadableStream.on("error", (err) => reject(err));
    nodeReadableStream.pipe(uploadStream);
  });
}

export async function uploadVideoStreamToCloudinary(
  nodeReadableStream,
  options = {}
) {
  return uploadStreamToCloudinary(nodeReadableStream, {
    ...options,
    resourceType: "video",
    folder: options.folder || CLOUDINARY_VIDEO_FOLDER,
  });
}

export async function deleteCloudinaryVideo(publicId) {
  const cleanId = String(publicId || "").trim();
  if (!cleanId) return { ok: true, skipped: true };

  const client = getConfiguredCloudinary();
  if (!client) {
    return {
      ok: false,
      skipped: true,
      publicId: cleanId,
      reason: "Cloudinary not configured",
    };
  }

  const result = await client.cloudinary.uploader.destroy(cleanId, {
    resource_type: "video",
    invalidate: true,
  });

  return {
    ok: true,
    publicId: cleanId,
    result: result?.result || "ok",
  };
}

export async function deleteCloudinaryVideos(publicIds = []) {
  const uniqueIds = Array.from(
    new Set(
      (publicIds || []).map((id) => String(id || "").trim()).filter(Boolean)
    )
  );
  if (uniqueIds.length === 0) return [];

  const settled = await Promise.allSettled(
    uniqueIds.map((id) => deleteCloudinaryVideo(id))
  );

  return settled.map((res, idx) =>
    res.status === "fulfilled"
      ? res.value
      : {
          ok: false,
          publicId: uniqueIds[idx],
          error: res.reason?.message || "Failed to delete Cloudinary video.",
        }
  );
}

