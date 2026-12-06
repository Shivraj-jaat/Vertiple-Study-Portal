import { compressImageFileToDataUrl } from "@/lib/cmsHelpers";
import { auth } from "@/lib/firebase";

export async function uploadMediaFile({ file, kind = "videos", onProgress }) {
  if (!file) {
    throw new Error("Please select a file to upload.");
  }

  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error("Admin login required to upload media files.");
  }

  const idToken = await currentUser.getIdToken();
  const formData = new FormData();
  formData.append("kind", kind);
  formData.append("file", file);

  const uploadUrl = `/api/uploads?kind=${encodeURIComponent(kind)}`;

  try {
    return await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", uploadUrl, true);
      xhr.setRequestHeader("Authorization", `Bearer ${idToken}`);
      // Do NOT set Content-Type manually so browser injects multipart boundary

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
        if (xhr.status >= 200 && xhr.status < 300 && parsed.ok && parsed.url) {
          resolve(parsed);
        } else {
          const err = new Error(
            parsed.error || `Upload failed with status ${xhr.status}.`
          );
          err.ephemeral = Boolean(parsed.ephemeral);
          reject(err);
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network error while uploading file to server."));
      };

      xhr.send(formData);
    });
  } catch (err) {
    // On Vercel serverless deployments, store compressed images directly in Firestore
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
