import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroBackdrop } from "@/components/home/hero-backdrop";
import { HeroCountdown } from "@/components/home/hero-countdown";
import { HeroGallery, type HeroPhoto } from "@/components/home/hero-gallery";
import { getFeaturedConference, getGallery } from "@/lib/server/content";
import { routes } from "@/lib/site";
import { formatDateRange, formatPublicationDate } from "@/lib/utils";

const enter = "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700 motion-safe:fill-mode-both";

/** Date and place of the conference, side by side under the headline. */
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
 * Full-width hero under the transparent header.
 *
 * It leads with the featured conference — name, theme, dates, place and a live
 * countdown — because that is what a visitor is most often here for. With no
 * conference published it falls back to the institute's own headline, so the
 * page never looks broken.
 */
/** Up to three photos from the newest albums, for the strip beside the countdown. */
async function recentPhotos(limit = 3): Promise<HeroPhoto[]> {
  const albums = await getGallery();
  const out: HeroPhoto[] = [];
  for (const album of albums) {
    for (const photo of album.photos) {
      out.push(photo);
      if (out.length === limit) return out;
    }
  }
  return out;
}

export async function Hero() {
  const conf = await getFeaturedConference();

  if (!conf) {
    return (
      <section data-hero-overlay aria-labelledby="hero-heading" className="relative isolate overflow-hidden text-white">
        <HeroBackdrop />
        <div className="container-site flex min-h-[min(100svh,52rem)] flex-col items-center justify-center pt-28 pb-14 text-center md:pt-36 md:pb-20">
          <h1 id="hero-heading" className={`font-headline text-[clamp(2.75rem,1.2rem+6vw,6rem)] leading-[1.02] font-bold tracking-[0.005em] uppercase [text-wrap:balance] ${enter}`}>
            Advancing Research.
            <br />
            Inspiring Innovation.
          </h1>
          <p className={`mt-6 max-w-[40rem] text-lg leading-relaxed text-white/90 md:text-[1.25rem] ${enter} motion-safe:delay-150`}>
            Connecting researchers, scholars, and innovators through impactful publications, academic collaboration, and technology-driven solutions.
          </p>
          <div className={`mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row ${enter} motion-safe:delay-300`}>
            <Button asChild size="lg" variant="highlight">
              <Link href={routes.publications}>
                Explore Publications <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline-inverse" className="border-white/70">
              <Link href={routes.register}>Join Our Research Community</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const year = conf.startsAt.slice(0, 4);
  // Acronyms often already carry the year ("DTISB-2027"); don't print it twice.
  const badge = conf.shortTitle ? (conf.shortTitle.includes(year) ? conf.shortTitle : `${conf.shortTitle} ${year}`) : null;
  // The format has its own tag beside the badge, so drop a trailing "(Hybrid)" from the title.
  const title = conf.title.replace(/\s*\((hybrid|online|virtual|in[- ]person)\)\s*$/i, "");
  const deadlines = (conf.keyDates ?? []).slice(0, 3);
  const photos = await recentPhotos();

  return (
    <section data-hero-overlay aria-labelledby="hero-heading" className="relative isolate overflow-hidden text-white">
      <HeroBackdrop />
      <div className="container-site grid min-h-[min(100svh,52rem)] items-center gap-12 pt-28 pb-16 md:pt-32 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 lg:pt-36 lg:pb-20">
        <div className="text-center lg:text-left">
          <p className={`flex flex-wrap items-center justify-center gap-2 lg:justify-start ${enter}`}>
            {badge && (
              <span translate="no" className="rounded-full bg-highlight px-3 py-1 text-xs font-bold tracking-[0.08em] text-on-highlight uppercase">
                {badge}
              </span>
            )}
            <span className="rounded-full border border-white/25 px-3 py-1 text-xs font-semibold tracking-[0.08em] text-white/85 uppercase">{conf.mode}</span>
          </p>

          <h1 id="hero-heading" className={`mt-5 font-headline text-[clamp(2rem,1.1rem+3.4vw,3.5rem)] leading-[1.07] font-bold tracking-[0.005em] [text-wrap:balance] ${enter} motion-safe:delay-100`}>
            {title}
          </h1>

          {conf.summary && (
            <p className={`mx-auto mt-5 max-w-[42rem] text-base leading-relaxed text-white/85 md:text-lg lg:mx-0 ${enter} motion-safe:delay-150`}>{conf.summary}</p>
          )}

          <div className={`mx-auto mt-8 grid max-w-xl gap-5 sm:grid-cols-2 lg:mx-0 ${enter} motion-safe:delay-200`}>
            <Fact icon={CalendarDays} label="Dates" value={formatDateRange(conf.startsAt, conf.endsAt)} />
            {conf.location && <Fact icon={MapPin} label="Location" value={conf.location} />}
          </div>

          <div className={`mt-9 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row lg:justify-start ${enter} motion-safe:delay-300`}>
            <Button asChild size="lg" variant="highlight">
              <Link href={routes.conference(conf.slug)}>
                Explore the Conference <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline-inverse" className="border-white/70">
              <Link href={routes.register}>Join Our Research Community</Link>
            </Button>
          </div>
        </div>

        <aside className={`mx-auto w-full max-w-md ${enter} motion-safe:delay-500`}>
          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-5 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.8)] backdrop-blur-md sm:p-6">
          <HeroCountdown startsAt={conf.startsAt} />
          {deadlines.length > 0 && (
            <>
              <h2 className="mt-6 text-xs font-semibold tracking-[0.14em] text-white/70 uppercase">Key dates</h2>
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
        </aside>
      </div>
    </section>
  );
}
