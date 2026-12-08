import { NextResponse } from "next/server";
import {
  NO_STORE_CACHE_CONTROL,
  resolveDefaultApiCacheControl,
} from "@/lib/cacheControl";
import {
  evaluateApiRateLimit,
  RATE_LIMIT_ERROR_MESSAGE,
} from "@/lib/rateLimit";

/**
 * Next.js 16 Proxy boundary protecting `/api/*` endpoints with tiered, proxy-aware IP rate limiting
 * and default Cache-Control enforcement.
 * Static assets (`/_next/static`, `/_next/image`, CSS, JS, fonts, public images) and page routes
 * are excluded via `config.matcher` so normal browsing never triggers API limits.
 */
export function proxy(request) {
  const pathname = request.nextUrl?.pathname || new URL(request.url).pathname;
  const defaultCacheControl = resolveDefaultApiCacheControl(
    pathname,
    request.method
  );
  const evaluation = evaluateApiRateLimit(request);

  if (!evaluation) {
    const response = NextResponse.next();
    if (defaultCacheControl) {
      response.headers.set("Cache-Control", defaultCacheControl);
    }
    return response;
  }

  const { result, headers } = evaluation;

  if (!result.allowed) {
    return NextResponse.json(
      {
        success: false,
        ok: false,
        message: RATE_LIMIT_ERROR_MESSAGE,
        error: RATE_LIMIT_ERROR_MESSAGE,
        retryAfter: result.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          ...headers,
          "Cache-Control": NO_STORE_CACHE_CONTROL,
        },
      }
    );
  }

  const response = NextResponse.next();
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }
  if (defaultCacheControl) {
    response.headers.set("Cache-Control", defaultCacheControl);
  }
  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
