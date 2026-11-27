/**
 * Recovers the old site's images from a Next.js deployment that still has them
 * cached, when the server they came from is gone.
 *
 * The old files lived at https://ritechs.org/uploads/... That host now serves
 * the new site, so the originals are unreachable — but a Vercel deployment
 * that rendered those pages keeps optimised copies in its image cache, and
 * those can still be fetched.
 *
 *   node tools/recover-legacy-images.mjs
 *   node tools/recover-legacy-images.mjs --base https://ritech-psi.vercel.app --list tools/legacy-files.txt
 *
 * Files land in ./recovered/uploads/, keeping their original names so they can
 * be copied straight into the bucket. What cannot be recovered is listed in
 * recovered/missing.txt.
 *
 * Caveats, unavoidable: the copies come from an image optimiser, so they are
 * re-encoded and no larger than the biggest size the old pages asked for.
 * PDFs and SVGs were never optimised, so they are not in that cache at all.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const args = new Map();
for (let i = 2; i < process.argv.length; i += 2) args.set(process.argv[i].replace(/^--/, ""), process.argv[i + 1]);

const BASE = (args.get("base") ?? "https://ritech-psi.vercel.app").replace(/\/$/, "");
const LIST = args.get("list") ?? path.join(import.meta.dirname, "legacy-files.txt");
const ORIGIN = (args.get("origin") ?? "https://ritechs.org").replace(/\/$/, "");
const OUT = args.get("out") ?? "recovered";
const CONCURRENCY = Number(args.get("jobs") ?? 4);

/** Next's default widths, largest first: the cache only holds sizes the pages actually asked for. */
const WIDTHS = [3840, 2048, 1920, 1200, 1080, 828, 750, 640, 384, 256, 128, 96, 64, 48, 32, 16];

/** Ask for the original format first, so a .jpg stays a JPEG; fall back to WebP. */
const acceptFor = (file) => (/\.png$/i.test(file) ? ["image/png", "image/webp"] : ["image/jpeg", "image/webp"]);

async function fetchOne(file) {
  const url = `${ORIGIN}/${file.replace(/^\//, "")}`;
  for (const accept of acceptFor(file)) {
    for (const w of WIDTHS) {
      const target = `${BASE}/_next/image?url=${encodeURIComponent(url)}&w=${w}&q=75`;
      let res;
      try {
        res = await fetch(target, { headers: { accept }, signal: AbortSignal.timeout(25_000) });
      } catch {
        continue;
      }
      if (!res.ok) continue;
      const type = res.headers.get("content-type") ?? "";
      if (!type.startsWith("image/")) continue;
      const body = Buffer.from(await res.arrayBuffer());
      if (body.byteLength < 100) continue;
      return { body, width: w, type };
    }
  }
  return null;
}

const files = (await readFile(LIST, "utf8")).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const images = files.filter((f) => /\.(jpe?g|png)$/i.test(f));
const skipped = files.filter((f) => !/\.(jpe?g|png)$/i.test(f));

await mkdir(path.join(OUT, "uploads"), { recursive: true });
console.log(`${images.length} images to recover from ${BASE} (${skipped.length} PDFs/SVGs/other cannot be, see missing.txt)`);

const missing = [...skipped];
let done = 0;
let saved = 0;

async function worker(queue) {
  for (;;) {
    const file = queue.pop();
    if (!file) return;
    const got = await fetchOne(file);
    done++;
    if (got) {
      saved++;
      await writeFile(path.join(OUT, file.replace(/^\//, "")), got.body);
      if (saved % 10 === 0 || done === images.length) console.log(`  ${done}/${images.length} — saved ${saved}`);
    } else {
      missing.push(file);
    }
  }
}

const queue = [...images];
await Promise.all(Array.from({ length: Math.max(1, CONCURRENCY) }, () => worker(queue)));
await writeFile(path.join(OUT, "missing.txt"), missing.join("\n") + "\n");

console.log(`\nRecovered ${saved} of ${images.length} images into ${OUT}/uploads/`);
console.log(`${missing.length} could not be recovered; they are listed in ${OUT}/missing.txt`);
