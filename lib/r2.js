import crypto from "node:crypto";
import path from "node:path";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const R2_REQUIRED_ENV_KEYS = [
  "CLOUDFLARE_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
];

const MIME_BY_EXTENSION = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".m4v": "video/x-m4v",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".ogv": "video/ogg",
  ".pdf": "application/pdf",
};

const EXTENSION_BY_MIME = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
  "video/mp4": ".mp4",
  "video/x-m4v": ".m4v",
  "video/quicktime": ".mov",
  "video/webm": ".webm",
  "video/ogg": ".ogv",
  "application/pdf": ".pdf",
};

export const R2_ALLOWED_KINDS = new Set(["images", "videos", "resources"]);

export const R2_MAX_BYTES_BY_KIND = {
  images: 25 * 1024 * 1024, // 25 MB
  videos: 5 * 1024 * 1024 * 1024, // 5 GB
  resources: 100 * 1024 * 1024, // 100 MB
};

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/svg+xml",
]);

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/x-m4v",
  "video/quicktime",
  "video/webm",
  "video/ogg",
]);

const ALLOWED_RESOURCE_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

let cachedClient = null;
let cachedSignature = "";

function normalizePublicBaseUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getR2Config() {
  const accountId = (process.env.CLOUDFLARE_ACCOUNT_ID || "").trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || "").trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || "").trim();
  const bucketName = (process.env.R2_BUCKET_NAME || "").trim();
  const publicUrl = normalizePublicBaseUrl(process.env.R2_PUBLIC_URL);

  const values = {
    CLOUDFLARE_ACCOUNT_ID: accountId,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
    R2_BUCKET_NAME: bucketName,
    R2_PUBLIC_URL: publicUrl,
  };

  const missingKeys = R2_REQUIRED_ENV_KEYS.filter((key) => !values[key]);
  const endpoint = accountId
    ? `https://${accountId}.r2.cloudflarestorage.com`
    : "";

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicUrl,
    endpoint,
    missingKeys,
    configured: missingKeys.length === 0,
    publicCdnConfigured: Boolean(publicUrl),
  };
}

export function getR2PublicStatus() {
  const cfg = getR2Config();
  return {
    configured: cfg.configured,
    publicCdnConfigured: cfg.publicCdnConfigured,
    bucketName: cfg.bucketName,
    publicUrl: cfg.publicUrl,
    deliveryMode: cfg.publicCdnConfigured ? "public-cdn" : "private-signed-read",
    endpointConfigured: Boolean(cfg.endpoint),
    missingKeys: cfg.missingKeys,
    isVercel: process.env.VERCEL === "1",
  };
}

export function getR2Client() {
  const cfg = getR2Config();
  if (!cfg.configured) {
    const err = new Error(
      `Cloudflare R2 is not configured. Missing environment variable(s): ${cfg.missingKeys.join(", ")}.`
    );
    err.code = "R2_NOT_CONFIGURED";
    err.missingKeys = cfg.missingKeys;
    throw err;
  }

  const signature = `${cfg.accountId}:${cfg.accessKeyId}:${cfg.bucketName}`;
  if (!cachedClient || cachedSignature !== signature) {
    cachedClient = new S3Client({
      region: "auto",
      endpoint: cfg.endpoint,
      credentials: {
        accessKeyId: cfg.accessKeyId,
        secretAccessKey: cfg.secretAccessKey,
      },
    });
    cachedSignature = signature;
  }

  return { client: cachedClient, config: cfg };
}

function sanitizeBaseName(originalName) {
  const parsed = path.parse(String(originalName || "asset"));
  const safeStem = parsed.name
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return safeStem || "media";
}

function inferKind({ kind, contentType, filename }) {
  const normalizedKind = String(kind || "").trim().toLowerCase();
  if (R2_ALLOWED_KINDS.has(normalizedKind)) {
    return normalizedKind;
  }
  const type = String(contentType || "").toLowerCase();
  const ext = path.extname(String(filename || "")).toLowerCase();
  if (type.startsWith("image/") || [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"].includes(ext)) {
    return "images";
  }
  if (type === "application/pdf" || ext === ".pdf") {
    return "resources";
  }
  return "videos";
}

export function validateR2UploadRequest({
  filename = "",
  contentType = "",
  fileSize,
  kind = "",
} = {}) {
  const resolvedKind = inferKind({ kind, contentType, filename });
  const rawType = String(contentType || "").split(";")[0].trim().toLowerCase();
  const ext = path.extname(String(filename || "")).toLowerCase();
  const inferredType = rawType || MIME_BY_EXTENSION[ext] || "";

  if (!inferredType) {
    return {
      ok: false,
      status: 400,
      error: "A valid file Content-Type or supported file extension is required.",
    };
  }

  const allowedSet =
    resolvedKind === "images"
      ? ALLOWED_IMAGE_TYPES
      : resolvedKind === "resources"
        ? ALLOWED_RESOURCE_TYPES
        : ALLOWED_VIDEO_TYPES;

  if (!allowedSet.has(inferredType)) {
    return {
      ok: false,
      status: 400,
      error:
        resolvedKind === "images"
          ? `Unsupported image type "${inferredType}". Allowed: JPEG, PNG, WebP, GIF, AVIF, SVG.`
          : resolvedKind === "resources"
            ? `Unsupported resource type "${inferredType}". Allowed: PDF or image files.`
            : `Unsupported video type "${inferredType}". Allowed: MP4, MOV, WebM, M4V, OGG.`,
    };
  }

  const numericSize = Number(fileSize);
  const maxBytes = R2_MAX_BYTES_BY_KIND[resolvedKind];
  if (!Number.isFinite(numericSize) || numericSize <= 0) {
    return {
      ok: false,
      status: 400,
      error: "Valid positive fileSize (bytes) is required.",
    };
  }

  if (numericSize > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return {
      ok: false,
      status: 413,
      error: `File exceeds the maximum allowed size (${limitMb} MB) for ${resolvedKind}.`,
    };
  }

  const normalizedContentType =
    inferredType === "image/jpg" ? "image/jpeg" : inferredType;

  return {
    ok: true,
    kind: resolvedKind,
    contentType: normalizedContentType,
    fileSize: Math.round(numericSize),
    filename: String(filename || "asset"),
  };
}

export function buildR2ObjectKey({ kind = "videos", filename = "", contentType = "" } = {}) {
  const safeKind = R2_ALLOWED_KINDS.has(kind) ? kind : "videos";
  const ext =
    EXTENSION_BY_MIME[contentType] ||
    (path.extname(String(filename || "")).toLowerCase().match(/^\.[a-z0-9]+$/)?.[0] || "") ||
    (safeKind === "images" ? ".jpg" : safeKind === "resources" ? ".pdf" : ".mp4");
  const stem = sanitizeBaseName(filename);
  const uniqueSuffix = crypto.randomUUID().slice(0, 8);
  return `${safeKind}/${Date.now()}-${uniqueSuffix}-${stem}${ext}`;
}

export function getR2PublicUrl(objectKey) {
  const cfg = getR2Config();
  const cleanKey = String(objectKey || "").replace(/^\/+/, "");
  if (!cleanKey) return "";
  if (cfg.publicUrl) {
    return `${cfg.publicUrl}/${cleanKey}`;
  }
  return `/api/r2/file/${cleanKey}`;
}

export async function createR2PresignedReadUrl(objectKey, expiresInSeconds = 3600) {
  const cleanKey = String(objectKey || "").replace(/^\/+/, "");
  if (!cleanKey) {
    const err = new Error("Valid objectKey is required.");
    err.status = 400;
    throw err;
  }

  const { client, config } = getR2Client();
  const command = new GetObjectCommand({
    Bucket: config.bucketName,
    Key: cleanKey,
  });

  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

export async function createR2PresignedUpload({
  filename,
  contentType,
  fileSize,
  kind,
  expiresInSeconds = 900,
} = {}) {
  const validation = validateR2UploadRequest({
    filename,
    contentType,
    fileSize,
    kind,
  });

  if (!validation.ok) {
    const err = new Error(validation.error);
    err.status = validation.status;
    throw err;
  }

  const { client, config } = getR2Client();
  const objectKey = buildR2ObjectKey({
    kind: validation.kind,
    filename: validation.filename,
    contentType: validation.contentType,
  });

  const command = new PutObjectCommand({
    Bucket: config.bucketName,
    Key: objectKey,
    ContentType: validation.contentType,
    CacheControl: "public, max-age=31536000, immutable",
  });

  const uploadUrl = await getSignedUrl(client, command, {
    expiresIn: expiresInSeconds,
  });

  return {
    uploadUrl,
    objectKey,
    publicUrl: getR2PublicUrl(objectKey),
    contentType: validation.contentType,
    kind: validation.kind,
    fileSize: validation.fileSize,
    expiresIn: expiresInSeconds,
    headers: {
      "Content-Type": validation.contentType,
    },
  };
}
