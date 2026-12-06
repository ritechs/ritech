import type { Metadata } from "next";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, SectionNav } from "@/components/page/content";
import { Reveal } from "@/components/home/reveal";
import { coreValues } from "@/lib/content/organisation";
import { sectionLinks } from "@/lib/site";

const CRUMBS = [{ label: "Home", href: "/" }, { label: "About", href: "/aboutus" }, { label: "Core Value" }];
const designedMetadata: Metadata = { title: "Core Value", description: "Integrity, research advocacy, service to society and dependability." };

export async function generateMetadata(): Promise<Metadata> {
  const meta = await managedMetadata("corevalue", designedMetadata);
  return { ...meta, alternates: { canonical: "/corevalue" }, openGraph: { url: "/corevalue" } };
}

export default async function CoreValuePage() {
  const edited = await getManagedPage("corevalue");
  if (edited) return <ManagedPage page={edited} crumbs={CRUMBS} aside={<SectionNav title="About" links={sectionLinks("About")} current="/corevalue" />} />;

  return (
    <main id="main" className="flex-1">
      <PageHeader
        title="Core Value"
        description="The principles that guide how RiTECHS works with researchers, partners and society."
        crumbs={CRUMBS}
      />
      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/corevalue" />}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {coreValues.map((v, i) => (
            <Reveal
              as="li"
              key={v.title}
              index={i}
              className="group relative overflow-hidden rounded-lg border border-rule bg-surface p-7 transition-colors hover:border-brand/40"
            >
              {/* The number sits behind the text as a watermark, not as a label. */}
              <span
                aria-hidden
                className="pointer-events-none absolute -top-3 right-4 font-serif text-[5rem] leading-none text-brand-wash transition-colors group-hover:text-brand-tint"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h2 className="relative font-serif text-xl text-ink">{v.title}</h2>
              <p className="relative mt-2.5 text-[0.9375rem] leading-relaxed text-muted-ink">{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </PageBody>
    </main>
  );
}
