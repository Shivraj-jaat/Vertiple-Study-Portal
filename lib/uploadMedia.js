import { compressImageFileToDataUrl } from "@/lib/cmsHelpers";
import { auth } from "@/lib/firebase";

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

  // Prefer permanent public Cloudinary CDN URLs for uploaded images so thumbnails
  // never rely on ephemeral local /uploads/ files that 404 across deployments.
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
    // Fallback on ephemeral serverless filesystems when Cloudinary is unconfigured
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
