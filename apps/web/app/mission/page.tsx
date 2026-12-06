import type { Metadata } from "next";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, SectionNav, SectionTitle } from "@/components/page/content";
import { Reveal } from "@/components/home/reveal";
import { missionVision } from "@/lib/content/organisation";
import { sectionLinks } from "@/lib/site";

const CRUMBS = [{ label: "Home", href: "/" }, { label: "About", href: "/aboutus" }, { label: "Mission & Vision" }];
const designedMetadata: Metadata = { title: "Mission & Vision", description: missionVision.mission };

export async function generateMetadata(): Promise<Metadata> {
  const meta = await managedMetadata("mission", designedMetadata);
  return { ...meta, alternates: { canonical: "/mission" }, openGraph: { url: "/mission" } };
}

/** What the vision means in practice (founder's pitch, "Our Vision"). */
const VISION_POINTS = [
  { title: "Global access", text: "Connect talent across borders." },
  { title: "Research excellence", text: "Build capability and collaboration." },
  { title: "Human benefit", text: "Translate knowledge into useful solutions." },
];

/** How the mission is carried out (founder's pitch, "Our Mission"). */
const MISSION_STEPS = [
  { n: "01", title: "Learn", text: "Structured mentoring, research training and professional development." },
  { n: "02", title: "Collaborate", text: "Connect academia, industry and community organisations through shared research." },
  { n: "03", title: "Innovate", text: "Develop and share practical, affordable technology-driven solutions." },
];

export default async function MissionPage() {
  const edited = await getManagedPage("mission");
  if (edited) return <ManagedPage page={edited} crumbs={CRUMBS} aside={<SectionNav title="About" links={sectionLinks("About")} current="/mission" />} />;

  return (
    <main id="main" className="flex-1">
      <PageHeader title="Mission & Vision" description="Why RiTECHS exists, and how that purpose is carried out." crumbs={CRUMBS} />
      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/mission" />}>
        <section aria-labelledby="vision">
          <Reveal fade>
          <p className="font-headline text-xs tracking-[0.14em] text-brand-mid uppercase">Our vision</p>
          <SectionTitle id="vision" className="mt-2">Research talent should know no borders</SectionTitle>
          <p className="mt-4 max-w-[62ch] font-serif text-xl leading-relaxed text-ink/90">{missionVision.vision}</p>
          <ul className="mt-8 grid gap-px overflow-hidden rounded-lg border border-rule bg-rule sm:grid-cols-3">
            {VISION_POINTS.map((v, i) => (
              <Reveal as="li" key={v.title} index={i} className="bg-surface p-6">
                <h3 className="font-serif text-lg text-ink">{v.title}</h3>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted-ink">{v.text}</p>
              </Reveal>
            ))}
          </ul>
        </Reveal>
        </section>

        <section aria-labelledby="mission" className="mt-16">
          <Reveal fade>
          <p className="font-headline text-xs tracking-[0.14em] text-brand-mid uppercase">Our mission</p>
          <SectionTitle id="mission" className="mt-2">Connect expertise. Develop capability.</SectionTitle>
          <p className="mt-4 max-w-[62ch] font-serif text-xl leading-relaxed text-ink/90">{missionVision.mission}</p>
          <ol className="mt-8 space-y-4">
            {MISSION_STEPS.map((m, i) => (
              <Reveal as="li" key={m.n} index={i} className="flex gap-5 rounded-lg border border-rule bg-paper p-6">
                <span aria-hidden className="font-serif text-2xl leading-none text-highlight numerals-tabular">{m.n}</span>
                <span>
                  <span className="block font-serif text-lg text-ink">{m.title}</span>
                  <span className="mt-1.5 block text-[0.9375rem] leading-relaxed text-muted-ink">{m.text}</span>
                </span>
              </Reveal>
            ))}
          </ol>
        </Reveal>
        </section>
      </PageBody>
    </main>
  );
}
