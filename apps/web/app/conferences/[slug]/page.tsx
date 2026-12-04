import { awardRows, conferenceSections, type AwardRow } from "@/lib/content/conference-sections";
import { isRichHtml, richExcerpt, richToPlainText, textToRichHtml } from "@ritechs/shared";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CalendarDays, Download, ExternalLink, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page/page-header";
import { BulletList, ContactCard, SectionTitle } from "@/components/page/content";
import { RichContent, RichText } from "@/components/page/rich-text";
import { ConferenceStatus, conferenceStatus } from "@/components/conferences/conference-card";
import { CommitteeSection, ConferenceMoments, isCommittee, KeyDatesBand, SpeakerGrid, SponsorTicker } from "@/components/conferences/conference-bands";
import { LegacyImage } from "@/components/media/legacy-image";
import { getConferencePage, getConferences, getGallery, type FeeRow } from "@/lib/server/content";
import { routes } from "@/lib/site";
import { getToday } from "@/lib/today";
import { cn, formatDateRange, initials, staticSlugs } from "@/lib/utils";

export async function generateStaticParams() {
  return staticSlugs((await getConferences()).filter((c) => !c.externalUrl).map((c) => c.slug));
}

export async function generateMetadata({ params }: PageProps<"/conferences/[slug]">): Promise<Metadata> {
  const c = await getConferencePage(decodeURIComponent((await params).slug));
  if (!c) return { title: "Conference not found" };
  const url = routes.conference(c.slug);
  return {
    title: `${c.acronym} — ${c.title}`,
    description: richExcerpt(c.summary ?? c.objective ?? c.details.aboutHtml, 155),
    alternates: { canonical: url },
    openGraph: { url, type: "article" },
  };
}

const plain = (html?: string) => (html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "");

/** Fee columns present in at least one row, labelled for how this conference prices registration. */
function feeColumns(fees: FeeRow[]) {
  const hasOverseas = fees.some((f) => f.overseas);
  const split = fees.some((f) => f.early || f.online);
  const cols: { key: keyof FeeRow; label: string }[] = [
    { key: "early", label: "Early-bird (in person)" },
    { key: "regular", label: hasOverseas ? "Local participants" : split ? "Regular (in person)" : "Fee" },
    { key: "online", label: "Online" },
    { key: "overseas", label: "Overseas participants" },
  ];
  return cols.filter((c) => fees.some((f) => f[c.key]));
}

const SOCIAL_LABEL: Record<string, string> = { facebook: "Facebook", linkedin: "LinkedIn", twitter: "X (Twitter)", youtube: "YouTube", instagram: "Instagram", website: "Website" };

async function ConferencePageContent({ params }: { params: PageProps<"/conferences/[slug]">["params"] }) {
  const c = await getConferencePage(decodeURIComponent((await params).slug));
  if (!c || c.externalUrl) notFound();
  const today = await getToday();
  const status = conferenceStatus(c, today);
  const d = c.details;
  const sections = conferenceSections(d.submissionHtml);
  // Imported conferences keep their awards as a flattened table in the rich text;
  // recovered rows render in the same table as conferences that have proper ones.
  const recoveredAwards: AwardRow[] = d.awards.length > 0 ? [] : awardRows(sections.awardsHtml);
  const awards: AwardRow[] = d.awards.length > 0 ? d.awards : recoveredAwards;
  const awardsHtml = recoveredAwards.length > 0 ? "" : sections.awardsHtml;
  // The cover arrives on the detail payload as details.coverUrl; `poster` is
  // only ever set by the listing. With neither, the header stays a light band,
  // and the type over it has to stay dark — hence one flag, read twice.
  const cover = d.coverUrl ?? c.poster ?? null;
  // The imported thumbnail has a matching full-resolution original in our archive.
  // A new upload gets its own URL and automatically takes precedence.
  const backdrop = c.slug === "DTISB-2027" && cover?.endsWith("/520d824a-555e-4458-af4c-25e643247254.webp")
    ? "/images/dtisb-2027-cover.png"
    : cover;
  // One list of people, two sections: a committee role puts someone under
  // Organising Committee, anything else under Speakers.
  const committee = c.speakers.filter(isCommittee);
  const speakers = c.speakers.filter((s) => !isCommittee(s));

  return (
    <main id="main" className="conference-page flex-1">
      <PageHeader
        title={c.title}
        backdrop={backdrop}
        crumbs={[{ label: "Home", href: "/" }, { label: "Conference", href: routes.conferences }, { label: c.acronym }]}
      >
        <div className={cn("mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.9375rem]", backdrop ? "text-white/85" : "text-ink")}>
          <span className={cn("font-serif text-xl", backdrop ? "text-white" : "text-brand")} translate="no">{c.acronym}</span>
          <ConferenceStatus status={status} />
          {c.startDate && (
            <span className="inline-flex items-center gap-2">
              <CalendarDays className={cn("size-4", backdrop ? "text-highlight" : "text-brand")} aria-hidden />
              {formatDateRange(c.startDate, c.endDate ?? c.startDate)}
            </span>
          )}
          {c.location && (
            <span className="inline-flex items-center gap-2">
              <MapPin className={cn("size-4", backdrop ? "text-highlight" : "text-brand")} aria-hidden />
              {c.location}
              {c.format === "Hybrid" && " (hybrid)"}
            </span>
          )}
        </div>
        {status === "upcoming" && (
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {sections.submission && <Button asChild variant="highlight"><a href="#submission">Paper Submission Guide</a></Button>}
            {c.submissionUrl && <Button asChild variant="highlight"><a href={c.submissionUrl} target="_blank" rel="noopener noreferrer">Submit a Paper</a></Button>}
          </div>
        )}
        {d.callForPapersUrl && (
          <a href={d.callForPapersUrl} target="_blank" rel="noopener noreferrer" className={cn("tap-target mt-5 inline-flex items-center gap-2 rounded-sm text-[0.9375rem] font-medium hover:underline", backdrop ? "text-white" : "text-brand")}>
            <Download className="size-4" aria-hidden /> Call for Papers (PDF)
          </a>
        )}
      </PageHeader>

      <SponsorTicker sponsors={d.sponsors} />
      <KeyDatesBand dates={c.keyDates} today={today} />

      <div className="container-site py-12 md:py-16">
        <div className="flex flex-col lg:flow-root">

          {d.highlightsHtml && (
            <div className="mb-8 flow-root rounded-lg border border-rule bg-paper p-6 md:p-8">
              <RichText html={d.highlightsHtml} className="max-w-none md:text-lg" />
            </div>
          )}
          {d.aboutHtml && (
            <>
              <SectionTitle className="mt-0">The Objective</SectionTitle>
              <RichText html={d.aboutHtml} className="clear-both mt-4 max-w-none md:text-lg lg:gap-12 lg:has-[>p+p]:columns-2 [&>p]:break-inside-avoid" />
            </>
          )}
        </div>
        {c.objective && !norm(plain(d.aboutHtml)).includes(norm(richToPlainText(c.objective)).slice(0, 120)) && (
          <>
            <SectionTitle className={d.aboutHtml ? undefined : "mt-0"}>Objective</SectionTitle>
            <RichText html={isRichHtml(c.objective) ? c.objective : textToRichHtml(c.objective)} className="mt-4 max-w-none md:text-lg" />
          </>
        )}
        {c.publication.length > 0 && !d.highlightsHtml && (
          <>
            <SectionTitle>Publication</SectionTitle>
            <BulletList items={c.publication} />
          </>
        )}
        {d.joinUsHtml && (
          <>
            <SectionTitle>Join Us</SectionTitle>
            <RichText html={d.joinUsHtml} className="mt-4 max-w-none md:text-lg" />
          </>
        )}

        {c.tracks.length > 0 && (
          <>
            <SectionTitle>Major Tracks</SectionTitle>
            {c.tracks.some((t) => t.description || t.scope || t.chairs?.length) ? (
              <ol className="mt-6 space-y-3">
                {c.tracks.map((t, i) => (
                  <li key={t.title}>
                    <details className="group rounded-lg border border-rule bg-surface open:border-rule-strong">
                      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 py-3 font-serif text-lg text-ink [&::-webkit-details-marker]:hidden">
                        <span className="text-brand numerals-tabular">{i + 1}.</span>
                        <span className="flex-1">{t.title}</span>
                        <span aria-hidden className="text-faint-ink transition-transform group-open:rotate-45">+</span>
                      </summary>
                      <div className="space-y-3 border-t border-rule px-5 py-4 text-[0.9375rem] leading-relaxed text-ink/90">
                        {t.description && <p>{t.description}</p>}
                        {t.scope && (
                          <p>
                            <span className="font-medium text-ink">Scope: </span>
                            {t.scope}
                          </p>
                        )}
                        {t.chairs && (
                          <p>
                            <span className="font-medium text-ink">Track chairs: </span>
                            {t.chairs.join("; ")}
                          </p>
                        )}
                      </div>
                    </details>
                  </li>
                ))}
              </ol>
            ) : (
              <BulletList items={c.tracks.map((t) => t.title)} />
            )}
          </>
        )}

        {speakers.length > 0 && (
          <>
            <SectionTitle>Speakers</SectionTitle>
            <SpeakerGrid speakers={speakers} />
          </>
        )}

        {(sections.packages.length > 0 || d.sponsorship.length > 0) && (
          <section aria-labelledby="sponsorship" className="mt-14">
            <SectionTitle id="sponsorship">Sponsorship</SectionTitle>
            {sections.invitation && <div className="mt-6 rounded-t-lg bg-[#1c2934] px-5 py-6 text-white sm:px-8"><p className="text-[1.0625rem] leading-relaxed md:text-lg">{sections.invitation}</p></div>}
            <div className={`grid items-start gap-4 overflow-hidden border border-rule bg-paper p-5 sm:p-8 md:grid-cols-2 ${sections.invitation ? "rounded-b-lg" : "mt-6 rounded-lg"}`}>
              {sections.packages.map((tier) => (
                <details key={tier.tier} className="group rounded-lg border border-rule bg-surface open:border-rule-strong">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg p-5 hover:bg-brand-wash [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0">
                      <span className="block font-serif text-xl text-ink">{tier.tier}</span>
                      <span className="mt-1 block font-medium text-brand numerals-tabular">{tier.price}</span>
                    </span>
                    <span aria-hidden className="text-2xl text-brand group-open:rotate-45">+</span>
                  </summary>
                  <RichText html={tier.html} className="max-w-none border-t border-rule p-5 text-base" />
                </details>
              ))}
              {d.sponsorship.filter((t) => !sections.packages.some((entry) => norm(entry.tier) === norm(t.tier))).map((t) => (
                <section key={t.tier} className="rounded-lg border border-rule bg-surface p-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl text-ink">{t.tier}</h3>
                    <span className="font-serif text-xl text-brand numerals-tabular">{t.price}</span>
                  </div>
                  {t.availability && <p className="text-sm text-faint-ink">{t.availability}</p>}
                  <BulletList items={t.highlights} className="[&_li]:text-[0.9375rem]" />
                </section>
              ))}
            </div>
            {sections.whyTitle && (
              <div className="border-t border-rule bg-surface p-5 sm:p-8">
                <h3 className="font-serif text-2xl">{sections.whyTitle}</h3>
                <RichText html={sections.whyHtml} className="mt-4 max-w-none [&>ul]:md:columns-2 [&_li]:break-inside-avoid" />
              </div>
            )}
          </section>
        )}

        {c.generalChairs && !d.committee.length && (
          <>
            <SectionTitle>General Chairs</SectionTitle>
            <BulletList items={c.generalChairs} />
          </>
        )}

        {sections.submission && (
          <section aria-labelledby="submission" className="mt-14 overflow-hidden rounded-lg border border-rule">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-rule bg-paper px-5 py-6 sm:px-8">
              <SectionTitle id="submission" className="mt-0 scroll-mt-28">Paper Submission</SectionTitle>
              {status === "upcoming" && c.submissionUrl && (
                <Button asChild><a href={c.submissionUrl} target="_blank" rel="noopener noreferrer">Submit a Paper <ExternalLink aria-hidden /></a></Button>
              )}
            </header>
            <RichText html={sections.submission} className="conference-submission max-w-none px-5 py-6 sm:p-8" />
          </section>
        )}

        {(d.cameraReadyHtml || d.cameraReadyUrl || d.cameraReadyFileUrl) && (
          <>
            <SectionTitle>Camera-Ready Paper</SectionTitle>
            {d.cameraReadyHtml && <RichText html={d.cameraReadyHtml} className="mt-4" />}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {d.cameraReadyUrl && (
                <a href={d.cameraReadyUrl} target="_blank" rel="noopener noreferrer" className="tap-target inline-flex items-center gap-2 rounded-sm text-[0.9375rem] font-medium text-brand hover:underline">
                  Submission and Templates <ExternalLink className="size-3.5" aria-hidden />
                </a>
              )}
              {d.cameraReadyFileUrl && (
                <a href={d.cameraReadyFileUrl} target="_blank" rel="noopener noreferrer" className="tap-target inline-flex items-center gap-2 rounded-sm text-[0.9375rem] font-medium text-brand hover:underline">
                  <Download className="size-4" aria-hidden /> Camera-Ready Guidelines (PDF)
                </a>
              )}
            </div>
          </>
        )}

        {d.fees.length > 0 && (
          <>
            <SectionTitle>Registration Fees</SectionTitle>
            {d.feesNote && <RichContent value={d.feesNote} compact className="mt-3 text-[0.9375rem] text-muted-ink" />}
            <div className="mt-6 overflow-x-auto rounded-lg border border-rule">
              <table className="w-full min-w-[28rem] text-left text-[0.9375rem]">
                <caption className="sr-only">{c.acronym} registration fees</caption>
                <thead className="bg-brand text-sm text-white">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-medium">Category</th>
                    {feeColumns(d.fees).map((col) => (
                      <th key={col.key} scope="col" className="px-4 py-3 font-medium">{col.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule numerals-tabular">
                  {d.fees.map((f) => (
                    <tr key={f.category}>
                      <th scope="row" className="px-4 py-3 font-medium text-ink">{f.category}</th>
                      {feeColumns(d.fees).map((col) => (
                        <td key={col.key} className="px-4 py-3">{f[col.key] ?? (col.key === "overseas" ? f.regular : "—")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {(awards.length > 0 || awardsHtml.trim()) && (
          <>
            <SectionTitle>Best Paper Awards</SectionTitle>
            {awardsHtml.trim() && <RichText html={awardsHtml} className="mt-6 max-w-none overflow-x-auto [&_table]:w-full [&_td]:border-b [&_td]:border-rule [&_td]:p-3 [&_tr:first-child]:bg-paper [&_tr:first-child]:font-medium" />}
            {awards.length > 0 && (
              <div className="mt-6 overflow-x-auto rounded-lg border border-rule">
                <table className="w-full min-w-[28rem] text-left text-[0.9375rem]">
                  <caption className="sr-only">{c.acronym} best paper awards</caption>
                  <thead className="bg-brand text-sm text-white">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-medium">Award</th>
                      <th scope="col" className="px-4 py-3 font-medium">Prize</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule numerals-tabular">
                    {awards.map((a) => (
                      <tr key={a.title}>
                        <th scope="row" className="px-4 py-3 font-medium text-ink">{a.title}</th>
                        <td className="px-4 py-3">{a.prize}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {(committee.length > 0 || d.committee.length > 0) && (
          <>
            <SectionTitle>Organising Committee</SectionTitle>
            <div className="mt-6">
              <CommitteeSection people={committee} groups={d.committee} />
            </div>
          </>
        )}
      </div>

      <ConferenceMoments albums={await getGallery()} />
      <div className="container-site space-y-6 pb-12 md:pb-16">
        {d.socialLinks.length > 0 && (
            <section className="rounded-lg border border-rule bg-surface p-6">
              <h2 className="font-serif text-xl text-ink">Follow {c.acronym}</h2>
              <ul className="mt-3 space-y-1">
                {d.socialLinks.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="tap-target inline-flex items-center gap-2 rounded-sm text-[0.9375rem] font-medium text-brand hover:underline">
                      {SOCIAL_LABEL[l.network] ?? "Link"} <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
        )}
        <ContactCard heading="Questions about this conference?" />
      </div>
    </main>
  );
}

/**
 * `params` is read inside Suspense so pages added after the build (a new
 * conference, article or mentor) render on their first visit and are then cached.
 */
export default function ConferencePage({ params }: PageProps<"/conferences/[slug]">) {
  return (
    <Suspense fallback={<main id="main" className="min-h-[70vh] flex-1 bg-paper" aria-busy="true" />}>
      <ConferencePageContent params={params} />
    </Suspense>
  );
}
