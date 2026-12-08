import crypto from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, rename, unlink } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import Busboy from "busboy";
import { verifyAdminRequest } from "@/lib/firebaseAdmin";
import { noStoreJson } from "@/lib/cacheControl";

const ALLOWED_KINDS = new Set(["videos", "images"]);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024 * 1024; // 10 GB

const EXTENSION_BY_MIME = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "video/x-m4v": ".m4v",
  "video/ogg": ".ogv",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

function sanitizeBaseName(originalName) {
  const parsed = path.parse(String(originalName || "upload"));
  const safeStem = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return safeStem || "media";
}

function resolveExtension(filename, mimeType, kind) {
  const normalizedMime = String(mimeType || "").toLowerCase();
  const originalExt = path.extname(String(filename || "")).toLowerCase();
  return (
    EXTENSION_BY_MIME[normalizedMime] ||
    (originalExt && /^[a-z0-9.]+$/.test(originalExt) ? originalExt : "") ||
    (kind === "images" ? ".jpg" : ".mp4")
  );
}

function buildUniqueFilename(originalName, mimeType, kind) {
  const ext = resolveExtension(originalName, mimeType, kind);
  const stem = sanitizeBaseName(originalName);
  const uniqueSuffix = crypto.randomUUID().slice(0, 8);
  return `${Date.now()}-${uniqueSuffix}-${stem}${ext}`;
}

async function parseMultipartWithBusboy(request, initialKind) {
  const contentType = request.headers.get("content-type") || "";
  if (!request.body) {
    throw new Error("Empty upload request body.");
  }

  const uploadsRoot = path.join(process.cwd(), "uploads");
  await Promise.all([
    mkdir(path.join(uploadsRoot, "videos"), { recursive: true }),
    mkdir(path.join(uploadsRoot, "images"), { recursive: true }),
  ]);

  let resolvedKind = ALLOWED_KINDS.has(initialKind) ? initialKind : "videos";
  let uploadedFileMeta = null;
  let fileWritePromise = null;

  await new Promise((resolve, reject) => {
    let settled = false;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    };
    const succeed = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    const bb = Busboy({
      headers: { "content-type": contentType },
      limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
    });

    bb.on("field", (fieldName, value) => {
      if (fieldName === "kind") {
        const candidate = String(value || "").toLowerCase();
        if (ALLOWED_KINDS.has(candidate)) {
          resolvedKind = candidate;
        }
      }
    });

    bb.on("file", (_fieldName, fileStream, info) => {
      const originalName = info?.filename || "upload";
      const mimeType = info?.mimeType || "";
      const filename = buildUniqueFilename(originalName, mimeType, resolvedKind);
      const initialTargetKind = resolvedKind;
      const targetPath = path.join(uploadsRoot, initialTargetKind, filename);

      let byteLength = 0;
      let limitHit = false;
      const writeStream = createWriteStream(targetPath);

      fileStream.on("data", (chunk) => {
        byteLength += chunk.length;
      });

      fileStream.on("limit", () => {
        limitHit = true;
        writeStream.destroy();
        unlink(targetPath).catch(() => {});
        fail(new Error("File exceeds the 10 GB maximum upload limit."));
      });

      fileWritePromise = new Promise((resWrite, rejWrite) => {
        writeStream.on("finish", async () => {
          if (limitHit) return;
          let finalKind = initialTargetKind;
          let finalPath = targetPath;

          // If a client appended "kind" after "file", move into the requested subfolder
          if (resolvedKind !== initialTargetKind) {
            finalKind = resolvedKind;
            finalPath = path.join(uploadsRoot, finalKind, filename);
            try {
              await rename(targetPath, finalPath);
            } catch {
              finalKind = initialTargetKind;
            }
          }

          uploadedFileMeta = {
            kind: finalKind,
            filename,
            size: byteLength,
            contentType:
              mimeType || (finalKind === "images" ? "image/jpeg" : "video/mp4"),
          };
          resWrite();
        });
        writeStream.on("error", (err) => {
          unlink(targetPath).catch(() => {});
          rejWrite(err);
        });
        fileStream.on("error", (err) => {
          writeStream.destroy();
          unlink(targetPath).catch(() => {});
          rejWrite(err);
        });
      });

      fileStream.pipe(writeStream);
    });

    bb.on("error", (err) => fail(err));

    bb.on("close", async () => {
      try {
        if (fileWritePromise) {
          await fileWritePromise;
        }
        succeed();
      } catch (err) {
        fail(err);
      }
    });

    const nodeReadable = Readable.fromWeb(request.body);
    nodeReadable.on("error", (err) => fail(err));
    nodeReadable.pipe(bb);
  });

  if (!uploadedFileMeta) {
    throw new Error("No media file received in multipart form.");
  }

  return uploadedFileMeta;
}

async function parseRawBinaryStream(request, initialKind) {
  if (!request.body) {
    throw new Error("Empty upload request body.");
  }

  const kind = ALLOWED_KINDS.has(initialKind) ? initialKind : "videos";
  const uploadsDir = path.join(process.cwd(), "uploads", kind);
  await mkdir(uploadsDir, { recursive: true });

  const mimeType = request.headers.get("content-type") || "";
  const originalName = request.headers.get("x-upload-filename") || "upload";
  const filename = buildUniqueFilename(originalName, mimeType, kind);
  const targetPath = path.join(uploadsDir, filename);

  let byteLength = 0;
  const nodeReadable = Readable.fromWeb(request.body);
  nodeReadable.on("data", (chunk) => {
    byteLength += chunk.length;
  });

  const writeStream = createWriteStream(targetPath);
  try {
    await pipeline(nodeReadable, writeStream);
  } catch (err) {
    await unlink(targetPath).catch(() => {});
    throw err;
  }

  return {
    kind,
    filename,
    size: byteLength,
    contentType: mimeType || (kind === "images" ? "image/jpeg" : "video/mp4"),
  };
}

export async function POST(request) {
  const authCheck = await verifyAdminRequest(request);
  if (!authCheck.ok) {
    return noStoreJson(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const url = new URL(request.url);
    const queryKind = String(
      url.searchParams.get("kind") ||
        request.headers.get("x-upload-kind") ||
        "videos"
    ).toLowerCase();

    if (process.env.VERCEL === "1") {
      return noStoreJson(
        {
          ok: false,
          ephemeral: true,
          error:
            "Vercel serverless storage is ephemeral. Configure Cloudinary keys for permanent video uploads.",
        },
        { status: 400 }
      );
    }

    const contentType = (request.headers.get("content-type") || "").toLowerCase();
    const meta = contentType.includes("multipart/form-data")
      ? await parseMultipartWithBusboy(request, queryKind)
      : await parseRawBinaryStream(request, queryKind);

    return noStoreJson({
      ok: true,
      url: `/api/uploads/${meta.kind}/${meta.filename}`,
      kind: meta.kind,
      filename: meta.filename,
      size: meta.size,
      contentType: meta.contentType,
    });
  } catch (err) {
    return noStoreJson(
      { ok: false, error: err?.message || "Failed to store uploaded file." },
      { status: 500 }
    );
  }
}
