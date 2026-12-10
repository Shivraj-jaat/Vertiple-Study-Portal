const DEFAULT_STRICT_MAX = 15;
const DEFAULT_STRICT_WINDOW_MS = 15 * 60 * 1000;
const DEFAULT_MODERATE_MAX = 120;
const DEFAULT_MODERATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_STORE_KEYS = 10_000;
const CLEANUP_INTERVAL_MS = 60 * 1000;

export const RATE_LIMIT_ERROR_MESSAGE =
  "Too many requests. Please try again shortly.";

function parsePositiveInt(rawValue, fallback) {
  const parsed = Number.parseInt(String(rawValue ?? ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseBoolEnv(rawValue, fallback = true) {
  if (rawValue === undefined || rawValue === null || rawValue === "") {
    return fallback;
  }
  const normalized = String(rawValue).trim().toLowerCase();
  if (["0", "false", "no", "off"].includes(normalized)) return false;
  if (["1", "true", "yes", "on"].includes(normalized)) return true;
  return fallback;
}

export function getRateLimitConfig() {
  return {
    enabled: parseBoolEnv(process.env.RATE_LIMIT_ENABLED, true),
    trustProxy: parseBoolEnv(process.env.RATE_LIMIT_TRUST_PROXY, true),
    trustProxyHops: parsePositiveInt(
      process.env.RATE_LIMIT_TRUST_PROXY_HOPS,
      1
    ),
    strict: {
      tier: "strict",
      max: parsePositiveInt(
        process.env.RATE_LIMIT_STRICT_MAX,
        DEFAULT_STRICT_MAX
      ),
      windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_STRICT_WINDOW_MS,
        DEFAULT_STRICT_WINDOW_MS
      ),
    },
    moderate: {
      tier: "moderate",
      max: parsePositiveInt(
        process.env.RATE_LIMIT_MODERATE_MAX,
        DEFAULT_MODERATE_MAX
      ),
      windowMs: parsePositiveInt(
        process.env.RATE_LIMIT_MODERATE_WINDOW_MS,
        DEFAULT_MODERATE_WINDOW_MS
      ),
    },
  };
}

function normalizeIp(raw) {
  if (!raw) return "";
  let value = String(raw).trim();
  if (!value) return "";

  // Strip surrounding brackets/ports on IPv4/IPv6 e.g. "[::1]:1234" or "1.2.3.4:5678"
  if (value.startsWith("[")) {
    const closingIdx = value.indexOf("]");
    if (closingIdx > 1) {
      value = value.slice(1, closingIdx);
    }
  } else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(value)) {
    value = value.split(":")[0];
  }

  if (value.startsWith("::ffff:")) {
    value = value.slice(7);
  }

  // Keep only safe IP-like characters to guard against malformed header injection
  if (!/^[a-fA-F0-9:.]+$/.test(value)) {
    return "";
  }

  return value.slice(0, 64);
}

/**
 * Resolves the real client IP behind trusted CDN/reverse proxies (Vercel, Cloudflare, Nginx)
 * with anti-spoofing safeguards and safe fallbacks for local development.
 */
export function getClientIp(request, trustProxy = true, trustProxyHops = 1) {
  if (trustProxy) {
    // Only honor Cloudflare headers when Cloudflare's cf-ray header is present
    // so direct requests to *.vercel.app cannot bypass limits with a forged CF-Connecting-IP.
    const hasCloudflareProxy = Boolean(request.headers.get("cf-ray"));
    if (hasCloudflareProxy) {
      for (const cfHeader of ["cf-connecting-ip", "true-client-ip"]) {
        const rawCf = request.headers.get(cfHeader);
        if (rawCf) {
          const normalized = normalizeIp(rawCf.split(",")[0]);
          if (normalized) return normalized;
        }
      }
    }

    // Vercel Edge injects x-vercel-forwarded-for and x-real-ip directly from the edge socket.
    for (const edgeHeader of ["x-vercel-forwarded-for", "x-real-ip"]) {
      const rawEdge = request.headers.get(edgeHeader);
      if (rawEdge) {
        const normalized = normalizeIp(rawEdge.split(",")[0]);
        if (normalized) return normalized;
      }
    }

    // Fallback: parse X-Forwarded-For from right-to-left using trustProxyHops (default 1)
    // so client-prepended fake left-most entries cannot spoof identity.
    const xForwardedFor = request.headers.get("x-forwarded-for");
    if (xForwardedFor) {
      const candidates = xForwardedFor
        .split(",")
        .map((part) => normalizeIp(part))
        .filter(Boolean);
      if (candidates.length > 0) {
        const idx = Math.max(0, candidates.length - Math.max(1, trustProxyHops));
        return candidates[idx];
      }
    }
  }

  const runtimeIp = normalizeIp(request.ip);
  return runtimeIp || "127.0.0.1";
}

/**
 * Maps an incoming `/api/*` request to a rate-limit tier (`strict`, `moderate`, or `null` to skip).
 * Static uploaded media playback/image GETs are bypassed so normal browsing and video scrubbing
 * never consume API rate-limit quota.
 */
export function classifyApiRequest(pathname, method = "GET") {
  const upperMethod = String(method || "GET").toUpperCase();

  // Never throttle CORS preflight
  if (upperMethod === "OPTIONS") {
    return null;
  }

  // Exclude static uploaded images and byte-range video streams (`GET/HEAD /api/uploads/:kind/:filename` & `/api/r2/file/...`)
  if (
    (upperMethod === "GET" || upperMethod === "HEAD") &&
    (/^\/api\/uploads\/(videos|images)\/.+$/.test(pathname) ||
      /^\/api\/r2\/file\/(videos|images|resources)\/.+$/.test(pathname))
  ) {
    return null;
  }

  // Strict tier: auth, admin user controls, payment checkout/verify, and write/upload mutations
  if (
    pathname.startsWith("/api/admin/") ||
    pathname.startsWith("/api/razorpay/") ||
    pathname.startsWith("/api/uploads")
  ) {
    return "strict";
  }

  if (
    pathname.startsWith("/api/cloudinary/upload") ||
    pathname.startsWith("/api/r2/")
  ) {
    return upperMethod === "GET" || upperMethod === "HEAD"
      ? "moderate"
      : "strict";
  }

  if (pathname.startsWith("/api/cms")) {
    return upperMethod === "GET" || upperMethod === "HEAD"
      ? "moderate"
      : "strict";
  }

  // Any other write method on API routes uses strict; reads use moderate
  return upperMethod === "GET" || upperMethod === "HEAD"
    ? "moderate"
    : "strict";
}

const storeState = (() => {
  const g = globalThis;
  if (!g.__vertipleRateLimitState) {
    g.__vertipleRateLimitState = {
      buckets: new Map(),
      lastCleanupAt: Date.now(),
    };
  }
  return g.__vertipleRateLimitState;
})();

function pruneExpiredBuckets(now) {
  if (
    now - storeState.lastCleanupAt < CLEANUP_INTERVAL_MS &&
    storeState.buckets.size < MAX_STORE_KEYS
  ) {
    return;
  }
  storeState.lastCleanupAt = now;

  for (const [key, entry] of storeState.buckets.entries()) {
    if (now >= entry.expiresAt) {
      storeState.buckets.delete(key);
    }
  }

  // Evict oldest keys if map still exceeds cap under heavy DDoS spray
  while (storeState.buckets.size >= MAX_STORE_KEYS) {
    const oldestKey = storeState.buckets.keys().next().value;
    if (!oldestKey) break;
    storeState.buckets.delete(oldestKey);
  }
}

/**
 * In-memory sliding-window counter (weighted current + previous window).
 * O(1) space per client key and smooth across window boundaries.
 */
function consumeInMemorySlidingWindow(key, limit, windowMs, now = Date.now()) {
  pruneExpiredBuckets(now);

  const windowStart = Math.floor(now / windowMs) * windowMs;
  const elapsedFraction = Math.min(1, Math.max(0, (now - windowStart) / windowMs));
  let entry = storeState.buckets.get(key);

  if (!entry || now - entry.windowStart >= windowMs * 2) {
    entry = {
      windowStart,
      currentCount: 0,
      prevCount: 0,
      expiresAt: windowStart + windowMs * 2,
    };
  } else if (entry.windowStart < windowStart) {
    const windowsElapsed = Math.floor((windowStart - entry.windowStart) / windowMs);
    entry = {
      windowStart,
      currentCount: 0,
      prevCount: windowsElapsed === 1 ? entry.currentCount : 0,
      expiresAt: windowStart + windowMs * 2,
    };
  }

  const prevWeight = 1 - elapsedFraction;
  const effectiveBefore = entry.prevCount * prevWeight + entry.currentCount;

  // Refresh insertion order for basic LRU fairness
  storeState.buckets.delete(key);

  const windowEnd = windowStart + windowMs;
  const resetAfterSeconds = Math.max(1, Math.ceil((windowEnd - now) / 1000));

  if (effectiveBefore + 1 > limit) {
    storeState.buckets.set(key, entry);

    // Estimate seconds until sliding weight decays enough for 1 request
    let retryAfterSeconds = resetAfterSeconds;
    if (entry.prevCount > 0 && entry.currentCount < limit) {
      const targetPrevWeight = (limit - entry.currentCount - 1) / entry.prevCount;
      const targetElapsed = Math.max(0, 1 - targetPrevWeight);
      const targetTimestamp = windowStart + targetElapsed * windowMs;
      retryAfterSeconds = Math.max(
        1,
        Math.min(resetAfterSeconds, Math.ceil((targetTimestamp - now) / 1000))
      );
    }

    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAfterSeconds,
      resetEpochSeconds: Math.ceil(windowEnd / 1000),
      retryAfterSeconds,
    };
  }

  entry.currentCount += 1;
  entry.expiresAt = windowStart + windowMs * 2;
  storeState.buckets.set(key, entry);

  const effectiveAfter = entry.prevCount * prevWeight + entry.currentCount;
  const remaining = Math.max(0, Math.floor(limit - effectiveAfter));

  return {
    allowed: true,
    limit,
    remaining,
    resetAfterSeconds,
    resetEpochSeconds: Math.ceil(windowEnd / 1000),
    retryAfterSeconds: 0,
  };
}

export function buildRateLimitHeaders(result, rule) {
  const windowSeconds = Math.max(1, Math.round(rule.windowMs / 1000));
  const headers = {
    "RateLimit-Policy": `${result.limit};w=${windowSeconds}`,
    "RateLimit-Limit": String(result.limit),
    "RateLimit-Remaining": String(result.remaining),
    "RateLimit-Reset": String(result.resetAfterSeconds),
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(result.resetEpochSeconds),
  };

  if (!result.allowed) {
    headers["Retry-After"] = String(Math.max(1, result.retryAfterSeconds));
  }

  return headers;
}

export function evaluateApiRateLimit(request) {
  const config = getRateLimitConfig();
  if (!config.enabled) {
    return null;
  }

  const pathname = request.nextUrl?.pathname || new URL(request.url).pathname;
  const tier = classifyApiRequest(pathname, request.method);
  if (!tier) {
    return null;
  }

  const rule = config[tier];
  const clientIp = getClientIp(
    request,
    config.trustProxy,
    config.trustProxyHops
  );
  const bucketKey = `${tier}:${clientIp}`;

  const result = consumeInMemorySlidingWindow(
    bucketKey,
    rule.max,
    rule.windowMs
  );

  return {
    tier,
    clientIp,
    result,
    headers: buildRateLimitHeaders(result, rule),
  };
}
