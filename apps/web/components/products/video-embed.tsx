import { ExternalLink } from "lucide-react";
import { parseVideo } from "@/lib/video";

/**
 * Origins our own uploads come from. Read at module load, the same values
 * next.config.ts builds media-src from, so a file we play is always one the
 * CSP will actually allow.
 */
const MEDIA_ORIGINS = [process.env.NEXT_PUBLIC_MEDIA_URL, process.env.NEXT_PUBLIC_LEGACY_ASSET_BASE].flatMap((value) => {
  if (!value || !/^https:\/\//.test(value)) return [];
  try {
    return [new URL(value).origin];
  } catch {
    return [];
  }
});

/**
 * One video on a product page: a YouTube or Vimeo player, a media file we
 * host, or — for anything else — a link out, because the CSP will not frame
 * other origins and a blocked iframe is just an empty box.
 */
export function VideoEmbed({ url, title }: { url: string; title?: string }) {
  const video = parseVideo(url, MEDIA_ORIGINS);
  if (!video) return null;

  const label = title?.trim() || "Product video";

  if (video.kind === "link") {
    return (
      <a
        href={video.src}
        target="_blank"
        rel="noopener noreferrer"
        className="tap-target inline-flex items-center gap-2 rounded-sm text-[0.9375rem] font-semibold text-brand hover:underline"
      >
        {label}
        <ExternalLink aria-hidden className="size-4" />
      </a>
    );
  }

  if (video.kind === "file") {
    return (
      <video
        controls
        preload="metadata"
        className="aspect-video w-full rounded-md bg-[#0b1016] ring-1 ring-rule"
        aria-label={label}
      >
        <source src={video.src} />
      </video>
    );
  }

  return (
    <div className="relative aspect-video overflow-hidden rounded-md bg-[#0b1016] ring-1 ring-rule">
      <iframe
        src={video.src}
        title={label}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="absolute inset-0 size-full border-0"
      />
    </div>
  );
}
