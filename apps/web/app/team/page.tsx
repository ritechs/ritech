import type { Metadata } from "next";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage, getTeam } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, SectionNav } from "@/components/page/content";
import { LegacyImage } from "@/components/media/legacy-image";
import { RichContent } from "@/components/page/rich-text";
import { Empty } from "@/components/page/empty";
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
      <PageHeader title="Team" crumbs={CRUMBS} />
      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/team" />}>
        {team.length === 0 ? (
          <Empty title="No one listed yet" text="The team page is being prepared." />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {team.map((m) => (
              <li key={m.id} className="flex items-start gap-4 rounded-lg border border-rule bg-surface p-5">
                <span className="relative inline-flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-brand-wash font-serif text-xl text-brand">
                  <LegacyImage path={m.photoUrl ?? undefined} alt="" sizes="56px" fallback={<span aria-hidden>{initials(m.name)}</span>} />
                </span>
                <div className="min-w-0">
                  <h2 className="font-serif text-lg text-ink">{m.name}</h2>
                  <p className="text-sm text-ink/85">{m.role}</p>
                  {m.since && <p className="text-[0.8125rem] text-faint-ink">{m.since}</p>}
                  {m.bio && <RichContent value={m.bio} compact className="mt-2 text-[0.875rem]" />}
                </div>
              </li>
            ))}
          </ul>
        )}
      </PageBody>
    </main>
  );
}
