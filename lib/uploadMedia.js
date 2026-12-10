import { compressImageFileToDataUrl } from "@/lib/cmsHelpers";
import { auth } from "@/lib/firebase";

const MIME_BY_EXT = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  svg: "image/svg+xml",
  mp4: "video/mp4",
  m4v: "video/x-m4v",
  mov: "video/quicktime",
  webm: "video/webm",
  ogv: "video/ogg",
  pdf: "application/pdf",
};

export function resolveFileContentType(file, kind = "videos") {
  const raw = String(file?.type || "").split(";")[0].trim().toLowerCase();
  if (raw) {
    return raw === "image/jpg" ? "image/jpeg" : raw;
  }
  const ext = String(file?.name || "")
    .split(".")
    .pop()
    ?.toLowerCase();
  if (ext && MIME_BY_EXT[ext]) {
    return MIME_BY_EXT[ext];
  }
  if (kind === "images") return "image/jpeg";
  if (kind === "resources") return "application/pdf";
  return "video/mp4";
}

function sendXhrFormData({ url, headers = {}, formData, onProgress }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url, true);
    for (const [k, v] of Object.entries(headers)) {
      xhr.setRequestHeader(k, v);
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && typeof onProgress === "function") {
        const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      let parsed = {};
      try {
        parsed = JSON.parse(xhr.responseText || "{}");
      } catch {
        parsed = {};
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(parsed);
      } else {
        const err = new Error(
          parsed?.error?.message ||
            parsed.error ||
            parsed.message ||
            `Upload failed with status ${xhr.status}.`
        );
        err.ephemeral = Boolean(parsed.ephemeral);
        reject(err);
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading file."));
    };

    xhr.send(formData);
  });
}

function sendXhrBinaryPut({ url, headers = {}, file, onProgress }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url, true);
    for (const [k, v] of Object.entries(headers)) {
      xhr.setRequestHeader(k, v);
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && typeof onProgress === "function") {
        const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(
          new Error(
            `Cloudflare R2 upload failed with HTTP status ${xhr.status}. Check your R2 CORS policy and credentials.`
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Network error while uploading to Cloudflare R2. Verify bucket CORS allows PUT from this origin."
        )
      );
    };

    xhr.send(file);
  });
}

/**
 * Attempts direct browser-to-R2 presigned PUT upload.
 * Returns `{ configured: false }` when R2 environment variables are not set so callers can
 * fall back cleanly to Cloudinary or local storage without breaking existing workflows.
 */
export async function tryUploadToR2({ file, kind = "videos", idToken, onProgress }) {
  const contentType = resolveFileContentType(file, kind);
  const res = await fetch("/api/r2/presign", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      filename: file.name,
      contentType,
      fileSize: file.size,
      kind,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 503 && data?.mode === "r2-unconfigured") {
      return { configured: false, reason: data.error || "R2 not configured" };
    }
    throw new Error(data?.error || "Failed to prepare Cloudflare R2 upload.");
  }

  if (!data?.uploadUrl || !data?.publicUrl) {
    throw new Error("Invalid presigned upload response from server.");
  }

  await sendXhrBinaryPut({
    url: data.uploadUrl,
    headers: {
      "Content-Type": data.contentType || contentType,
      ...(data.headers || {}),
    },
    file,
    onProgress,
  });

  if (typeof onProgress === "function") onProgress(100);
  return {
    configured: true,
    ok: true,
    mode: "r2",
    provider: "r2",
    url: data.publicUrl,
    publicUrl: data.publicUrl,
    secureUrl: data.publicUrl,
    objectKey: data.objectKey,
    contentType: data.contentType || contentType,
    kind: data.kind || kind,
    filename: file.name,
  };
}

export async function uploadFileToR2({ file, kind = "videos", onProgress }) {
  if (!file) {
    throw new Error("Please select a file to upload.");
  }
  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error("Admin login required to upload media files.");
  }
  const idToken = await currentUser.getIdToken();
  const result = await tryUploadToR2({ file, kind, idToken, onProgress });
  if (!result.configured) {
    throw new Error(result.reason || "Cloudflare R2 is not configured yet.");
  }
  return result;
}

async function tryUploadImageToCloudinary({ file, idToken, onProgress }) {
  try {
    const signRes = await fetch("/api/cloudinary/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        kind: "images",
        resourceType: "image",
        action: "sign-image",
      }),
    });

    const signData = await signRes.json().catch(() => ({}));
    if (!signRes.ok || signData.mode !== "cloudinary-signed" || !signData.uploadUrl) {
      return null;
    }

    const cloudForm = new FormData();
    cloudForm.append("file", file);
    cloudForm.append("api_key", signData.apiKey);
    cloudForm.append("timestamp", String(signData.timestamp));
    cloudForm.append("signature", signData.signature);
    cloudForm.append("folder", signData.folder);

    const uploaded = await sendXhrFormData({
      url: signData.uploadUrl,
      formData: cloudForm,
      onProgress,
    });

    if (!uploaded?.secure_url) {
      return null;
    }

    if (typeof onProgress === "function") onProgress(100);
    return {
      ok: true,
      mode: "cloudinary",
      url: uploaded.secure_url,
      secureUrl: uploaded.secure_url,
      cloudinaryPublicId: uploaded.public_id || "",
      kind: "images",
      filename: file.name,
    };
  } catch {
    return null;
  }
}

export async function uploadMediaFile({ file, kind = "videos", onProgress }) {
  if (!file) {
    throw new Error("Please select a file to upload.");
  }

  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error("Admin login required to upload media files.");
  }

  const idToken = await currentUser.getIdToken();

  // 1. Prefer Cloudflare R2 permanent public CDN URLs when configured
  const r2Result = await tryUploadToR2({
    file,
    kind,
    idToken,
    onProgress,
  });
  if (r2Result.configured) {
    return r2Result;
  }

  // 2. Fallback to permanent public Cloudinary CDN URLs for uploaded images
  if (kind === "images") {
    const cloudResult = await tryUploadImageToCloudinary({
      file,
      idToken,
      onProgress,
    });
    if (cloudResult) {
      return cloudResult;
    }
  }

  // 3. Fallback to local server `/api/uploads` in non-serverless environments
  const formData = new FormData();
  formData.append("kind", kind);
  formData.append("file", file);

  const uploadUrl = `/api/uploads?kind=${encodeURIComponent(kind)}`;

  try {
    const parsed = await sendXhrFormData({
      url: uploadUrl,
      headers: { Authorization: `Bearer ${idToken}` },
      formData,
      onProgress,
    });

    if (parsed.ok && parsed.url) {
      return parsed;
    }
    throw new Error(parsed.error || "Upload failed.");
  } catch (err) {
    // 4. Last-resort fallback on ephemeral serverless filesystems when neither R2 nor Cloudinary is configured
    if (kind === "images" && err?.ephemeral) {
      const compressedDataUrl = await compressImageFileToDataUrl(file, 960, 0.8);
      if (typeof onProgress === "function") onProgress(100);
      return {
        ok: true,
        url: compressedDataUrl,
        kind: "images",
        filename: file.name,
      };
    }
    throw err;
  }
}
