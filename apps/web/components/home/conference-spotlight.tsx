import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroCountdown } from "@/components/home/hero-countdown";
import { HeroGallery, type HeroPhoto } from "@/components/home/hero-gallery";
import { routes } from "@/lib/site";
import type { AcademicEvent } from "@/lib/types";
import { formatDateRange, formatPublicationDate } from "@/lib/utils";

/** Date and place, side by side under the conference name. */
function Fact({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10">
        <Icon className="size-4 text-highlight" />
      </span>
      <span className="min-w-0">
        <span className="block text-[0.6875rem] font-semibold tracking-[0.12em] text-white/60 uppercase">{label}</span>
        <span className="block text-[0.9375rem] leading-snug font-medium text-white">{value}</span>
      </span>
    </div>
  );
}

/**
 * The featured conference as a dark panel inside a light section: name, theme,
 * dates and place on one side; a live countdown, the next deadlines and a few
 * photos from past events on the other.
 *
 * Everything comes from the conference marked featured in the dashboard, so a
 * new year needs no code change. The photos still live on the old server, so
 * the strip hides itself when they cannot be loaded.
 */
export function ConferenceSpotlight({ conf, photos }: { conf: AcademicEvent; photos: HeroPhoto[] }) {
  const year = conf.startsAt.slice(0, 4);
  // Acronyms often already carry the year ("DTISB-2027"); don't print it twice.
  const badge = conf.shortTitle ? (conf.shortTitle.includes(year) ? conf.shortTitle : `${conf.shortTitle} ${year}`) : null;
  // The format has its own tag beside the badge, so drop a trailing "(Hybrid)" from the title.
  const title = conf.title.replace(/\s*\((hybrid|online|virtual|in[- ]person)\)\s*$/i, "");
  const deadlines = (conf.keyDates ?? []).slice(0, 3);

  return (
    <article className="relative isolate overflow-hidden rounded-2xl bg-brand-deep text-white shadow-[0_24px_60px_-34px_rgb(18_24_30/0.8)]">
      <span aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(120%_110%_at_85%_0%,var(--color-brand-mid)_0%,transparent_60%)]" />
      <span
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.07] [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:22px_22px]"
      />

      <div className="grid gap-9 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12 lg:p-10">
        <div>
          <p className="flex flex-wrap items-center gap-2">
            {badge && (
              <span translate="no" className="rounded-full bg-highlight px-3 py-1 text-xs font-bold tracking-[0.08em] text-on-highlight uppercase">
                {badge}
              </span>
            )}
            <span className="rounded-full border border-white/25 px-3 py-1 text-xs font-semibold tracking-[0.08em] text-white/85 uppercase">{conf.mode}</span>
          </p>

          <h3 className="mt-4 font-headline text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)] leading-[1.12] font-bold [text-wrap:balance]">{title}</h3>

          {conf.summary && <p className="mt-4 max-w-[38rem] text-[0.9375rem] leading-relaxed text-white/85 md:text-base">{conf.summary}</p>}

          <div className="mt-7 grid max-w-xl gap-5 sm:grid-cols-2">
            <Fact icon={CalendarDays} label="Dates" value={formatDateRange(conf.startsAt, conf.endsAt)} />
            {conf.location && <Fact icon={MapPin} label="Location" value={conf.location} />}
          </div>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild variant="highlight">
              <Link href={routes.conference(conf.slug)}>
                Explore the Conference <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline-inverse" className="border-white/70">
              <Link href={routes.register}>Join Our Research Community</Link>
            </Button>
          </div>
        </div>

        <div>
          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 backdrop-blur-md sm:p-6">
            <HeroCountdown startsAt={conf.startsAt} />
            {deadlines.length > 0 && (
              <>
                <h4 className="mt-6 text-xs font-semibold tracking-[0.14em] text-white/70 uppercase">Key dates</h4>
                <ul className="mt-3 divide-y divide-white/10">
                  {deadlines.map((d) => (
                    <li key={`${d.label}-${d.date}`} className="flex items-baseline justify-between gap-4 py-2.5">
                      <span className="min-w-0 text-sm text-white/85">{d.label}</span>
                      <span className="numerals-tabular shrink-0 text-sm font-semibold text-white">{formatPublicationDate(d.date)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Link
              href={routes.conference(conf.slug)}
              className="group mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-highlight hover:text-white focus-visible:text-white"
            >
              Full programme and submissions
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>
          {photos.length > 0 && <HeroGallery photos={photos} className="mt-4" />}
        </div>
      </div>
    </article>
  );
}
