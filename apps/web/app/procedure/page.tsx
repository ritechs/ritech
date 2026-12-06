import type { Metadata } from "next";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, SectionNav, SectionTitle } from "@/components/page/content";
import { Reveal } from "@/components/home/reveal";
import { procedure } from "@/lib/content/organisation";
import { sectionLinks } from "@/lib/site";

const CRUMBS = [{ label: "Home", href: "/" }, { label: "About", href: "/aboutus" }, { label: "Procedure" }];
const designedMetadata: Metadata = { title: "Procedure", description: "How RiTECHS runs its mentoring and research programme, step by step." };

export async function generateMetadata(): Promise<Metadata> {
  const meta = await managedMetadata("procedure", designedMetadata);
  return { ...meta, alternates: { canonical: "/procedure" }, openGraph: { url: "/procedure" } };
}

/** The member's path through the programme (founder's pitch, "How RiTECHS works"). */
const JOURNEY = ["Join", "Connect", "Learn", "Collaborate", "Grow"];

export default async function ProcedurePage() {
  const edited = await getManagedPage("procedure");
  if (edited) return <ManagedPage page={edited} crumbs={CRUMBS} aside={<SectionNav title="About" links={sectionLinks("About")} current="/procedure" />} />;

  return (
    <main id="main" className="flex-1">
      <PageHeader title="Procedure" description="How RiTECHS builds and runs its mentoring and research programme." crumbs={CRUMBS} />
      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/procedure" />}>
        <Reveal fade className="flex flex-wrap items-center gap-2 rounded-lg border border-rule bg-paper px-5 py-4 font-headline text-[0.8125rem] tracking-[0.1em] uppercase">
          {JOURNEY.map((step, i) => (
            <span key={step} className="flex items-center gap-2">
              <span className="text-ink">{step}</span>
              {i < JOURNEY.length - 1 && <span aria-hidden className="text-highlight">→</span>}
            </span>
          ))}
        </Reveal>

        {/* A rule runs behind the markers, so the eight stages read as one sequence. */}
        <ol className="relative mt-10 space-y-5 before:absolute before:top-3 before:bottom-3 before:left-[15px] before:w-px before:bg-rule sm:before:left-[19px]">
          {procedure.stages.map((s, i) => (
            <Reveal as="li" key={s.title} index={i} className="relative flex gap-5">
              <span
                aria-hidden
                className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-rule bg-surface font-serif text-sm text-brand numerals-tabular sm:size-10 sm:text-base"
              >
                {i + 1}
              </span>
              <div className="min-w-0 flex-1 rounded-lg border border-rule bg-surface p-6">
                <h2 className="font-serif text-xl text-ink">{s.title}</h2>
                <ul className="mt-3 space-y-2 text-[0.9375rem] leading-relaxed text-ink/90">
                  {s.steps.map((st) => (
                    <li key={st} className="flex gap-3">
                      <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-tint" />
                      <span>{st}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>

        <section aria-labelledby="outputs" className="mt-16">
          <Reveal fade>
          <SectionTitle id="outputs">Output Goals</SectionTitle>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {procedure.outcomes.map((o, i) => (
              <Reveal key={o.for} index={i} className="rounded-lg border border-rule bg-paper p-6">
                <h3 className="font-serif text-xl text-ink">{o.for}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-ink">{o.text}</p>
              </Reveal>
            ))}
          </div>
        </Reveal>
        </section>
      </PageBody>
    </main>
  );
}
