/**
 * Files uploaded to the old site (photos, logos, posters, PDFs) kept their
 * original keys, like uploads/1635687016.jpg, and are now served from the
 * media bucket: set NEXT_PUBLIC_LEGACY_ASSET_BASE to its public address, the
 * same value as LEGACY_ASSET_BASE on the API.
 *
 * There is deliberately no default. The old server is gone, so a base pointing
 * at it would leave next/image waiting on a dead host for every photo on the
 * page; empty makes the misconfiguration obvious and fails at once instead.
 */
export const LEGACY_ASSET_BASE = (process.env.NEXT_PUBLIC_LEGACY_ASSET_BASE ?? "").replace(/\/$/, "");

export function legacyAsset(path: string) {
  // Absolute URLs and site paths (uploads served by the API) are used as they are.
  if (/^https?:\/\//.test(path) || path.startsWith("/")) return path;
  return `${LEGACY_ASSET_BASE}/${path.replace(/^\//, "")}`;
}

/** next/image can optimise these; others (svg, webp from some hosts, bmp, heic) are served as-is. */
export function isOptimisable(path: string) {
  return /\.(jpe?g|png)$/i.test(path) && !path.startsWith("/");
}
