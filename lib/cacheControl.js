export const PUBLIC_EDGE_CACHE_CONTROL =
  "public, s-maxage=60, stale-while-revalidate=300";

export const IMMUTABLE_ASSET_CACHE_CONTROL =
  "public, max-age=86400, stale-while-revalidate=604800";

export const NO_STORE_CACHE_CONTROL = "no-store";

/**
 * Classifies `/api/*` requests for default HTTP Cache-Control policy:
 * - Public read endpoints (`GET/HEAD /api/cms`) receive Vercel Edge CDN caching (`s-maxage=60, stale-while-revalidate=300`).
 * - Immutable uploaded media streams (`GET/HEAD /api/uploads/:kind/:filename`) are governed by their route handler.
 * - All private, authenticated, diagnostic, and state-changing endpoints receive `no-store`.
 */
export function resolveDefaultApiCacheControl(pathname, method = "GET") {
  const upperMethod = String(method || "GET").toUpperCase();

  if (
    (upperMethod === "GET" || upperMethod === "HEAD") &&
    (/^\/api\/uploads\/(videos|images)\/.+$/.test(pathname) ||
      /^\/api\/r2\/file\/(videos|images|resources)\/.+$/.test(pathname))
  ) {
    return null;
  }

  if (
    (upperMethod === "GET" || upperMethod === "HEAD") &&
    pathname === "/api/cms"
  ) {
    return PUBLIC_EDGE_CACHE_CONTROL;
  }

  return NO_STORE_CACHE_CONTROL;
}

export function noStoreJson(data, init = {}) {
  const headers = new Headers(init.headers);
  headers.set("Cache-Control", NO_STORE_CACHE_CONTROL);
  return Response.json(data, { ...init, headers });
}
