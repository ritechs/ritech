/**
 * Turning a pasted video address into something safe to embed.
 *
 * Staff paste whatever the share button gave them, so this accepts the
 * ordinary YouTube and Vimeo forms and normalises them to each provider's
 * player URL. Anything else is returned as a plain link rather than framed:
 * the Content-Security-Policy in next.config.ts only allows those two
 * origins, so framing a third would be blocked by the browser anyway, and
 * silently showing nothing is worse than showing a link.
 *
 * YouTube is normalised to youtube-nocookie.com, which sets no tracking
 * cookie until the visitor actually presses play.
 */

export type VideoEmbed =
  /** Framed in an iframe from the provider's player origin. */
  | { kind: "youtube" | "vimeo"; src: string }
  /** A media file served from our own storage, played by the browser. */
  | { kind: "file"; src: string }
  /** Anything else: offered as a link out. */
  | { kind: "link"; src: string };

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
]);
const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const FILE_EXTENSION = /\.(mp4|webm|ogv|ogg|mov|m4v)$/i;

/** "90", "1m30s", "1h2m3s" -> seconds. Returns 0 when there is nothing usable. */
function startSeconds(value: string | null): number {
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value);
  const m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(value.trim().toLowerCase());
  if (!m) return 0;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

function youtubeId(url: URL): string | null {
  if (url.hostname === "youtu.be") {
    const id = url.pathname.slice(1).split("/")[0] ?? "";
    return YOUTUBE_ID.test(id) ? id : null;
  }
  const v = url.searchParams.get("v");
  if (v && YOUTUBE_ID.test(v)) return v;
  // /embed/ID, /shorts/ID, /live/ID, /v/ID
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length >= 2 && ["embed", "shorts", "live", "v"].includes(parts[0]!)) {
    const id = parts[1]!;
    return YOUTUBE_ID.test(id) ? id : null;
  }
  return null;
}

/** Vimeo ids are numeric; unlisted videos carry a hash the player needs. */
function vimeoRef(url: URL): { id: string; hash: string | null } | null {
  const parts = url.pathname.split("/").filter(Boolean);
  const index = parts.findIndex((p) => /^\d+$/.test(p));
  if (index === -1) return null;
  const id = parts[index]!;
  const next = parts[index + 1];
  const hash = url.searchParams.get("h") ?? (next && /^[A-Za-z0-9]+$/.test(next) && next !== "video" ? next : null);
  return { id, hash };
}

/**
 * @param raw what staff pasted.
 * @param mediaOrigins origins our own uploads are served from; a media file
 *   anywhere else is returned as a link, because media-src would block it.
 */
export function parseVideo(raw: string, mediaOrigins: string[] = []): VideoEmbed | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;

  if (YOUTUBE_HOSTS.has(url.hostname)) {
    const id = youtubeId(url);
    if (id) {
      const start = startSeconds(url.searchParams.get("t") ?? url.searchParams.get("start"));
      const query = start > 0 ? `?start=${start}` : "";
      return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}${query}` };
    }
  }

  if (VIMEO_HOSTS.has(url.hostname)) {
    const ref = vimeoRef(url);
    if (ref) {
      const query = ref.hash ? `?h=${encodeURIComponent(ref.hash)}` : "";
      return { kind: "vimeo", src: `https://player.vimeo.com/video/${ref.id}${query}` };
    }
  }

  if (FILE_EXTENSION.test(url.pathname) && mediaOrigins.includes(url.origin)) {
    return { kind: "file", src: url.toString() };
  }

  return { kind: "link", src: url.toString() };
}
