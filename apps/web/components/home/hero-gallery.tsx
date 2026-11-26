"use client";

import { useState } from "react";
import Image from "next/image";
import { isOptimisable, legacyAsset } from "@/lib/assets";

export type HeroPhoto = { url: string; alt: string };

/**
 * A few photos from past events, beside the hero's countdown.
 *
 * Most of these files still live on the old server, so any of them may fail.
 * A broken one is dropped from the mosaic, and if none load the whole block
 * removes itself rather than leaving grey boxes in the hero.
 */
export function HeroGallery({ photos, className = "" }: { photos: HeroPhoto[]; className?: string }) {
  const [ok, setOk] = useState<boolean[]>(() => photos.map(() => true));
  const live = photos.filter((_, i) => ok[i]);
  if (live.length === 0) return null;

  const drop = (i: number) => setOk((prev) => (prev[i] === false ? prev : prev.map((v, n) => (n === i ? false : v))));

  return (
    <div aria-hidden className={`grid grid-cols-3 gap-2 ${className}`}>
      {photos.map((p, i) =>
        ok[i] ? (
          <figure key={p.url} className="relative aspect-[4/3] overflow-hidden rounded-lg border border-white/15 bg-white/5">
            <Image
              src={legacyAsset(p.url)}
              alt=""
              fill
              unoptimized={!isOptimisable(p.url)}
              sizes="(min-width: 1024px) 10rem, 30vw"
              className="object-cover"
              onError={() => drop(i)}
              ref={(img) => {
                // An image can fail before hydration attaches onError; catch that on mount.
                if (img?.complete && img.naturalWidth === 0) drop(i);
              }}
            />
          </figure>
        ) : null,
      )}
    </div>
  );
}
