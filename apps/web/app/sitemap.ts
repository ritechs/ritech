import type { MetadataRoute } from "next";
import { getConferences, getCustomPages, getMentors, getNews, getProducts } from "@/lib/server/content";
import { getAllPublications } from "@/lib/api/publications";
import { siteConfig } from "@/lib/site";

/**
 * The site map search engines read at /sitemap.xml.
 *
 * It is built from the same cached loaders the pages use, so it carries their
 * `cacheTag`s: when the API revalidates "conferences" or "news" after an edit,
 * this is rebuilt with them and never drifts from what is actually published.
 *
 * Only addresses that return a page belong here. Conferences that live on
 * another site are left out — they have no page here to crawl — as are the
 * sign-in, account and admin areas, which are private and already noindex.
 */

const BASE = siteConfig.url.replace(/\/$/, "");

/** Pages that exist as files rather than records, with how much they matter relative to each other. */
const STATIC_ROUTES: [path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]][] = [
  ["/", 1, "weekly"],
  ["/conference", 0.9, "weekly"],
  ["/publications", 0.9, "weekly"],
  ["/mentorship", 0.9, "weekly"],
  ["/news", 0.8, "weekly"],
  ["/membership", 0.8, "monthly"],
  ["/gallery", 0.7, "monthly"],
  ["/event", 0.7, "weekly"],
  ["/seminar", 0.6, "monthly"],
  ["/poster", 0.6, "monthly"],
  ["/archives", 0.6, "monthly"],
  ["/publication", 0.6, "monthly"],
  ["/aboutus", 0.6, "yearly"],
  ["/mission", 0.5, "yearly"],
  ["/corevalue", 0.5, "yearly"],
  ["/future-goal", 0.5, "yearly"],
  ["/why-join", 0.5, "yearly"],
  ["/benefits", 0.5, "yearly"],
  ["/team", 0.5, "monthly"],
  ["/success-stories", 0.6, "monthly"],
  ["/solutions", 0.5, "yearly"],
  ["/products", 0.8, "monthly"],
  ["/procedure", 0.5, "yearly"],
  ["/subscription", 0.5, "monthly"],
  ["/eLearning", 0.5, "monthly"],
  ["/botcamp", 0.5, "monthly"],
  ["/cyber4me", 0.5, "monthly"],
  ["/research-adda", 0.5, "monthly"],
  ["/academic-modification", 0.5, "yearly"],
  ["/TrainingPartner", 0.5, "yearly"],
  ["/page-mentor", 0.5, "yearly"],
  ["/page-mentee", 0.5, "yearly"],
  ["/privacy", 0.3, "yearly"],
];

/** A record's own date when it has one; otherwise none, rather than today's date pretending to be a change. */
const when = (value?: string | null) => {
  if (!value) return {};
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? {} : { lastModified: date };
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // One slow loader should not cost the whole site map; a failed section is left out.
  const [conferences, news, mentors, pages, publications, products] = await Promise.all([
    getConferences().catch(() => []),
    getNews().catch(() => []),
    getMentors().catch(() => []),
    getCustomPages().catch(() => []),
    getAllPublications().catch(() => []),
    getProducts().catch(() => []),
  ]);

  return [
    ...STATIC_ROUTES.map(([path, priority, changeFrequency]) => ({ url: `${BASE}${path}`, priority, changeFrequency })),
    ...conferences
      .filter((c) => !c.externalUrl)
      .map((c) => ({ url: `${BASE}/conferences/${encodeURIComponent(c.slug)}`, priority: 0.8, changeFrequency: "weekly" as const })),
    ...news.map((n) => ({ url: `${BASE}/news/${encodeURIComponent(n.slug)}`, priority: 0.6, changeFrequency: "yearly" as const, ...when(n.date) })),
    ...publications.map((p) => ({ url: `${BASE}/publications/${encodeURIComponent(p.slug)}`, priority: 0.6, changeFrequency: "yearly" as const })),
    ...mentors.map((m) => ({ url: `${BASE}/mentorship/${encodeURIComponent(m.slug)}`, priority: 0.5, changeFrequency: "monthly" as const })),
    ...pages.map((p) => ({ url: `${BASE}/pages/${encodeURIComponent(p.slug)}`, priority: 0.4, changeFrequency: "monthly" as const })),
    ...products.map((p) => ({ url: `${BASE}/products/${encodeURIComponent(p.slug)}`, priority: 0.7, changeFrequency: "monthly" as const })),
  ];
}
