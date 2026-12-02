import { DomUtils, parseDocument } from "htmlparser2";

type SponsorPackage = { tier: string; price: string; html: string };

/** Some imported conferences stored the sponsorship prospectus after the author instructions. */
export function conferenceSections(html = "") {
  const packages: SponsorPackage[] = [];
  const result = { submission: html, packages, invitation: "", whyTitle: "", whyHtml: "", awardsHtml: "" };
  if (!/sponsor/i.test(html)) return result;

  const blocks = parseDocument(html).children;
  const heading = (block: (typeof blocks)[number]) =>
    block.type === "tag" && /^(p|h[1-6])$/.test(block.name) ? DomUtils.textContent(block).trim() : "";
  const tierHeading = /^(?:\d+[.)]\s*)?(.+?\bSponsor)\s*[—–-]\s*((?:US\s*)?\$[\d,.]+)\s*$/i;
  const first = blocks.findIndex((block) => tierHeading.test(heading(block)));
  if (first < 0) return result;

  const before = blocks.slice(0, first);
  // The invitation can share its paragraph with the copyright download link.
  const lastParagraph = before.findLast((block) => heading(block));
  if (lastParagraph?.type === "tag") {
    const invite = /\bWe are looking for sponsors?\b.*$/i;
    const visit = (node: (typeof blocks)[number]) => {
      if (node.type === "text") {
        const match = invite.exec(node.data);
        if (match) {
          result.invitation = match[0];
          node.data = node.data.slice(0, match.index);
        }
      } else if ("children" in node) node.children.forEach(visit);
    };
    visit(lastParagraph);
  }
  result.submission = DomUtils.getOuterHTML(before).trim();

  let section: "packages" | "why" | "awards" = "packages";
  for (const block of blocks.slice(first)) {
    const title = heading(block);
    const tier = tierHeading.exec(title);
    if (tier) {
      section = "packages";
      packages.push({ tier: tier[1], price: tier[2], html: "" });
    } else if (/^Why Sponsor\b/i.test(title)) {
      section = "why";
      result.whyTitle = title;
    } else if (/^Best Paper Awards\s*:?$/i.test(title)) {
      section = "awards";
    } else {
      const fragment = DomUtils.getOuterHTML(block);
      if (section === "why") result.whyHtml += fragment;
      else if (section === "awards") result.awardsHtml += fragment;
      else packages[packages.length - 1].html += fragment;
    }
  }
  return result;
}

export type AwardRow = { title: string; prize: string };

/**
 * The old site stored Best Paper Awards as a two-column table; the import
 * flattened it into one block per cell ("Award", "Prize", then each title
 * followed by its prize). Pair them back up so the page can show a real table.
 *
 * Returns nothing when the text does not read as a flattened table — prose, an
 * odd number of cells, or a second column that does not look like an amount —
 * and the caller then renders the rich text unchanged.
 */
export function awardRows(html = ""): AwardRow[] {
  if (!html.trim()) return [];
  const cells = parseDocument(html)
    .children.filter((block) => block.type === "tag")
    .map((block) => DomUtils.textContent(block).replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const headed = cells.length > 1 && /^awards?$/i.test(cells[0]!) && /^(?:prizes?|amounts?)$/i.test(cells[1]!);
  const body = headed ? cells.slice(2) : cells;
  if (body.length < 4 || body.length % 2 !== 0) return [];

  const rows: AwardRow[] = [];
  for (let i = 0; i < body.length; i += 2) rows.push({ title: body[i]!, prize: body[i + 1]! });
  // Every second cell must read as a prize, and no title may, or this is prose.
  const prizeLike = (v: string) => /^(?:us\s*)?[$€£₹]\s*[\d,.]+/i.test(v) || /^[\d,.]+\s*(?:usd|eur|gbp|bdt|taka)\b/i.test(v);
  return rows.every((r) => prizeLike(r.prize) && !prizeLike(r.title)) ? rows : [];
}
