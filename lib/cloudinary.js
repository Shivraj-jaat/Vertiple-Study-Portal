import { v2 as cloudinary } from "cloudinary";

export const CLOUDINARY_VIDEO_FOLDER = "vertiple/courses";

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

export function createCloudinaryVideoSignature({
  folder = CLOUDINARY_VIDEO_FOLDER,
} = {}) {
  const client = getConfiguredCloudinary();
  if (!client) {
    throw new Error(
      "Cloudinary keys (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured."
    );
  }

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
    uploadUrl: `https://api.cloudinary.com/v1_1/${client.cloudName}/video/upload`,
  };
}

export async function uploadVideoStreamToCloudinary(
  nodeReadableStream,
  options = {}
) {
  const client = getConfiguredCloudinary();
  if (!client) {
    throw new Error(
      "Cloudinary keys (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured."
    );
  }

  const folder = options.folder || CLOUDINARY_VIDEO_FOLDER;

  return new Promise((resolve, reject) => {
    const uploadStream = client.cloudinary.uploader.upload_stream(
      {
        resource_type: "video",
        folder,
      },
      (error, result) => {
        if (error) {
          reject(new Error(error.message || "Cloudinary video upload failed."));
          return;
        }
        resolve(result);
      }
    );

    nodeReadableStream.on("error", (err) => reject(err));
    nodeReadableStream.pipe(uploadStream);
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

