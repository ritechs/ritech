import { CalendarCheck2, CalendarClock } from "lucide-react";
import { LegacyImage } from "@/components/media/legacy-image";
import type { GalleryAlbum, Speaker } from "@/lib/types";
import { cn, formatPublicationDate, initials } from "@/lib/utils";

export interface Sponsor {
  name: string;
  logo?: string | null;
  website?: string | null;
}

/**
 * Sponsors and partners as a slow ticker across the top of the page, where
 * they are seen, rather than a grid at the bottom, where they are not.
 *
 * The row is rendered twice and slid by exactly half its width, so the second
 * copy takes over the moment the first leaves — the seam never shows. It holds
 * still while hovered, for anyone reading a name or going for a link, and for
 * anyone who has asked their system for less motion, in which case it simply
 * wraps into rows.
 */
export function SponsorTicker({ sponsors }: { sponsors: Sponsor[] }) {
  if (sponsors.length === 0) return null;
  const Logo = ({ sp }: { sp: Sponsor }) => (
    <span className="relative flex h-14 w-36 shrink-0 items-center justify-center sm:w-44">
      {sp.logo ? (
        <LegacyImage path={sp.logo} alt={sp.name} sizes="176px" fit="contain" fallback={<span className="font-serif text-lg text-brand">{initials(sp.name)}</span>} />
      ) : (
        <span className="text-center text-sm leading-snug font-medium text-muted-ink">{sp.name}</span>
      )}
    </span>
  );

  return (
    <section aria-label="Sponsors and partners" className="border-y border-rule bg-paper">
      <div className="container-site py-7">
        <h2 className="text-center text-xs font-semibold tracking-[0.14em] text-faint-ink uppercase">Sponsors and Partners</h2>
        <div
          className={cn(
            "group relative mt-5 overflow-hidden",
            // Fades the logos out at both ends instead of cutting them off.
            "[mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]",
            "motion-reduce:[mask-image:none] motion-reduce:overflow-visible",
          )}
        >
          <ul className="flex w-max items-center gap-10 motion-safe:animate-[ticker_var(--ticker-duration)_linear_infinite] motion-safe:group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center sm:gap-14"
              style={{ "--ticker-duration": `${Math.max(24, sponsors.length * 7)}s` } as React.CSSProperties}>
            {[...sponsors, ...sponsors].map((sp, i) => (
              // The second pass is the same logos again: present to the eye, not
              // to a screen reader, and dropped entirely when nothing is moving.
              <li key={`${sp.name}-${i}`} aria-hidden={i >= sponsors.length} className={cn(i >= sponsors.length && "motion-reduce:hidden")}>
                {sp.website ? (
                  <a href={sp.website} target="_blank" rel="noopener noreferrer" className="block rounded-md opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100">
                    <Logo sp={sp} />
                  </a>
                ) : (
                  <Logo sp={sp} />
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * The deadlines as a row of cards on a dark band, near the top where they are
 * the thing most readers came for. Dates already past are dimmed and ticked,
 * so the next one to act on is the one that stands out.
 */
export function KeyDatesBand({ dates, today }: { dates: { label: string; date: string }[]; today: string }) {
  if (dates.length === 0) return null;
  return (
    <section aria-labelledby="key-dates-heading" className="bg-brand-deep py-12 text-white md:py-14">
      <div className="container-site">
        <h2 id="key-dates-heading" className="text-center font-headline text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] font-bold uppercase">
          Important Dates
        </h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {dates.map((d) => {
            const past = d.date < today;
            const Icon = past ? CalendarCheck2 : CalendarClock;
            return (
              <li
                key={d.label}
                className={cn(
                  "flex flex-col items-center rounded-2xl border p-6 text-center transition-colors",
                  past ? "border-white/10 bg-white/[0.03]" : "border-highlight/35 bg-white/[0.07]",
                )}
              >
                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-xl",
                    past ? "bg-white/[0.07] text-white/55" : "bg-highlight/20 text-highlight",
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className={cn("mt-4 text-[0.9375rem] leading-snug font-semibold [text-wrap:balance]", past ? "text-white/60" : "text-white")}>{d.label}</span>
                {/* mt-auto, so a label that wraps to two lines does not push its
                    date out of line with the dates either side of it. */}
                <time dateTime={d.date} className={cn("mt-auto pt-2 numerals-tabular", past ? "text-sm text-white/45" : "text-base font-medium text-highlight")}>
                  {formatPublicationDate(d.date)}
                </time>
                {past && <span className="sr-only">(deadline passed)</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/**
 * Photographs from past conferences, laid out as one large frame with smaller
 * ones beside it rather than a uniform grid, which reads as a record of real
 * events instead of a stock strip. Any picture that cannot be loaded takes
 * its frame with it, so a gap in the archive never leaves a hole on the page.
 */
export function ConferenceMoments({ albums, limit = 5 }: { albums: GalleryAlbum[]; limit?: number }) {
  const photos = albums.flatMap((a) => a.photos).slice(0, limit);
  if (photos.length < 3) return null;
  return (
    <section aria-labelledby="moments-heading" className="bg-surface py-14 md:py-16">
      <div className="container-site">
        <h2 id="moments-heading" className="font-headline text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] font-bold text-ink uppercase">
          Moments from past conferences
        </h2>
        <div className="mt-7 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] lg:grid-cols-4">
          {photos.map((p, i) => (
            <figure
              key={p.url}
              className={cn(
                "relative overflow-hidden rounded-xl bg-brand-wash",
                // The first photograph takes four cells, the rest one each.
                i === 0 && "col-span-2 row-span-2",
              )}
            >
              <LegacyImage path={p.url} alt={p.alt} sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"} fallback={<span className="sr-only" />} />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Speakers as large portrait cards rather than a list of thumbnails.
 *
 * People come to a conference page to see who is speaking, and a 56px avatar
 * beside two lines of text does not let them. The portrait is round and large,
 * the name carries the card, and affiliation sits under it; a speaker with no
 * photograph on file keeps the same shape, with their initials in the circle,
 * so one missing picture never breaks the row.
 */
export function SpeakerGrid({ speakers }: { speakers: Speaker[] }) {
  if (speakers.length === 0) return null;
  return (
    <ul className="mt-7 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
      {speakers.map((s) => (
        <li
          key={s.name}
          className="group flex flex-col items-center rounded-2xl border border-rule bg-surface px-5 pt-8 pb-7 text-center transition-shadow hover:shadow-[0_18px_40px_-26px_rgba(32,33,36,0.55)]"
        >
          <span className="relative inline-flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-wash font-serif text-3xl text-brand ring-4 ring-brand-wash sm:size-32">
            <LegacyImage path={s.photo} alt="" sizes="128px" fallback={<span aria-hidden>{initials(s.name)}</span>} />
          </span>
          <p className="mt-5 font-serif text-[1.125rem] leading-snug text-ink [text-wrap:balance] sm:text-[1.25rem]">{s.name}</p>
          {s.role && <p className="mt-1.5 text-sm leading-snug text-muted-ink [text-wrap:balance]">{s.role}</p>}
          {s.organisation && <p className="mt-0.5 text-sm leading-snug font-medium text-brand [text-wrap:balance]">{s.organisation}</p>}
          {/* A rule that fills in on hover: enough to make the card feel alive
              without promising a link the card does not have. */}
          {/* mt-auto on the wrapper, so the rule sits on one line across a row
              whatever length the names and affiliations above it run to. */}
          <span aria-hidden className="mt-auto pt-5">
            <span className="block h-0.5 w-10 rounded-full bg-highlight/40 transition-all duration-300 group-hover:w-16 group-hover:bg-highlight" />
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * What a person is to this conference. Speakers and the organising committee
 * are the same people records in the same list, told apart by this value, so
 * one place has to say which is which — and what to call it on the page.
 */
export const COMMITTEE_ROLES: Record<string, string> = {
  "general-chair": "General Chairs",
  "programme-chair": "Programme Chairs",
  "organising-chair": "Organising Chairs",
  "technical-chair": "Technical Chairs",
  "publication-chair": "Publication Chairs",
  advisor: "Advisory Board",
  committee: "Committee Members",
};

export const isCommittee = (s: Speaker) => !!s.kind && s.kind in COMMITTEE_ROLES;

/**
 * A committee member typed as one line, e.g.
 *   "Prof Dr Selim Ahmed, Dean, World University Bangladesh"
 * The name runs to the first comma and the rest is where they are from, which
 * is how these lines have been written since the old site. A line with no
 * comma is all name.
 */
function splitMember(line: string): { name: string; where?: string } {
  const at = line.indexOf(",");
  if (at === -1) return { name: line.trim() };
  const where = line.slice(at + 1).trim();
  return { name: line.slice(0, at).trim(), ...(where ? { where } : {}) };
}

/**
 * The organising committee, in the same cards as the speakers.
 *
 * Members come from two places and are shown as one: people picked from the
 * speakers directory, and the names typed against each role with an optional
 * portrait beside them. Either way a member without a photograph keeps the
 * card and shows their initials, so the rows stay even.
 */
export function CommitteeSection({ people, groups }: { people: Speaker[]; groups: { role: string; names: string[]; photos?: (string | null)[] }[] }) {
  const sections = [
    ...Object.keys(COMMITTEE_ROLES)
      .map((kind) => ({ key: kind, label: COMMITTEE_ROLES[kind]!, members: people.filter((p) => p.kind === kind) }))
      .filter((g) => g.members.length > 0),
    ...groups
      .filter((g) => g.names.length > 0)
      .map((g) => ({
        key: `text:${g.role}`,
        label: g.role,
        members: g.names.map((line, i) => {
          const { name, where } = splitMember(line);
          const photo = g.photos?.[i];
          return { name, ...(where ? { organisation: where } : {}), ...(photo ? { photo } : {}) } satisfies Speaker;
        }),
      })),
  ];
  if (sections.length === 0) return null;

  return (
    <>
      {sections.map((g) => (
        <div key={g.key} className="mt-10 first:mt-0">
          <h3 className="font-serif text-xl text-ink">{g.label}</h3>
          <SpeakerGrid speakers={g.members} />
        </div>
      ))}
    </>
  );
}
