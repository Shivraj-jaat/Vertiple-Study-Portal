import { NextResponse } from "next/server";
import { NO_STORE_CACHE_CONTROL } from "@/lib/cacheControl";
import {
  createR2PresignedReadUrl,
  getR2Config,
  R2_ALLOWED_KINDS,
} from "@/lib/r2";

function validateObjectKeySegments(segments) {
  if (!Array.isArray(segments) || segments.length < 2) {
    return "";
  }
  const cleanSegments = segments.map((s) => String(s || "").trim());
  if (
    cleanSegments.some(
      (seg) => !seg || seg === "." || seg === ".." || !/^[a-zA-Z0-9._-]+$/.test(seg)
    )
  ) {
    return "";
  }
  if (!R2_ALLOWED_KINDS.has(cleanSegments[0])) {
    return "";
  }
  return cleanSegments.join("/");
}

async function handleReadRedirect(params) {
  const resolved = await params;
  const objectKey = validateObjectKeySegments(resolved?.key);
  if (!objectKey) {
    return NextResponse.json(
      { ok: false, error: "Invalid media key." },
      { status: 404, headers: { "Cache-Control": NO_STORE_CACHE_CONTROL } }
    );
  }

  const cfg = getR2Config();
  if (!cfg.configured) {
    return NextResponse.json(
      { ok: false, error: "Cloudflare R2 is not configured." },
      { status: 503, headers: { "Cache-Control": NO_STORE_CACHE_CONTROL } }
    );
  }

  try {
    const signedGetUrl = await createR2PresignedReadUrl(objectKey, 3600);
    return NextResponse.redirect(signedGetUrl, {
      status: 307,
      headers: {
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error?.message || "Could not sign R2 media URL." },
      { status: 500, headers: { "Cache-Control": NO_STORE_CACHE_CONTROL } }
    );
  }
}

export async function GET(_request, { params }) {
  return handleReadRedirect(params);
}

export async function HEAD(_request, { params }) {
  return handleReadRedirect(params);
}
