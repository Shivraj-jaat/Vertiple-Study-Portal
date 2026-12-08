import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import {
  IMMUTABLE_ASSET_CACHE_CONTROL,
  NO_STORE_CACHE_CONTROL,
} from "@/lib/cacheControl";

const ALLOWED_KINDS = new Set(["videos", "images"]);

const MIME_BY_EXT = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".m4v": "video/x-m4v",
  ".ogv": "video/ogg",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export async function GET(request, { params }) {
  const resolved = await params;
  const kind = String(resolved?.kind || "");
  const rawFilename = String(resolved?.filename || "");
  const safeFilename = path.basename(rawFilename);

  if (
    !ALLOWED_KINDS.has(kind) ||
    !safeFilename ||
    safeFilename !== rawFilename ||
    !/^[a-zA-Z0-9._-]+$/.test(safeFilename)
  ) {
    return new Response("Not Found", {
      status: 404,
      headers: { "Cache-Control": NO_STORE_CACHE_CONTROL },
    });
  }

  const filePath = path.join(process.cwd(), "uploads", kind, safeFilename);
  let fileStat;
  try {
    fileStat = await stat(filePath);
    if (!fileStat.isFile()) {
      return new Response("Not Found", {
        status: 404,
        headers: { "Cache-Control": NO_STORE_CACHE_CONTROL },
      });
    }
  } catch {
    return new Response("Not Found", {
      status: 404,
      headers: { "Cache-Control": NO_STORE_CACHE_CONTROL },
    });
  }

  const ext = path.extname(safeFilename).toLowerCase();
  const contentType =
    MIME_BY_EXT[ext] ||
    (kind === "images" ? "application/octet-stream" : "video/mp4");
  const totalSize = fileStat.size;
  const rangeHeader = request.headers.get("range");

  if (rangeHeader) {
    const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);
    if (!match) {
      return new Response("Requested Range Not Satisfiable", {
        status: 416,
        headers: { "Content-Range": `bytes */${totalSize}` },
      });
    }

    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2]
      ? Math.min(Number(match[2]), totalSize - 1)
      : totalSize - 1;

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= totalSize) {
      return new Response("Requested Range Not Satisfiable", {
        status: 416,
        headers: { "Content-Range": `bytes */${totalSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const nodeStream = createReadStream(filePath, { start, end });
    const webStream = Readable.toWeb(nodeStream);

    return new Response(webStream, {
      status: 206,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(chunkSize),
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": IMMUTABLE_ASSET_CACHE_CONTROL,
        "Access-Control-Allow-Origin": "*",
        "Cross-Origin-Resource-Policy": "cross-origin",
      },
    });
  }

  const nodeStream = createReadStream(filePath);
  const webStream = Readable.toWeb(nodeStream);

  return new Response(webStream, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(totalSize),
      "Accept-Ranges": "bytes",
      "Cache-Control": IMMUTABLE_ASSET_CACHE_CONTROL,
      "Access-Control-Allow-Origin": "*",
      "Cross-Origin-Resource-Policy": "cross-origin",
    },
  });
}

