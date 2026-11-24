/**
 * Site search: one query across everything the public site shows.
 *
 * The header's search box used to look at publications only, so it found
 * nothing until publications were added. This searches conferences, events,
 * news, mentors, training courses, editable pages and publications together,
 * and returns a short list per kind. Public (published) rows only.
 *
 * Matching is a case-insensitive "contains" on the fields a visitor would type
 * (titles, names, affiliations, summaries), plus the existing full-text columns
 * on publications and mentors so that word stems and multi-word queries work.
 * The caller turns `kind` + `slug` into a link, so the API keeps no page routes.
 */
import { Injectable } from "@nestjs/common";
import { schema, type Database } from "@ritechs/db";
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { InjectDb } from "../../database/database.module.js";
import { likeEscape } from "../../common/http.js";

export type SearchKind = "publication" | "conference" | "event" | "news" | "mentor" | "training" | "page";

export type SearchHit = {
  kind: SearchKind;
  /** Identifies the row; the website builds the link from kind + slug. */
  slug: string;
  title: string;
  /** One line under the title: a summary, excerpt or affiliation. */
  description: string | null;
  /** Small print: date, location or category. */
  meta: string | null;
};

export type SearchResult = { query: string; total: number; items: SearchHit[] };

/** Visible characters of rich text or plain text, cut to a single short line. */
const line = (value: string | null | undefined, max = 140): string | null => {
  if (!value) return null;
  const text = value
    .replace(/<[^>]+>/g, " ")
    .replace(/&(nbsp|amp|lt|gt|quot|#39);/gi, (m) => ({ "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" })[m.toLowerCase()] ?? " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…`;
};

/** "9 Jul 2027": short enough for the small print under a result. */
const dateLabel = (value: Date | string | null): string | null => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
};

const joinMeta = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" · ") || null;

@Injectable()
export class SearchService {
  constructor(@InjectDb() private readonly db: Database) {}

  /** @param limit how many hits to return per kind (the dialog shows a few of each). */
  async search(query: string, limit = 5): Promise<SearchResult> {
    const q = query.trim();
    if (q.length < 2) return { query: q, total: 0, items: [] };
    const like = `%${likeEscape(q)}%`;

    const [publications, conferences, events, news, mentors, training, pages] = await Promise.all([
      this.publications(q, like, limit),
      this.conferences(like, limit),
      this.events(like, limit),
      this.news(like, limit),
      this.mentors(q, like, limit),
      this.training(like, limit),
      this.pages(like, limit),
    ]);

    // Order of kinds = the order the website lists the groups in.
    const items = [...publications, ...conferences, ...events, ...news, ...mentors, ...training, ...pages];
    return { query: q, total: items.length, items };
  }

  private async publications(q: string, like: string, limit: number): Promise<SearchHit[]> {
    const p = schema.publications;
    const rank = sql`ts_rank(${p.search}, websearch_to_tsquery('english', ${q}))`;
    const rows = await this.db
      .select({ slug: p.slug, title: p.title, authors: p.authors, venue: p.venue, area: p.area, publishedOn: p.publishedOn })
      .from(p)
      .where(and(eq(p.status, "published"), or(sql`${p.search} @@ websearch_to_tsquery('english', ${q})`, ilike(p.title, like))!))
      .orderBy(desc(rank), desc(p.publishedOn))
      .limit(limit);
    return rows.map((r) => ({
      kind: "publication" as const,
      slug: r.slug,
      title: r.title,
      description: line(Array.isArray(r.authors) ? r.authors.join(", ") : r.authors),
      meta: joinMeta(r.area, r.venue, dateLabel(r.publishedOn)),
    }));
  }

  private async conferences(like: string, limit: number): Promise<SearchHit[]> {
    const c = schema.conferences;
    const rows = await this.db
      .select({ slug: c.slug, title: c.title, acronym: c.acronym, summary: c.summary, objective: c.objective, location: c.location, startDate: c.startDate })
      .from(c)
      .where(and(eq(c.status, "published"), or(ilike(c.title, like), ilike(c.acronym, like), ilike(c.summary, like), ilike(c.location, like))!))
      .orderBy(desc(c.startDate))
      .limit(limit);
    return rows.map((r) => ({
      kind: "conference" as const,
      slug: r.slug,
      title: r.acronym && !r.title.includes(r.acronym) ? `${r.acronym} — ${r.title}` : r.title,
      description: line(r.summary ?? r.objective),
      meta: joinMeta(r.location, dateLabel(r.startDate)),
    }));
  }

  private async events(like: string, limit: number): Promise<SearchHit[]> {
    const e = schema.events;
    const rows = await this.db
      .select({ slug: e.slug, title: e.title, summary: e.summary, description: e.description, type: e.type, location: e.location, startsAt: e.startsAt })
      .from(e)
      .where(and(eq(e.status, "published"), or(ilike(e.title, like), ilike(e.summary, like), ilike(e.description, like), ilike(e.location, like))!))
      .orderBy(desc(e.startsAt))
      .limit(limit);
    return rows.map((r) => ({
      kind: "event" as const,
      slug: r.slug,
      title: r.title,
      description: line(r.summary ?? r.description),
      meta: joinMeta(r.type, r.location, dateLabel(r.startsAt)),
    }));
  }

  private async news(like: string, limit: number): Promise<SearchHit[]> {
    const n = schema.newsPosts;
    const rows = await this.db
      .select({ slug: n.slug, title: n.title, excerpt: n.excerpt, category: n.category, publishedAt: n.publishedAt })
      .from(n)
      .where(and(eq(n.status, "published"), sql`${n.publishedAt} <= now()`, or(ilike(n.title, like), ilike(n.excerpt, like), ilike(n.body, like), ilike(n.category, like))!))
      .orderBy(desc(n.publishedAt))
      .limit(limit);
    return rows.map((r) => ({
      kind: "news" as const,
      slug: r.slug,
      title: r.title,
      description: line(r.excerpt),
      meta: joinMeta(r.category, dateLabel(r.publishedAt)),
    }));
  }

  private async mentors(q: string, like: string, limit: number): Promise<SearchHit[]> {
    const m = schema.memberProfiles;
    const visible: SQL = and(eq(m.type, "mentor"), eq(m.status, "approved"), eq(m.showInDirectory, true))!;
    const rows = await this.db
      .select({ slug: m.slug, firstName: m.firstName, lastName: m.lastName, position: m.position, affiliation: m.affiliation, city: m.city, researchField: m.researchField, featured: m.featured })
      .from(m)
      .where(
        and(
          visible,
          or(
            sql`${m.search} @@ websearch_to_tsquery('simple', ${q})`,
            ilike(sql`${m.firstName} || ' ' || ${m.lastName}`, like),
            ilike(m.affiliation, like),
            ilike(m.position, like),
            ilike(m.researchField, like),
          )!,
        ),
      )
      .orderBy(desc(m.featured))
      .limit(limit);
    return rows.map((r) => ({
      kind: "mentor" as const,
      slug: r.slug,
      title: `${r.firstName} ${r.lastName}`.trim(),
      description: line(joinMeta(r.position, r.affiliation)),
      meta: joinMeta(r.researchField, r.city),
    }));
  }

  private async training(like: string, limit: number): Promise<SearchHit[]> {
    const c = schema.mentorCourses;
    const m = schema.memberProfiles;
    const rows = await this.db
      .select({ title: c.title, description: c.description, mentorSlug: m.slug, firstName: m.firstName, lastName: m.lastName })
      .from(c)
      .innerJoin(m, eq(m.userId, c.userId))
      .where(and(eq(c.active, true), eq(m.status, "approved"), eq(m.showInDirectory, true), or(ilike(c.title, like), ilike(c.description, like))!))
      .limit(limit);
    return rows.map((r) => ({
      kind: "training" as const,
      // Courses have no page of their own: the link opens the mentor who teaches it.
      slug: r.mentorSlug,
      title: r.title,
      description: line(r.description),
      meta: `with ${r.firstName} ${r.lastName}`.trim(),
    }));
  }

  private async pages(like: string, limit: number): Promise<SearchHit[]> {
    const p = schema.pages;
    const rows = await this.db
      .select({ slug: p.slug, title: p.title, intro: p.intro, metaDescription: p.metaDescription })
      .from(p)
      .where(and(eq(p.status, "published"), or(ilike(p.title, like), ilike(p.intro, like), ilike(p.body, like), ilike(p.metaDescription, like))!))
      .limit(limit);
    return rows.map((r) => ({
      kind: "page" as const,
      slug: r.slug,
      title: r.title,
      description: line(r.intro ?? r.metaDescription),
      meta: null,
    }));
  }
}
