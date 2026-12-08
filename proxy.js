import { NextResponse } from "next/server";
import {
  evaluateApiRateLimit,
  RATE_LIMIT_ERROR_MESSAGE,
} from "@/lib/rateLimit";

/**
 * Next.js 16 Proxy boundary protecting `/api/*` endpoints with tiered, proxy-aware IP rate limiting.
 * Static assets (`/_next/static`, `/_next/image`, CSS, JS, fonts, public images) and page routes
 * are excluded via `config.matcher` so normal browsing never triggers API limits.
 */
export function proxy(request) {
  const evaluation = evaluateApiRateLimit(request);
  if (!evaluation) {
    return NextResponse.next();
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
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  }

  const response = NextResponse.next();
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }
  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
