import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

/**
 * /robots.txt. Until now the origin served none, so Cloudflare answered with
 * its own content-signals notice — no rules and no site map, which is why
 * crawlers had nothing pointing them at one.
 *
 * The disallowed paths are the signed-in areas. They are already noindex and
 * behind a session, so this only saves crawlers the walk; it is not what keeps
 * them private.
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteConfig.url.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/dashboard/", "/account/", "/api/", "/internal/", "/login", "/register", "/reset-password", "/forgot-password", "/newsletter/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
