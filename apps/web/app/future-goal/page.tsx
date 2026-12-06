import type { Metadata } from "next";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, SectionNav } from "@/components/page/content";
import { Reveal } from "@/components/home/reveal";
import { futureGoals } from "@/lib/content/organisation";
import { sectionLinks } from "@/lib/site";

const CRUMBS = [{ label: "Home", href: "/" }, { label: "About", href: "/aboutus" }, { label: "Goal" }];
const designedMetadata: Metadata = {
  title: "Goal",
  description: "Where RiTECHS is heading: global innovation, public awareness, lifelong learning and career advancement.",
};

export async function generateMetadata(): Promise<Metadata> {
  const meta = await managedMetadata("future-goal", designedMetadata);
  return { ...meta, alternates: { canonical: "/future-goal" }, openGraph: { url: "/future-goal" } };
}

export default async function FutureGoalPage() {
  const edited = await getManagedPage("future-goal");
  if (edited) return <ManagedPage page={edited} crumbs={CRUMBS} aside={<SectionNav title="About" links={sectionLinks("About")} current="/future-goal" />} />;

  return (
    <main id="main" className="flex-1">
      <PageHeader title="Goal" description="What RiTECHS is working towards, and the plan for getting there." crumbs={CRUMBS} />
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

      </PageBody>
    </main>
  );
}
