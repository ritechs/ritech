import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Cpu, GraduationCap, Network, UsersRound } from "lucide-react";
import { managedMetadata } from "@/components/page/managed-page";
import { getManagedPage } from "@/lib/server/content";
import { richToPlainText } from "@ritechs/shared";
import { RichText } from "@/components/page/rich-text";
import { PageBody, Prose, SectionNav, SectionTitle } from "@/components/page/content";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/home/reveal";
import { about } from "@/lib/content/organisation";
import { sectionLinks, routes } from "@/lib/site";
import "./about.css";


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

const MODEL_PARTNERS = [
  { title: "Academia", text: "Researchers, students and the questions that drive new discoveries.", icon: GraduationCap },
  { title: "Industry", text: "Practical challenges, prototypes and the skills to put research to work.", icon: Cpu },
  { title: "Communities", text: "Access and inclusion, with locally led work in the UK and internationally.", icon: UsersRound },
];
const WHO_JOINS = [
  { title: "Mentees", text: "BSc, MSc and PhD students, and aspiring researchers." },
  { title: "Mentors & partners", text: "Academic experts, industry professionals and collaborators." },
];

const BRIDGE = [
  { title: "Mentoring", text: "Expert matching and consultation." },
  { title: "Research Pack", text: "Research methods and writing." },
  { title: "Learning", text: "E-learning, workshops and boot camps." },
  { title: "Joint research", text: "Collaborative projects and materials." },
  { title: "Funding pathways", text: "Scholarship and proposal guidance." },
  { title: "Academic exchange", text: "Seminars and conferences." },
];

const BUILD = [
  { who: "Mentees", items: ["Research capabilities", "Graduate study readiness", "Industry skills and networks"] },
  { who: "Mentors", items: ["Leadership and feedback", "Professional networks", "Mentoring contribution"] },
];

const JOURNEY = ["Join", "Connect", "Learn", "Collaborate", "Grow"];

/** A small uppercase label above a section heading. */
function Eyebrow({ children, onDark = false }: { children: React.ReactNode; onDark?: boolean }) {
  return <p className={`font-headline text-xs tracking-[0.14em] uppercase ${onDark ? "text-highlight" : "text-brand-mid"}`}>{children}</p>;
}

export default async function AboutPage() {
  const edited = await getManagedPage("aboutus");


  return (
    <main id="main" className="flex-1">
      <header className="bg-brand-deep text-white">
        <div className="container-site pt-7 pb-12 md:pt-9 md:pb-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-sm text-white/75">
            <Link href="/" className="hover:underline">Home</Link>
            <span aria-hidden className="text-white/40">/</span>
            <span aria-current="page">About</span>
          </nav>
          <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[1fr_1fr] md:items-start md:gap-14 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
            <div>
              <h1 className="font-serif text-[clamp(2.1rem,1.3rem+2.4vw,3.4rem)] leading-[1.1] font-normal tracking-[-0.01em] text-balance">
                RiTECHS CIC
              </h1>
              <p className="mt-3 max-w-[32ch] font-serif text-xl leading-snug text-white/90 sm:text-2xl">
                A global home for research and innovation
              </p>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-white/70">
                A non-profit UK-based research organisation
              </p>
              <div aria-hidden className="mt-5 h-1 w-14 bg-highlight" />
            </div>
            <div>
              <p className="max-w-[42ch] text-lg leading-relaxed text-white/90 md:text-xl">
                {edited?.intro ? richToPlainText(edited.intro) : "We bring researchers, students and industry partners together to share knowledge and put research into practice."}
              </p>
              <dl className="mt-7 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/20 pt-5">
                <div>
                  <dt className="text-sm text-white/70">Established</dt>
                  <dd className="mt-1 font-serif text-2xl">2021</dd>
                </div>
                <div>
                  <dt className="text-sm text-white/70">Based in</dt>
                  <dd className="mt-1 font-serif text-2xl">United Kingdom</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </header>

      <PageBody aside={<SectionNav title="About" links={sectionLinks("About")} current="/aboutus" />}>
        {edited ? <RichText html={edited.body} /> : <>
        <h2 className="mb-6 font-serif text-3xl text-brand-deep md:text-4xl">Our organisation</h2>
        <Prose paragraphs={about.paragraphs} />
        </>}
      </PageBody>

      {!edited && <>
      <section aria-labelledby="what-we-do" className="border-t border-rule bg-surface py-16 md:py-20">
        <div className="container-site">
          <Eyebrow>What we do</Eyebrow>
          <SectionTitle id="what-we-do" className="mt-2">How we support research</SectionTitle>
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {PILLARS.map((p) => (
              <li key={p.n} className="border-t-2 border-highlight py-6 md:pr-8">
                <span className="font-headline text-sm tracking-[0.12em] text-highlight">{p.n}</span>
                <h3 className="mt-3 font-serif text-xl text-ink">{p.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-ink">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="opportunity" className="py-16 md:py-20">
        <div className="container-site">
          <Eyebrow>The opportunity</Eyebrow>
          <SectionTitle id="opportunity" className="mt-2">What our members need</SectionTitle>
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

      </>}

      <section aria-labelledby="model" className="bg-[#0d1724] py-16 text-white md:py-20">
        <div className="container-site">
          <Eyebrow onDark>Our model</Eyebrow>
          <SectionTitle id="model" className="mt-2 text-white">One platform. Three connected worlds.</SectionTitle>
          <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-slate-300">
            Research and knowledge exchange become shared projects, practical skills and community benefit.
          </p>

          <Reveal fade className="about-network mt-9 rounded-2xl border border-sky-200/15 px-3 py-8 sm:px-6 md:mt-11 md:px-8 md:py-10">
            <div className="about-network-hub relative mx-auto flex w-fit min-w-52 flex-col items-center rounded-xl border border-sky-200/45 bg-[#13263b] px-7 py-5 text-center">
              <Network aria-hidden className="mb-2 size-6 text-sky-200" strokeWidth={1.6} />
              <p className="font-serif text-2xl">RiTECHS</p>
              <p className="mt-1 text-sm text-sky-100/80">Collaboration bridge</p>
            </div>
            <div aria-hidden className="about-network-connectors"><span /></div>
            <ul className="grid gap-3 md:grid-cols-3 md:gap-0">
              {MODEL_PARTNERS.map(({ title, text, icon: Icon }) => (
                <li key={title} className="md:px-2">
                  <div className="about-network-node flex h-full items-start gap-4 rounded-xl border border-sky-200/20 bg-[#122136] px-4 py-5 sm:px-5 xl:gap-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sky-200/10 text-sky-200">
                      <Icon aria-hidden className="size-5" strokeWidth={1.7} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif text-xl text-white lg:text-2xl">{title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="how" className="border-b border-rule bg-[#f5f7fa] py-16 md:py-20">
        <div className="container-site">
          <SectionTitle id="how" className="text-brand-deep">How RiTECHS works</SectionTitle>
          <p className="mt-3 max-w-[64ch] text-[1.0625rem] leading-relaxed text-muted-ink">
            See who joins, how members collaborate, and what they gain through the programme.
          </p>

          <ol className="about-steps mt-9 grid gap-4 lg:mt-11 lg:grid-cols-[1fr_1.55fr_1fr]">
            <Reveal as="li" className="about-step">
              <div className="about-step-header">
                <span className="about-step-number" aria-hidden>01</span>
                <h3 className="font-serif text-2xl text-brand-deep">Who joins</h3>
              </div>
              <dl className="mt-6 space-y-5">
                {WHO_JOINS.map(({ title, text }) => (
                  <div key={title}>
                    <dt className="font-semibold text-ink">{title}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted-ink">{text}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal as="li" index={1} className="about-step about-step-collaboration">
              <div className="about-step-header">
                <span className="about-step-number" aria-hidden>02</span>
                <h3 className="font-serif text-2xl text-brand-deep">How we collaborate</h3>
              </div>
              <dl className="mt-6 grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2">
                {BRIDGE.map(({ title, text }) => (
                  <div key={title} className="border-t border-sky-900/15 pt-3">
                    <dt className="font-semibold text-ink">{title}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted-ink">{text}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal as="li" index={2} className="about-step">
              <div className="about-step-header">
                <span className="about-step-number" aria-hidden>03</span>
                <h3 className="font-serif text-2xl text-brand-deep">What members gain</h3>
              </div>
              <div className="mt-6 space-y-5">
                {BUILD.map(({ who, items }) => (
                  <div key={who}>
                    <h4 className="font-semibold text-ink">{who}</h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm leading-relaxed text-muted-ink marker:text-sky-700">
                      {items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </Reveal>
          </ol>

          <ol aria-label="Member journey" className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-rule-strong pt-5 text-sm font-medium text-brand md:gap-x-5">
            {JOURNEY.map((step, index) => (
              <li key={step} className="flex items-center gap-3 md:gap-5">
                {index > 0 && <ArrowRight aria-hidden className="size-3.5 text-sky-700" />}
                {step}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {!edited && <>
      <section aria-labelledby="offer" className="py-16 md:py-20">
        <div className="container-site">
          <Eyebrow>What we offer</Eyebrow>
          <SectionTitle id="offer" className="mt-2">Support at each stage of research</SectionTitle>
          <ul className="mt-10 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
            {OFFER.map((o) => (
              <li key={o.title} className="border-t border-rule-strong py-6">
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
          <SectionTitle id="community" className="mt-2">Research in the community</SectionTitle>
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

      </>}
      <section aria-labelledby="join" className="bg-brand-darkest bg-stripes py-16 text-white md:py-20">
        <div className="container-site text-center">
          <SectionTitle id="join" className="text-white">Find your place at RiTECHS</SectionTitle>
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
