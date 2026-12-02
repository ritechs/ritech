/**
 * Environment configuration, validated once at start-up. The process refuses
 * to boot with a missing secret or an insecure production setting, rather
 * than running in a half-configured state.
 */
import { z } from "zod";

const bool = (def: boolean) =>
  z
    .enum(["true", "false", "1", "0", ""])
    .optional()
    .transform((v) => (v === undefined || v === "" ? def : v === "true" || v === "1"));
const csv = z
  .string()
  .optional()
  .transform((v) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []));

/**
 * Is the database on this machine or on a private container network?
 *
 * Those connections never leave the host, so they need no TLS. A single-label
 * host name (no dot) is a container or service name — "postgres", but also the
 * generated ones a platform gives a database, such as Dokploy's
 * "ritechs-ritechs-baxkfc". Anything reachable over the internet has a dotted
 * name or a public IP address, and must use TLS.
 */
function isPrivateDatabaseHost(url: string): boolean {
  let host: string;
  try {
    host = new URL(url).hostname;
  } catch {
    return false;
  }
  if (host.startsWith("[")) host = host.slice(1, -1);
  return host === "localhost" || host === "127.0.0.1" || host === "::1" || !host.includes(".");
}

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    HOST: z.string().default("0.0.0.0"),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),

    DATABASE_URL: z.string().min(1),
    DATABASE_SSL: bool(false),
    DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),

    /** Public origin of the website, e.g. https://ritechs.org. Auth links in emails point here. */
    WEB_URL: z.url(),
    /** Extra origins allowed to call the API from a browser (comma-separated). WEB_URL is always allowed. */
    TRUSTED_ORIGINS: csv,

    BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters (openssl rand -base64 48)."),
    /** Server-to-server token used by the Next.js server; exempt from per-IP rate limits. */
    INTERNAL_API_TOKEN: z.string().min(32).optional(),

    /**
     * Reverse proxies whose X-Forwarded-For we believe (IPs or CIDRs): the load
     * balancer, Cloudflare ranges and the Next.js server. Empty = use the TCP peer.
     */
    TRUSTED_PROXIES: csv,
    /** Optional single-value header set by a trusted edge, e.g. "cf-connecting-ip". Read only from trusted proxies. */
    CLIENT_IP_HEADER: z.string().toLowerCase().optional(),
    /**
     * Shared secret between the website and the API when they run on different hosts
     * (e.g. Vercel + the API on a VPS). The website's proxy sends it with the visitor's IP, which
     * the API then trusts instead of the TCP peer. Never send it to browsers.
     */
    EDGE_PROXY_SECRET: z.string().min(32, "EDGE_PROXY_SECRET must be at least 32 characters (openssl rand -base64 48).").optional(),

    /**
     * When true, admins must turn on two-step verification before using the admin area.
     * Off by default: everyone (admins included) may turn it on in My Account → Security.
     */
    REQUIRE_STAFF_2FA: bool(false),
    PASSWORD_BREACH_CHECK: bool(true),
    TURNSTILE_SECRET_KEY: z.string().optional(),

    /**
     * SMTP server. SMTP_USER and SMTP_PASS are what turn sending on: without them
     * the API falls back to SMTP_URL, and without that it writes to the dev outbox.
     * For Gmail, SMTP_PASS must be an app password, not the account password.
     */
    SMTP_HOST: z.string().default("smtp.gmail.com"),
    SMTP_PORT: z.coerce.number().int().positive().default(465),
    SMTP_USER: z.string().min(1).optional(),
    SMTP_PASS: z.string().min(1).optional(),
    /** Explicit TLS mode. When unset it is inferred from the port (465 = implicit TLS). */
    SMTP_SECURE: z
      .string()
      .optional()
      .transform((v) => (v === undefined ? undefined : v === "true")),
    SMTP_FROM_NAME: z.string().optional(),
    SMTP_FROM_EMAIL: z.email().optional(),
    /**
     * Older single-URL form (smtps://user:pass@host:465). Read only when SMTP_USER/SMTP_PASS
     * are unset, so a deployment that still has it keeps sending until it is migrated.
     */
    SMTP_URL: z.string().optional(),
    /** From address used when SMTP_FROM_EMAIL is unset. */
    MAIL_FROM: z.string().default("RiTECHS <no-reply@ritechs.org>"),
    /** Where security notifications (new IP blocks, account lockouts) go. */
    SECURITY_ALERT_EMAIL: z.email().optional(),

    /**
     * Uploaded files live in Cloudflare R2 (S3 API); nothing is written to local disk.
     * R2 → your bucket → Settings → S3 API gives the endpoint (no bucket name at the end).
     */
    R2_ENDPOINT: z.url({ message: "is required: https://<account-id>.r2.cloudflarestorage.com" }),
    R2_BUCKET: z.string().min(1, "is required (Cloudflare R2 bucket name)"),
    R2_ACCESS_KEY_ID: z.string().min(1, "is required (R2 API token with Object Read & Write)"),
    R2_SECRET_ACCESS_KEY: z.string().min(1, "is required (R2 API token with Object Read & Write)"),
    S3_REGION: z.string().default("auto"),
    /** The bucket's public address (r2.dev or a connected domain such as https://media.ritechs.org). */
    MEDIA_PUBLIC_URL: z.url({ message: "is required: the R2 bucket's public URL, e.g. https://media.ritechs.org" }),
    /** Where files uploaded to the old site are served: the old server, or a copy made with `legacy:assets` (e.g. "/legacy"). */
    LEGACY_ASSET_BASE: z.union([z.url(), z.string().regex(/^\/[\w/-]*$/)]).default("https://ritechs.org"),

    /** Run the job worker inside the API process (fine for one server). Use `npm run start:worker` to split it out. */
    WORKER_IN_PROCESS: bool(true),
    /**
     * For databases that pause when idle (Neon, Supabase): poll the job queue and IP rules
     * rarely instead of every second, so the database can sleep between visits and stays
     * within free or low compute hours. Jobs created by this process still run at once.
     */
    DB_SCALE_TO_ZERO: bool(false),
    /** Next.js on-demand revalidation endpoint and its secret. */
    WEB_REVALIDATE_URL: z.url().optional(),
    REVALIDATE_SECRET: z.string().min(24).optional(),
  })
  .superRefine((e, ctx) => {
    if (e.NODE_ENV !== "production") return;
    const fail = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (!e.WEB_URL.startsWith("https://")) fail("WEB_URL", "must be https in production");
    for (const o of e.TRUSTED_ORIGINS) if (!o.startsWith("https://")) fail("TRUSTED_ORIGINS", `${o} must be https in production`);
    if (!(e.SMTP_USER && e.SMTP_PASS) && !e.SMTP_URL)
      fail("SMTP_USER", "and SMTP_PASS (or SMTP_URL) are required in production (verification and reset emails)");
    if (!e.INTERNAL_API_TOKEN) fail("INTERNAL_API_TOKEN", "is required in production");
    if (!e.DATABASE_SSL && !isPrivateDatabaseHost(e.DATABASE_URL))
      fail("DATABASE_SSL", "must be true when the database is reached over the internet (a managed database such as Neon)");
  });

export type Env = z.infer<typeof schema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const lines = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid environment configuration:\n${lines}`);
  }
  return Object.freeze(parsed.data);
}

export const ENV = Symbol("ENV");
