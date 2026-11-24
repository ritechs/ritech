"use client";

import { Spinner } from "@/components/ui/spinner";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { hrefOf, searchSite, type SearchGroup } from "@/lib/api/site-search";
import { navItemLinks, primaryNav } from "@/lib/site";
import { displayName } from "@/lib/text";

type Result = { total: number; groups: SearchGroup[] };
type Status = { kind: "idle" } | { kind: "loading" } | { kind: "error" } | { kind: "done"; query: string; result: Result };

const SUGGESTIONS = ["mentorship", "conference", "training", "membership", "publication"];

/** Menu entries whose label or address contains the query: the quickest way to a section. */
function matchingPages(query: string) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const seen = new Set<string>();
  return primaryNav
    .flatMap((item) => navItemLinks(item).map((l) => ({ ...l, section: item.label })))
    .filter((l) => {
      if (seen.has(l.href) || l.href.startsWith("http")) return false;
      const hit = l.label.toLowerCase().includes(q) || l.href.toLowerCase().includes(q);
      if (hit) seen.add(l.href);
      return hit;
    })
    .slice(0, 5);
}

/** Site search: searches publications as you type (debounced), with loading, empty and error states. */
export function SearchDialog({ trigger }: { trigger: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const abortRef = useRef<AbortController | null>(null);

  // "/" or Ctrl/Cmd+K opens search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = target.closest("input, textarea, select, [contenteditable=true]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function run(q: string) {
    abortRef.current?.abort();
    if (!q.trim()) {
      setStatus({ kind: "idle" });
      return;
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus({ kind: "loading" });
    try {
      const result = await searchSite(q.trim(), controller.signal);
      setStatus({ kind: "done", query: q.trim(), result });
    } catch (err) {
      if ((err as Error).name !== "AbortError") setStatus({ kind: "error" });
    }
  }

  useEffect(() => {
    const t = setTimeout(() => void run(query), 250);
    return () => clearTimeout(t);
  }, [query]);

  // Sections of the site matching what was typed; these need no request.
  const pages = status.kind === "done" ? matchingPages(status.query) : [];

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) {
          abortRef.current?.abort();
          setQuery("");
          setStatus({ kind: "idle" });
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent closeLabel="Close search" className="sm:top-[10vh]">
        <DialogTitle className="sr-only">Search RiTECHS</DialogTitle>
        <DialogDescription className="sr-only">Search conferences, events, news, mentors, training and publications.</DialogDescription>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            void run(query);
          }}
          className="flex items-center gap-3 border-b border-rule px-5 pr-16 focus-within:bg-brand-wash/40"
        >
          <Search className="size-5 shrink-0 text-faint-ink" aria-hidden />
          <label htmlFor="site-search" className="sr-only">
            Search the site
          </label>
          <input
            id="site-search"
            type="search"
            autoFocus
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conferences, mentors, news, publications…"
            className="h-16 w-full bg-transparent text-[1.0625rem] text-ink outline-none placeholder:text-faint-ink [&::-webkit-search-cancel-button]:appearance-none"
          />
          {status.kind === "loading" && (
            <>
              <Spinner className="text-faint-ink" />
              <span className="sr-only">Searching…</span>
            </>
          )}
        </form>

        <div className="min-h-40 overflow-y-auto px-2 py-3" aria-live="polite" aria-busy={status.kind === "loading"}>
          {status.kind === "idle" && (
            <div className="px-3 py-2">
              <p className="text-sm text-muted-ink">Try searching for</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => setQuery(s)}
                      className="inline-flex h-11 items-center rounded-full border border-rule px-3.5 text-sm text-ink hover:border-brand/50 hover:text-brand"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {status.kind === "error" && (
            <p role="alert" className="flex items-start gap-2.5 px-3 py-2 text-sm text-ink">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
              Search isn&apos;t available right now. Check your connection and try again.
            </p>
          )}

          {status.kind === "done" && status.result.total === 0 && pages.length === 0 && (
            <div className="px-3 py-2">
              <p className="font-serif text-lg text-ink">Nothing matches &ldquo;{status.query}&rdquo;.</p>
              <p className="mt-1 text-sm text-muted-ink">Try fewer words, a person&apos;s surname, or a section such as &ldquo;mentorship&rdquo;.</p>
            </div>
          )}

          {status.kind === "done" &&
            status.result.groups.map((group) => (
              <section key={group.kind} className="mb-1">
                <h3 className="px-3 pt-2 pb-1 text-xs font-semibold tracking-[0.08em] text-faint-ink uppercase">{group.label}</h3>
                <ul>
                  {group.items.map((hit) => (
                    <li key={`${hit.kind}:${hit.slug}:${hit.title}`}>
                      <Link
                        href={hrefOf(hit)}
                        onClick={() => setOpen(false)}
                        className="block rounded-md px-3 py-2.5 hover:bg-brand-wash focus-visible:bg-brand-wash"
                      >
                        <span className="block font-serif text-[1.0625rem] leading-snug text-ink">
                          {hit.kind === "mentor" ? displayName(hit.title) : hit.title}
                        </span>
                        {hit.description && <span className="mt-0.5 block text-[0.8125rem] leading-snug text-muted-ink">{hit.description}</span>}
                        {hit.meta && <span className="mt-0.5 block text-xs text-faint-ink">{hit.meta}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}

          {status.kind === "done" && pages.length > 0 && (
            <section>
              <h3 className="px-3 pt-2 pb-1 text-xs font-semibold tracking-[0.08em] text-faint-ink uppercase">Go to</h3>
              <ul>
                {pages.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} onClick={() => setOpen(false)} className="block rounded-md px-3 py-2.5 hover:bg-brand-wash focus-visible:bg-brand-wash">
                      <span className="block text-[0.9375rem] text-ink">{p.label}</span>
                      <span className="mt-0.5 block text-xs text-faint-ink">{p.section}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="hidden border-t border-rule bg-paper px-5 py-2.5 text-xs text-faint-ink sm:block">
          Press <kbd className="rounded border border-rule-strong bg-surface px-1.5 font-sans">/</kbd> anywhere to search.
        </div>
      </DialogContent>
    </Dialog>
  );
}
