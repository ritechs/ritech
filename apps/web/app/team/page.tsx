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
          <ul className="grid gap-5 sm:grid-cols-2">
            {team.map((m, i) => (
              <Reveal
                as="li"
                key={m.id}
                index={i}
                className="group flex flex-col overflow-hidden rounded-lg border border-rule bg-surface transition-shadow hover:shadow-[0_18px_40px_-28px_rgb(32_33_36/0.45)]"
              >
                {/* A wide portrait band, so a photo and an initials fallback occupy the same space. */}
                <div className="relative aspect-[5/3] overflow-hidden bg-brand-wash">
                  <LegacyImage
                    path={m.photoUrl ?? undefined}
                    alt=""
                    sizes="(min-width: 640px) 22rem, 100vw"
                    className="transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    fallback={
                      <span aria-hidden className="flex h-full items-center justify-center font-serif text-4xl text-brand/45">
                        {initials(m.name)}
                      </span>
                    }
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-serif text-xl text-ink">{m.name}</h2>
                  <p className="mt-1 text-[0.9375rem] font-medium text-brand">{m.role}</p>
                  {m.since && <p className="mt-1 text-[0.8125rem] text-faint-ink numerals-tabular">{m.since}</p>}
                  {m.bio && <RichContent value={m.bio} compact className="mt-3 text-[0.9375rem]" />}
                </div>
              </Reveal>
            ))}
          </ul>
        )}
      </PageBody>
    </main>
  );
}
