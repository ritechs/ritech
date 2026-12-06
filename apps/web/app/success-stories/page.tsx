import type { Metadata } from "next";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, SectionNav, SectionTitle } from "@/components/page/content";
import { Reveal } from "@/components/home/reveal";
import { sectionLinks } from "@/lib/site";

const CRUMBS = [{ label: "Home", href: "/" }, { label: "About", href: "/aboutus" }, { label: "Success Stories" }];
const designedMetadata: Metadata = {
  title: "Success Stories",
  description: "Research outcomes, international mentors, conferences and training delivered through the RiTECHS network.",
};

export async function generateMetadata(): Promise<Metadata> {
  const meta = await managedMetadata("success-stories", designedMetadata);
  return { ...meta, alternates: { canonical: "/success-stories" }, openGraph: { url: "/success-stories" } };
}

/** Figures RiTECHS reports across its network; the wording keeps that qualification. */
const OUTCOMES = [
  { value: "500+", label: "Research publications", note: "Reported across the RiTECHS network" },
  { value: "20+", label: "PhD funding successes", note: "Reported mentee outcomes" },
  { value: "20+", label: "Top 2% researchers", note: "Recognised in citation-based listings" },
];

const VENUES = ["IEEE Transactions", "Q1 / Q2 journals", "ACM conferences", "A* conferences"];

const CONFERENCES = [
  { when: "21–22 Dec 2020", name: "ETCCE 2020", topic: "Computing, communication and electronics", place: "Dhaka, Bangladesh" },
  { when: "09–10 Sep 2024", name: "ICETCS 2024", topic: "Emerging Trends in Cyber Security", place: "Wolverhampton, UK" },
  { when: "27–28 Oct 2025", name: "ICETCS & ITSS-IoE 2025", topic: "Cybersecurity and Internet of Everything", place: "Wolverhampton, UK" },
  { when: "12–13 Oct 2026", name: "ICETCS 2026", topic: "Emerging Trends in Cyber Security", place: "University of Genoa, Italy" },
];

const TRAINING = [
  { when: "15 Dec 2024", title: "Quantitative data analysis", who: "VietTESOL Doctorate Research Group", format: "Online webinar" },
  { when: "16 Jun 2025", title: "Writing high-quality conference papers", who: "Academic writing and research communication", format: "Online workshop" },
  { when: "04–06 Aug 2025", title: "IEEE CSR CVC workshop", who: "Automotive cybersecurity and risk mitigation", format: "Chania, Crete, Greece" },
  { when: "Ongoing", title: "Professional training", who: "Practical knowledge exchange and skills development", format: "Training sessions" },
];

export default async function SuccessStoriesPage() {
  const edited = await getManagedPage("success-stories");
  if (edited) return <ManagedPage page={edited} crumbs={CRUMBS} aside={<SectionNav title="About" links={sectionLinks("About")} current="/success-stories" />} />;

  return (
    <main id="main" className="flex-1">
      <PageHeader
        title="Success Stories"
        description="What the RiTECHS network has produced since 2021: published research, funded doctorates, international conferences and training."
        crumbs={CRUMBS}
      />
      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/success-stories" />}>
        <section aria-labelledby="outcomes">
          <SectionTitle id="outcomes">Research outcomes</SectionTitle>
          <dl className="mt-7 grid gap-5 sm:grid-cols-3">
            {OUTCOMES.map((o, i) => (
              <Reveal key={o.label} index={i} className="rounded-xl border border-rule bg-surface p-6">
                <dd className="font-serif text-[2.5rem] leading-none text-brand numerals-tabular">{o.value}</dd>
                <dt className="mt-3 font-medium text-ink">{o.label}</dt>
                <p className="mt-1 text-[0.8125rem] leading-relaxed text-faint-ink">{o.note}</p>
              </Reveal>
            ))}
          </dl>
          <Reveal fade className="mt-6 flex flex-wrap items-center gap-2.5 text-sm text-muted-ink">
            <span>Published in</span>
            {VENUES.map((v) => (
              <span key={v} className="rounded-full border border-rule-strong bg-paper px-3 py-1.5 text-[0.8125rem] font-medium text-ink">{v}</span>
            ))}
          </Reveal>
        </section>

        <section aria-labelledby="conferences" className="mt-16">
          <SectionTitle id="conferences">International conferences</SectionTitle>
          <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-ink">
            Selected conferences and keynote activities, 2020 to 2026.
          </p>
          {/* A rule behind the markers, so six years read as one sequence. */}
          <ol className="relative mt-8 space-y-4 before:absolute before:top-3 before:bottom-3 before:left-[5px] before:w-px before:bg-rule">
            {CONFERENCES.map((c, i) => (
              <Reveal as="li" key={c.name} index={i} className="relative flex gap-5">
                <span aria-hidden className="z-10 mt-2.5 size-[11px] shrink-0 rounded-full border-2 border-highlight bg-surface" />
                <div className="min-w-0 flex-1 rounded-lg border border-rule bg-surface p-5">
                  <span className="font-headline text-xs tracking-[0.1em] text-highlight uppercase numerals-tabular">{c.when}</span>
                  <h3 className="mt-1.5 font-serif text-xl text-ink">{c.name}</h3>
                  <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted-ink">{c.topic}</p>
                  <p className="mt-1 text-[0.8125rem] text-faint-ink">{c.place}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        <section aria-labelledby="training" className="mt-16">
          <SectionTitle id="training">Building capability across borders</SectionTitle>
          <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-ink">
            Webinars, specialist workshops and professional training delivered to research groups worldwide.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {TRAINING.map((t, i) => (
              <Reveal as="li" key={t.title} index={i} className="flex flex-col rounded-lg border border-rule bg-paper p-5">
                <span className="font-headline text-xs tracking-[0.1em] text-brand-mid uppercase numerals-tabular">{t.when}</span>
                <h3 className="mt-1.5 font-serif text-lg text-ink">{t.title}</h3>
                <p className="mt-1 text-[0.9375rem] leading-relaxed text-muted-ink">{t.who}</p>
                <p className="mt-auto pt-3 text-[0.8125rem] text-faint-ink">{t.format}</p>
              </Reveal>
            ))}
          </ul>
        </section>
      </PageBody>
    </main>
  );
}
