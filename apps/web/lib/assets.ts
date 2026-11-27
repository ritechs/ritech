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

/**
 * The old site's own address, in every form its records and its rich text wrote
 * it. Some rows kept a bare key, others a full URL back to the server; that
 * server no longer serves uploads, so a full one has to be brought back to the
 * key before it can be pointed at the bucket.
 */
const OLD_SITE = /^(?:https?:)?\/\/(?:www\.)?ritechs\.org\//i;

export function legacyAsset(path: string) {
  const key = path.replace(OLD_SITE, "");
  // Any other absolute URL, and site paths (uploads served by the API), are used as they are.
  if (/^https?:\/\//.test(key) || key.startsWith("/")) return key;
  return `${LEGACY_ASSET_BASE}/${key.replace(/^\//, "")}`;
}

/**
 * The same substitution inside stored HTML, where the old editor wrote
 * <img src="https://ritechs.org/uploads/…"> and links to posters and PDFs.
 * Done as the page renders, so the records keep their original text and
 * moving the bucket to another address stays a change of one variable.
 */
export function legacyHtml(html: string) {
  return html.replace(/(?:https?:)?\/\/(?:www\.)?ritechs\.org\/(uploads\/)/gi, `${LEGACY_ASSET_BASE}/$1`);
}

/** next/image can optimise these; others (svg, webp from some hosts, bmp, heic) are served as-is. */
export function isOptimisable(path: string) {
  return /\.(jpe?g|png)$/i.test(path) && !path.startsWith("/");
}
