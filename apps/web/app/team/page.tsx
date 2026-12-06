import type { Metadata } from "next";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage, getTeam } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, SectionNav } from "@/components/page/content";
import { LegacyImage } from "@/components/media/legacy-image";
import { RichContent } from "@/components/page/rich-text";
import { Reveal } from "@/components/home/reveal";
import { sectionLinks } from "@/lib/site";
import { initials } from "@/lib/utils";

const CRUMBS = [{ label: "Home", href: "/" }, { label: "About", href: "/aboutus" }, { label: "Team" }];
const designedMetadata: Metadata = { title: "Team", description: "The people behind RiTECHS." };

export async function generateMetadata(): Promise<Metadata> {
  const meta = await managedMetadata("employees", designedMetadata);
  return { ...meta, alternates: { canonical: "/team" }, openGraph: { url: "/team" } };
}

export default async function TeamPage() {
  // The managed page keeps the old "employees" slug: it is the record staff may
  // already have edited, and renaming the page should not discard their text.
  const edited = await getManagedPage("employees");
  if (edited) return <ManagedPage page={edited} crumbs={CRUMBS} aside={<SectionNav title="About" links={sectionLinks("About")} current="/team" />} />;

  const team = await getTeam();
  return (
    <main id="main" className="flex-1">
      <PageHeader title="Team" description="The people who run RiTECHS and keep its programmes going." crumbs={CRUMBS} />
      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/team" />}>
        {team.length === 0 ? (
          <p className="text-muted-ink">This page is being prepared.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {team.map((m, i) => (
              <Reveal
                as="li"
                key={m.id}
                index={i}
                className="group flex flex-col items-center rounded-2xl border border-rule bg-surface px-5 pt-8 pb-7 text-center transition-shadow hover:shadow-[0_18px_40px_-26px_rgba(32,33,36,0.55)]"
              >
                <span className="relative inline-flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-wash font-serif text-3xl text-brand ring-4 ring-brand-wash sm:size-32">
                  <LegacyImage path={m.photoUrl ?? undefined} alt="" sizes="128px" fallback={<span aria-hidden>{initials(m.name)}</span>} />
                </span>
                <h2 className="mt-5 font-serif text-[1.125rem] leading-snug text-ink [text-wrap:balance] sm:text-[1.25rem]">{m.name}</h2>
                <p className="mt-1.5 text-sm leading-snug text-muted-ink [text-wrap:balance]">{m.role}</p>
                {m.since && <p className="mt-0.5 text-sm leading-snug font-medium text-brand numerals-tabular">{m.since}</p>}
                {m.bio && <RichContent value={m.bio} compact className="mt-3 text-[0.875rem] text-muted-ink" />}
                {/* mt-auto keeps the rule on one line across a row, whatever length the text above runs to. */}
                <span aria-hidden className="mt-auto pt-5">
                  <span className="block h-0.5 w-10 rounded-full bg-highlight/40 transition-all duration-300 group-hover:w-16 group-hover:bg-highlight" />
                </span>
              </Reveal>
            ))}
          </ul>
        )}
      </PageBody>
    </main>
  );
}
