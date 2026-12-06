import type { Metadata } from "next";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, SectionNav, SectionTitle } from "@/components/page/content";
import { Reveal } from "@/components/home/reveal";
import { futureGoals } from "@/lib/content/organisation";
import { sectionLinks } from "@/lib/site";

const CRUMBS = [{ label: "Home", href: "/" }, { label: "About", href: "/aboutus" }, { label: "Future Goal" }];
const designedMetadata: Metadata = {
  title: "Future Goal",
  description: "Where RiTECHS is heading: global innovation, public awareness, lifelong learning and career advancement.",
};

export async function generateMetadata(): Promise<Metadata> {
  const meta = await managedMetadata("future-goal", designedMetadata);
  return { ...meta, alternates: { canonical: "/future-goal" }, openGraph: { url: "/future-goal" } };
}

/** The phased plan from the founder's pitch, "2026–2027 Roadmap". */
const ROADMAP = [
  { when: "Q4 2026", title: "Design", text: "Confirm team, safeguards, offer and visit brief." },
  { when: "Q1 2027", title: "Pilot", text: "Launch trial Research Pack and mentor cohorts." },
  { when: "Q2–Q3 2027", title: "Deliver", text: "Expand partnerships, workshops and membership." },
  { when: "Q4 2027", title: "Evaluate", text: "Review results; plan awards and next-year priorities." },
];

export default async function FutureGoalPage() {
  const edited = await getManagedPage("future-goal");
  if (edited) return <ManagedPage page={edited} crumbs={CRUMBS} aside={<SectionNav title="About" links={sectionLinks("About")} current="/future-goal" />} />;

  return (
    <main id="main" className="flex-1">
      <PageHeader title="Future Goal" description="What RiTECHS is working towards, and the plan for getting there." crumbs={CRUMBS} />
      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/future-goal" />}>
        <ul className="space-y-3">
          {futureGoals.map((g, i) => (
            <Reveal as="li" key={g.title} index={i} className="flex gap-5 rounded-lg border border-rule bg-surface p-6">
              <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-highlight" />
              <span>
                <h2 className="font-serif text-lg text-ink">{g.title}</h2>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted-ink">{g.text}</p>
              </span>
            </Reveal>
          ))}
        </ul>

        <section aria-labelledby="roadmap" className="mt-16">
          <Reveal fade>
          <p className="font-headline text-xs tracking-[0.14em] text-brand-mid uppercase">2026 – 2027</p>
          <SectionTitle id="roadmap" className="mt-2">From vision to delivery</SectionTitle>
          <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-ink">
            A phased plan with clear ownership, funding options and measurable progress.
          </p>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-lg border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
            {ROADMAP.map((r, i) => (
              <Reveal as="li" key={r.when} index={i} className="bg-surface p-6">
                <span className="font-headline text-xs tracking-[0.1em] text-highlight uppercase numerals-tabular">{r.when}</span>
                <h3 className="mt-2.5 font-serif text-lg text-ink">{r.title}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted-ink">{r.text}</p>
              </Reveal>
            ))}
          </ol>
          <p className="mt-5 text-sm text-faint-ink">Progress measured on research milestones, skills, partnerships and community reach.</p>
        </Reveal>
        </section>
      </PageBody>
    </main>
  );
}
