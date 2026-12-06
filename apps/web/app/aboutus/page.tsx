import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ManagedPage, managedMetadata } from "@/components/page/managed-page";
import { getManagedPage, getStats } from "@/lib/server/content";
import { PageHeader } from "@/components/page/page-header";
import { PageBody, Prose, SectionNav, LinkCard, SectionTitle } from "@/components/page/content";
import { Button } from "@/components/ui/button";
import { about, missionVision } from "@/lib/content/organisation";
import { sectionLinks, routes } from "@/lib/site";

const CRUMBS = [{ label: "Home", href: "/" }, { label: "About" }];
const designedMetadata: Metadata = { title: "About", description: about.paragraphs[0]!.slice(0, 155) };

export async function generateMetadata(): Promise<Metadata> {
  const meta = await managedMetadata("aboutus", designedMetadata);
  return { ...meta, alternates: { canonical: "/aboutus" }, openGraph: { url: "/aboutus" } };
}

/** The three things RiTECHS does, as the founder's pitch puts them. */
const PILLARS = [
  { n: "01", title: "Connect expertise", text: "Bring researchers, scholars and industry professionals together across borders and disciplines." },
  { n: "02", title: "Develop capability", text: "Support research, publications, professional learning and structured mentoring from BSc to PhD." },
  { n: "03", title: "Create practical value", text: "Enable collaborative projects and technology-driven solutions that reach beyond the laboratory." },
];

const OPPORTUNITY = [
  { n: "01", title: "Research talent", text: "Needs mentorship, methods, resources and publication guidance." },
  { n: "02", title: "Industry", text: "Needs relevant expertise, skilled people and practical innovation." },
  { n: "03", title: "Communities", text: "Need affordable solutions, digital access and opportunities." },
];

const OFFER = [
  { title: "Mentorship", text: "Research guidance and expert feedback, matched to your field." },
  { title: "Research Pack", text: "Structured learning from BSc to PhD: methods, writing and review." },
  { title: "Funding pathways", text: "Proposal development and scholarship guidance." },
  { title: "Publication support", text: "Writing, venue selection and peer-review preparation." },
  { title: "Training & CPD", text: "Hands-on workshops, boot camps and professional skills." },
  { title: "Products & solutions", text: "Prototypes, digital tools and technology transfer." },
];

const COMMUNITY = [
  { key: "Access", title: "Inclusive research", text: "Mentorship and training for students and early-career professionals." },
  { key: "Skills", title: "Digital inclusion", text: "Cybersecurity awareness, digital literacy and employability." },
  { key: "Solutions", title: "Community-led innovation", text: "Affordable, sustainable solutions for local societal challenges." },
];

const JOURNEY = ["Join", "Connect", "Learn", "Collaborate", "Grow"];

/** A small uppercase label above a section heading. */
function Eyebrow({ children, onDark = false }: { children: React.ReactNode; onDark?: boolean }) {
  return <p className={`font-headline text-xs tracking-[0.14em] uppercase ${onDark ? "text-highlight" : "text-brand-mid"}`}>{children}</p>;
}

export default async function AboutPage() {
  const edited = await getManagedPage("aboutus");
  if (edited) return <ManagedPage page={edited} crumbs={CRUMBS} aside={<SectionNav title="About" links={sectionLinks("About")} current="/aboutus" />} />;

  // Live figures where the site already counts them; the two outcome figures
  // below are reported by RiTECHS and have no counter behind them.
  const stats = await getStats();
  const figures = [
    { value: stats.mentors, label: "Research mentors", note: "Academics and industry researchers" },
    { value: stats.members, label: "Members", note: "Approved mentors and mentees" },
    { value: stats.countries, label: "Countries", note: "Member locations worldwide" },
    { value: stats.conferences, label: "Conferences", note: "Hosted or co-organised since 2021" },
  ].filter((f) => f.value > 0);

  return (
    <main id="main" className="flex-1">
      <PageHeader
        title={about.title}
        description="A UK-based research organisation, established in 2021, connecting researchers, scholars and innovators through publications, academia–industry collaboration and technology-driven solutions."
        crumbs={CRUMBS}
      />

      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/aboutus" />}>
        <Prose paragraphs={about.paragraphs} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          <LinkCard href="/mission" title="Our Mission" text={missionVision.mission} />
          <LinkCard href="/mission" title="Our Vision" text={missionVision.vision} />
        </div>
      </PageBody>

      <section aria-labelledby="what-we-do" className="border-t border-rule bg-surface py-16 md:py-20">
        <div className="container-site">
          <Eyebrow>What we do</Eyebrow>
          <SectionTitle id="what-we-do" className="mt-2">Connect expertise. Develop capability. Create practical value.</SectionTitle>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {PILLARS.map((p) => (
              <li key={p.n} className="rounded-lg border border-rule bg-surface p-6 md:p-7">
                <span className="font-headline text-sm tracking-[0.12em] text-highlight">{p.n}</span>
                <h3 className="mt-3 font-serif text-xl text-ink">{p.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-ink">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {figures.length > 0 && (
        <section aria-labelledby="network" className="bg-sand py-16 md:py-20">
          <div className="container-site">
            <Eyebrow>Our network</Eyebrow>
            <SectionTitle id="network" className="mt-2">Already international. Already active.</SectionTitle>
            <dl className="mt-10 grid grid-cols-2 gap-8 lg:grid-cols-4">
              {figures.map((f) => (
                <div key={f.label}>
                  <dd className="font-serif text-[2.75rem] leading-none text-brand numerals-tabular">{f.value}</dd>
                  <dt className="mt-2.5 text-[0.9375rem] font-medium text-ink">{f.label}</dt>
                  <p className="mt-1 text-[0.8125rem] text-faint-ink">{f.note}</p>
                </div>
              ))}
            </dl>
            <div className="mt-10 grid gap-8 border-t border-brand-tint pt-9 sm:grid-cols-2">
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-[2.25rem] leading-none text-brand numerals-tabular">500+</span>
                <span>
                  <span className="block text-[0.9375rem] font-medium text-ink">Research publications</span>
                  <span className="block text-[0.8125rem] text-faint-ink">Reported across the RiTECHS network</span>
                </span>
              </div>
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-[2.25rem] leading-none text-brand numerals-tabular">20+</span>
                <span>
                  <span className="block text-[0.9375rem] font-medium text-ink">PhD funding successes</span>
                  <span className="block text-[0.8125rem] text-faint-ink">Reported mentee outcomes</span>
                </span>
              </div>
            </div>
            <p className="mt-8 flex flex-wrap items-center gap-2.5 text-sm text-muted-ink">
              <span>Published in</span>
              {["IEEE Transactions", "Q1 / Q2 journals", "ACM conferences", "A* conferences"].map((v) => (
                <span key={v} className="rounded-full border border-brand-tint bg-surface px-3 py-1.5 text-[0.8125rem] font-medium text-ink">{v}</span>
              ))}
            </p>
          </div>
        </section>
      )}

      <section aria-labelledby="opportunity" className="py-16 md:py-20">
        <div className="container-site">
          <Eyebrow>The opportunity</Eyebrow>
          <SectionTitle id="opportunity" className="mt-2">Talent is everywhere. Opportunity is not.</SectionTitle>
          <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-ink">
            The challenge is connecting good ideas with the people, resources and pathways needed to develop them.
          </p>
          <ul className="mt-10 grid overflow-hidden rounded-lg border border-rule md:grid-cols-3">
            {OPPORTUNITY.map((o) => (
              <li key={o.n} className="border-b border-rule p-6 last:border-b-0 md:border-r md:border-b-0 md:last:border-r-0 md:p-7">
                <span className="font-headline text-sm tracking-[0.12em] text-highlight">{o.n}</span>
                <h3 className="mt-3 font-serif text-xl text-ink">{o.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-ink">{o.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="model" className="bg-brand-deep bg-weave py-16 text-white md:py-20">
        <div className="container-site">
          <Eyebrow onDark>Our model</Eyebrow>
          <SectionTitle id="model" className="mt-2 text-white">One platform. Three connected worlds.</SectionTitle>
          <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-white/80">
            Research and knowledge exchange become shared projects, practical skills and community benefit.
          </p>
          <div className="mt-10 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
            <div className="rounded-lg border border-white/20 bg-white/5 p-6">
              <h3 className="font-serif text-xl">Academia</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/75">Expertise, students and research questions.</p>
            </div>
            <div className="self-center rounded-lg bg-highlight px-6 py-5 text-center text-on-highlight lg:min-w-52">
              <span className="font-headline text-xs tracking-[0.1em] uppercase">RiTECHS</span>
              <span className="mt-0.5 block font-serif text-xl">Collaboration bridge</span>
            </div>
            <div className="rounded-lg border border-white/20 bg-white/5 p-6">
              <h3 className="font-serif text-xl">Industry</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/75">Applied problems, prototypes and skills.</p>
            </div>
          </div>
          <div className="mt-4 rounded-lg border border-white/20 bg-white/5 p-6">
            <h3 className="font-serif text-xl">Communities</h3>
            <p className="mt-2 text-[0.9375rem] leading-relaxed text-white/75">
              Access, inclusion and local challenges — in the UK and internationally, including lower- and middle-income countries.
            </p>
          </div>
          <ol className="mt-10 flex flex-wrap items-center gap-2 font-headline text-[0.8125rem] tracking-[0.1em] uppercase">
            {JOURNEY.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="rounded-full border border-white/25 bg-white/10 px-4 py-2">{step}</span>
                {i < JOURNEY.length - 1 && <span aria-hidden className="text-highlight">→</span>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="offer" className="py-16 md:py-20">
        <div className="container-site">
          <Eyebrow>What we offer</Eyebrow>
          <SectionTitle id="offer" className="mt-2">One portfolio, built around the research journey</SectionTitle>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {OFFER.map((o) => (
              <li key={o.title} className="rounded-lg border border-rule bg-surface p-6">
                <h3 className="font-serif text-lg text-ink">{o.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-ink">{o.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="community" className="border-t border-rule bg-paper py-16 md:py-20">
        <div className="container-site">
          <Eyebrow>Community purpose</Eyebrow>
          <SectionTitle id="community" className="mt-2">Innovation must reach beyond the lab</SectionTitle>
          <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-ink">
            A community-interest direction focused on people with fewer educational, technological and economic opportunities.
          </p>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {COMMUNITY.map((c) => (
              <li key={c.key}>
                <span className="font-serif text-2xl text-highlight">{c.key}</span>
                <h3 className="mt-2 font-serif text-lg text-ink">{c.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-ink">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="join" className="bg-brand-darkest bg-stripes py-16 text-white md:py-20">
        <div className="container-site text-center">
          <SectionTitle id="join" className="text-white">Join us. Bring your expertise.</SectionTitle>
          <p className="mx-auto mt-3 max-w-[52ch] text-[1.0625rem] leading-relaxed text-white/80">
            Become a mentee, a mentor or a partner. RiTECHS works with universities, industry, government and community organisations.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild variant="highlight">
              <Link href={routes.register}>
                Join our research community <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline-inverse">
              <Link href="/membership">Partner with us</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
