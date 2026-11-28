/**
 * Recovers the old site's uploads now that the server hosting them is gone.
 *
 * Two sources, tried in this order:
 *
 *   1. The Internet Archive. Returns the ORIGINAL bytes, at full size, and can
 *      hold anything — PDFs, SVGs, video — not just what an image optimiser
 *      would have touched. One CDX query lists every archived upload, so this
 *      costs a single request before the downloads start.
 *   2. A Next.js deployment that still has the images in its optimiser cache
 *      (the old Vercel site). Only JPEG and PNG, re-encoded and no larger than
 *      the biggest size those pages ever requested — a last resort, but it is
 *      the only source for files the Archive never crawled.
 *
 *   node tools/recover-legacy-images.mjs
 *   node tools/recover-legacy-images.mjs --list recovered/missing.txt --out recovered2
 *   node tools/recover-legacy-images.mjs --skip-wayback        # cache only
 *   node tools/recover-legacy-images.mjs --skip-cache          # archive only
 *
 * Files land in <out>/uploads/ under their original names, ready to copy
 * straight into the bucket. Whatever neither source has is listed in
 * <out>/missing.txt, which can be passed back in as --list for another run.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const args = new Map();
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (!a.startsWith("--")) continue;
  const next = process.argv[i + 1];
  if (next && !next.startsWith("--")) args.set(a.slice(2), next), i++;
  else args.set(a.slice(2), true);
}

const BASE = String(args.get("base") ?? "https://ritech-psi.vercel.app").replace(/\/$/, "");
const LIST = args.get("list") ?? path.join(import.meta.dirname, "legacy-files.txt");
const OUT = args.get("out") ?? "recovered";
const CONCURRENCY = Number(args.get("jobs") ?? 4);
const TIMEOUT = Number(args.get("timeout") ?? 60) * 1000;
/** The old site answered on both names, and each one is a separate cache entry. */
const ORIGINS = String(args.get("origins") ?? "https://ritechs.org,https://www.ritechs.org").split(",");
const ARCHIVE = String(args.get("archive-base") ?? "https://web.archive.org").replace(/\/$/, "");

/** Next's default widths, largest first: the cache only holds sizes the pages asked for. */
const WIDTHS = [3840, 2048, 1920, 1200, 1080, 828, 750, 640, 384, 256, 128, 96, 64, 48, 32, 16];
const isOptimisable = (file) => /\.(jpe?g|png)$/i.test(file);
/** Ask for the original format first, so a .jpg stays a JPEG; fall back to WebP. */
const acceptFor = (file) => (/\.png$/i.test(file) ? ["image/png", "image/webp"] : ["image/jpeg", "image/webp"]);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Never throws. The Archive is slow and rate-limits, so a timeout or a dropped
 * connection is an ordinary outcome here: it costs this one attempt, not the run.
 */
async function get(url, accept) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: accept ? { accept } : {}, redirect: "follow", signal: AbortSignal.timeout(TIMEOUT) });
      // The Archive asks callers to slow down rather than refusing outright.
      if (res.status === 429 || res.status === 503) {
        await wait(2000 * (attempt + 1));
        continue;
      }
      if (!res.ok) return null;
      const type = res.headers.get("content-type") ?? "";
      if (/^text\/html/.test(type)) return null; // an error page, not the file
      // The body is read inside the try as well: the timeout can fire here too.
      const body = Buffer.from(await res.arrayBuffer());
      return body.byteLength < 100 ? null : body;
    } catch {
      await wait(500 * (attempt + 1));
    }
  }
  return null;
}

/** filename -> archive timestamp, from one query over the whole uploads folder. */
async function archiveIndex() {
  const index = new Map();
  for (const origin of ORIGINS) {
    const host = new URL(origin).host;
    const cdx = `${ARCHIVE}/cdx/search/cdx?url=${host}/uploads*&output=json&fl=original,timestamp&filter=statuscode:200&collapse=urlkey&limit=20000`;
    const body = await get(cdx);
    if (!body) continue;
    let rows;
    try {
      rows = JSON.parse(body.toString("utf8"));
    } catch {
      continue;
    }
    for (const [original, timestamp] of rows.slice(1)) {
      const name = decodeURIComponent(original.split("/").pop() ?? "").split("?")[0];
      if (name && !index.has(name)) index.set(name, { original, timestamp });
    }
  }
  return index;
}

async function fromArchive(file, index) {
  const hit = index.get(path.basename(file));
  if (!hit) return null;
  // The id_ suffix returns the bytes as they were, with no Archive banner or rewriting.
  return get(`${ARCHIVE}/web/${hit.timestamp}id_/${hit.original}`);
}

async function fromCache(file) {
  if (!isOptimisable(file)) return null;
  for (const origin of ORIGINS) {
    const inner = `${origin.replace(/\/$/, "")}/${file.replace(/^\//, "")}`;
    for (const accept of acceptFor(file)) {
      for (const w of WIDTHS) {
        const body = await get(`${BASE}/_next/image?url=${encodeURIComponent(inner)}&w=${w}&q=75`, accept);
        if (body) return body;
      }
    }
  }
  return null;
}

const listed = (await readFile(LIST, "utf8")).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
await mkdir(path.join(OUT, "uploads"), { recursive: true });

// Anything already saved is left alone, so a second run picks up where the
// last one stopped instead of fetching hundreds of files again.
const files = listed.filter((f) => !existsSync(path.join(OUT, f.replace(/^\//, ""))));
const already = listed.length - files.length;

const index = args.get("skip-wayback") ? new Map() : await archiveIndex();
if (!args.get("skip-wayback")) console.log(`Internet Archive: ${index.size} archived uploads found`);
console.log(`${files.length} files to recover${already ? ` (${already} already in ${OUT}/uploads, skipped)` : ""}\n`);

const missing = [];
const counts = { archive: 0, cache: 0 };
let done = 0;

async function worker(queue) {
  for (;;) {
    const file = queue.pop();
    if (!file) return;
    let body = null;
    let via = "archive";
    // One unlucky file must never end the run: the rest are still recoverable.
    try {
      body = await fromArchive(file, index);
      if (!body && !args.get("skip-cache")) (body = await fromCache(file)), (via = "cache");
      if (body) await writeFile(path.join(OUT, file.replace(/^\//, "")), body);
    } catch {
      body = null;
    }
    done++;
    if (body) counts[via]++;
    else missing.push(file);
    if (done % 20 === 0 || done === files.length) {
      console.log(`  ${done}/${files.length} — ${counts.archive} from the archive, ${counts.cache} from the cache`);
    }
  }
}

const queue = [...files];
await Promise.all(Array.from({ length: Math.max(1, CONCURRENCY) }, () => worker(queue)));
missing.sort();
await writeFile(path.join(OUT, "missing.txt"), missing.join("\n") + "\n");

console.log(`\nRecovered ${counts.archive + counts.cache} of ${files.length} into ${OUT}/uploads/`);
console.log(`  ${counts.archive} original files from the Internet Archive`);
console.log(`  ${counts.cache} re-encoded copies from the optimiser cache`);
console.log(`${missing.length} not found by either; listed in ${OUT}/missing.txt`);
