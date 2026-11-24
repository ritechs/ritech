/** Site search for the browser (header search dialog), through the site's same-origin /api. */
import { routes } from "@/lib/site";

export type SearchKind = "publication" | "conference" | "event" | "news" | "mentor" | "training" | "page";

export type SearchHit = {
  kind: SearchKind;
  slug: string;
  title: string;
  description: string | null;
  meta: string | null;
};

export type SearchGroup = { kind: SearchKind; label: string; items: SearchHit[] };

/** Heading shown above each group, and the order the groups appear in. */
const GROUPS: { kind: SearchKind; label: string }[] = [
  { kind: "publication", label: "Publications" },
  { kind: "conference", label: "Conferences" },
  { kind: "event", label: "Events" },
  { kind: "news", label: "News" },
  { kind: "mentor", label: "Mentors" },
  { kind: "training", label: "Training" },
  { kind: "page", label: "Pages" },
];

/** Where a hit links to. Courses have no page of their own, so they open their mentor. */
export function hrefOf(hit: SearchHit): string {
  switch (hit.kind) {
    case "publication":
      return routes.publication(hit.slug);
    case "conference":
      return routes.conference(hit.slug);
    case "event":
      return `/events/${hit.slug}`;
    case "news":
      return routes.newsArticle(hit.slug);
    case "mentor":
    case "training":
      return routes.mentor(hit.slug);
    case "page":
      return `/${hit.slug.replace(/^\//, "")}`;
  }
}

/** Client-callable search with cancellation. Returns the hits grouped, in a fixed order. */
export async function searchSite(query: string, signal?: AbortSignal): Promise<{ total: number; groups: SearchGroup[] }> {
  const qs = new URLSearchParams({ q: query, limit: "5" });
  const res = await fetch(`/api/search?${qs}`, { signal, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Search failed with status ${res.status}`);
  const data = (await res.json()) as { total: number; items: SearchHit[] };
  const groups = GROUPS.map((g) => ({ ...g, items: data.items.filter((i) => i.kind === g.kind) })).filter((g) => g.items.length > 0);
  return { total: data.total, groups };
}
