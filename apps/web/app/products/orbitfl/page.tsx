import type { Metadata } from "next";
import Link from "next/link";
import { Globe, Network, Orbit, RadioTower } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/home/reveal";
import { GroundTrack } from "@/components/products/ground-track";
import { DEMO_ORBIT, orbitfl } from "@/lib/content/products";
import { periodSeconds, speedKmPerSecond, subPoint } from "@/lib/orbit";

export const metadata: Metadata = {
  title: "OrbitFL — satellite orbit simulator",
  description: orbitfl.summary,
  alternates: { canonical: "/products/orbitfl" },
  openGraph: { url: "/products/orbitfl" },
};

const FEATURE_ICONS = { orbit: Orbit, globe: Globe, antenna: RadioTower, network: Network } as const;

/** Telemetry for the hero readout, from the same geometry the map is drawn from. */
function heroTelemetry() {
  const at = periodSeconds(DEMO_ORBIT) * 0.3;
  const point = subPoint(DEMO_ORBIT, at);
  return [
    { label: "Latitude", value: `${point.latDeg.toFixed(2)}°` },
    { label: "Longitude", value: `${point.lonDeg.toFixed(2)}°` },
    { label: "Altitude", value: `${DEMO_ORBIT.altitudeKm} km` },
    { label: "Velocity", value: `${speedKmPerSecond(DEMO_ORBIT).toFixed(2)} km/s` },
  ];
}

export default function OrbitFlPage() {
  const telemetry = heroTelemetry();

  return (
    <main id="main" className="flex-1">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <header className="bg-weave bg-linear-160 from-brand-darkest via-brand-deep to-brand text-white">
        <div className="container-site pt-7 pb-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-sm text-white/75">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <span aria-hidden className="text-white/40">/</span>
            <Link href="/products" className="hover:underline">
              Products
            </Link>
            <span aria-hidden className="text-white/40">/</span>
            <span aria-current="page">OrbitFL</span>
          </nav>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
            <div>
              <span className="text-xs font-semibold tracking-[0.14em] text-highlight uppercase">
                {orbitfl.eyebrow}
              </span>
              <h1 className="mt-4 font-headline text-[clamp(2.4rem,1.5rem+2.8vw,3.25rem)] leading-[1.03] uppercase">
                {orbitfl.name}
              </h1>
              <p className="mt-4 max-w-xl text-[1.125rem] leading-relaxed text-white/80">
                {orbitfl.headline} {orbitfl.summary}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="highlight">
                  <Link href="/contact">Request access</Link>
                </Button>
                <Button asChild variant="outline-inverse">
                  <Link href="/contact">Technical brief</Link>
                </Button>
              </div>
              <dl className="mt-10 flex flex-wrap gap-x-9 gap-y-4 border-t border-white/15 pt-6">
                {orbitfl.heroStats.map((stat) => (
                  <div key={stat.label}>
                    <dd className="numerals-tabular font-headline text-[1.75rem] leading-none">{stat.value}</dd>
                    <dt className="mt-1.5 text-[0.6875rem] tracking-[0.1em] text-white/55 uppercase">
                      {stat.label}
                    </dt>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <GroundTrack
                orbit={DEMO_ORBIT}
                className="rounded-b-none"
                label={
                  <>
                    <b className="font-semibold text-white/85">Low-Earth orbit</b> · ground track, 2 revolutions
                  </>
                }
              />
              <dl className="grid grid-cols-2 gap-px rounded-b-md bg-white/10 ring-1 ring-white/10 sm:grid-cols-4">
                {telemetry.map((item) => (
                  <div key={item.label} className="bg-[#0b1016] px-3.5 py-3">
                    <dt className="text-[0.625rem] tracking-[0.1em] text-white/45 uppercase">{item.label}</dt>
                    <dd className="numerals-tabular mt-0.5 text-[0.9375rem] text-highlight">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </header>

      {/* ── Problem ──────────────────────────────────────────────────── */}
      <section className="bg-paper py-16 md:py-20" aria-labelledby="problem">
        <Reveal fade className="container-site grid gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-16">
          <div>
            <span aria-hidden className="hatch-mark text-highlight" />
            <h2 id="problem" className="mt-5 font-headline text-[2rem] leading-tight text-brand-deep uppercase">
              {orbitfl.problem.heading}
            </h2>
          </div>
          <div>
            {orbitfl.problem.body.map((paragraph) => (
              <p key={paragraph} className="text-[1.0625rem] leading-relaxed text-muted-ink">
                {paragraph}
              </p>
            ))}
            <p className="mt-4 text-[1.0625rem] leading-relaxed font-medium text-ink-soft">{orbitfl.problem.lead}</p>
          </div>
        </Reveal>
      </section>

      {/* ── Features ─────────────────────────────────────────────────── */}
      <section className="py-16 md:py-20" aria-labelledby="capabilities">
        <div className="container-site">
          <Reveal fade>
            <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Capabilities</span>
            <h2 id="capabilities" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
              What OrbitFL does
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {orbitfl.features.map((feature, i) => {
              const Icon = FEATURE_ICONS[feature.icon];
              return (
                <Reveal
                  as="article"
                  key={feature.title}
                  index={i}
                  className="flex items-start gap-4 rounded-md border border-rule bg-surface p-7"
                >
                  <span aria-hidden className="grid size-11 flex-none place-items-center rounded-md bg-brand-wash text-brand">
                    <Icon className="size-5.5" strokeWidth={1.6} />
                  </span>
                  <div>
                    <h3 className="text-[1.0625rem] font-semibold text-brand-deep">{feature.title}</h3>
                    <p className="mt-1.5 text-[0.9375rem] text-muted-ink">{feature.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Method ───────────────────────────────────────────────────── */}
      <section className="bg-weave bg-brand-deep py-16 text-white md:py-20" aria-labelledby="method">
        <div className="container-site">
          <Reveal fade className="grid gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-end md:gap-16">
            <div>
              <span className="text-xs font-semibold tracking-[0.14em] text-highlight uppercase">Method</span>
              <h2 id="method" className="mt-3 font-headline text-[2rem] uppercase">
                {orbitfl.method.heading}
              </h2>
            </div>
            <p className="text-[1.0625rem] leading-relaxed text-white/70">{orbitfl.method.lead}</p>
          </Reveal>
          <ol className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {orbitfl.method.stages.map((stage, i) => (
              <Reveal
                as="li"
                key={stage.title}
                index={i}
                className="lg:px-6 lg:first:pl-0 lg:not-last:border-r lg:not-last:border-white/15"
              >
                <span className="font-headline text-xs tracking-[0.14em] text-highlight">
                  STAGE {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2.5 text-[1.0625rem] font-semibold">{stage.title}</h3>
                <p className="mt-2 text-[0.875rem] text-white/65">
                  {stage.text}
                  {stage.code && <code className="mt-1 block font-mono text-[0.8125rem] text-white/85">{stage.code}</code>}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Interface ────────────────────────────────────────────────── */}
      <section className="py-16 md:py-20" aria-labelledby="interface">
        <div className="container-site">
          <Reveal fade>
            <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Interface</span>
            <h2 id="interface" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
              Three ways to read an orbit
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Reveal as="article" index={0} className="overflow-hidden rounded-md border border-rule">
              <PanelBar title="Ground track" />
              <GroundTrack
                orbit={DEMO_ORBIT}
                viewBox="255 0 465 360"
                crop
                className="h-44 rounded-none ring-0"
              />
              <p className="border-t border-rule px-4 py-3.5 text-[0.8125rem] text-muted-ink">
                Follow the sub-satellite point across successive revolutions.
              </p>
            </Reveal>

            <Reveal as="article" index={1} className="overflow-hidden rounded-md border border-rule">
              <PanelBar title="Pass schedule" />
              <div className="h-44 bg-[#0b1016] py-2">
                {orbitfl.samplePasses.map((pass) => (
                  <div
                    key={pass.when}
                    className="numerals-tabular flex justify-between border-b border-white/5 px-3 py-[0.42rem] text-[0.6875rem] text-white/75 last:border-0"
                  >
                    <span>{pass.when}</span>
                    <b className="font-semibold text-highlight">{pass.elevation}</b>
                    <span>{pass.duration}</span>
                  </div>
                ))}
              </div>
              <p className="border-t border-rule px-4 py-3.5 text-[0.8125rem] text-muted-ink">
                Every pass over your station for the next seven days.
              </p>
            </Reveal>

            <Reveal as="article" index={2} className="overflow-hidden rounded-md border border-rule">
              <PanelBar title="Sky plot" />
              <div className="grid h-44 place-items-center bg-[#0b1016]">
                <svg viewBox="0 0 200 200" className="size-full" role="img" aria-label="Azimuth and elevation sky plot">
                  <g fill="none" stroke="rgb(255 255 255 / 0.14)">
                    <circle cx="100" cy="100" r="78" stroke="rgb(255 255 255 / 0.2)" />
                    <circle cx="100" cy="100" r="52" />
                    <circle cx="100" cy="100" r="26" />
                    <line x1="22" y1="100" x2="178" y2="100" />
                    <line x1="100" y1="22" x2="100" y2="178" />
                  </g>
                  <text x="100" y="15" fill="rgb(255 255 255 / 0.45)" fontSize="9" textAnchor="middle">N</text>
                  <text x="189" y="104" fill="rgb(255 255 255 / 0.45)" fontSize="9" textAnchor="middle">E</text>
                  <path d="M34 128 Q 78 36 150 74" fill="none" stroke="var(--highlight)" strokeWidth="2" />
                  <circle cx="96" cy="58" r="4" fill="var(--highlight)" />
                </svg>
              </div>
              <p className="border-t border-rule px-4 py-3.5 text-[0.8125rem] text-muted-ink">
                Azimuth and elevation as the satellite crosses your sky.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Validation ───────────────────────────────────────────────── */}
      <section className="bg-sand py-16 md:py-20" aria-labelledby="validation">
        <Reveal fade className="container-site grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-start md:gap-16">
          <div>
            <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Validation</span>
            <h2 id="validation" className="mt-3 font-headline text-[2rem] leading-tight text-brand-deep uppercase">
              {orbitfl.validation.heading}
            </h2>
            <p className="mt-4 text-[0.9375rem] text-muted-ink">{orbitfl.validation.text}</p>
            <div className="mt-8 rounded-md bg-warning-wash p-6">
              <h3 className="text-[0.9375rem] font-semibold text-warning">Known limitations</h3>
              <p className="mt-2 text-[0.875rem] text-ink-soft">{orbitfl.validation.limitations}</p>
            </div>
          </div>
          <div>
            <table className="w-full border-collapse text-[0.9375rem]">
              <thead>
                <tr>
                  <th scope="col" className="border-b border-rule py-3 text-left font-semibold text-brand-deep">
                    Time from epoch
                  </th>
                  <th scope="col" className="w-1/3 border-b border-rule py-3 text-left font-semibold text-brand-deep">
                    Along-track RMS
                  </th>
                  <th scope="col" className="w-1/3 border-b border-rule py-3 text-left font-semibold text-brand-deep">
                    Radial RMS
                  </th>
                </tr>
              </thead>
              <tbody>
                {orbitfl.validation.rows.map((row) => (
                  <tr key={row.at}>
                    <th scope="row" className="border-b border-rule py-3 text-left font-normal text-muted-ink">
                      {row.at}
                    </th>
                    <td className="numerals-tabular border-b border-rule py-3 text-muted-ink">{row.along}</td>
                    <td className="numerals-tabular border-b border-rule py-3 text-muted-ink">{row.radial}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-[0.8125rem] text-faint-ink">{orbitfl.validation.source}</p>
          </div>
        </Reveal>
      </section>

      {/* ── Audiences ────────────────────────────────────────────────── */}
      <section className="py-16 md:py-20" aria-labelledby="audiences">
        <div className="container-site">
          <Reveal fade>
            <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Who it is for</span>
            <h2 id="audiences" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
              Built for four kinds of user
            </h2>
          </Reveal>
          <div className="mt-11 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {orbitfl.audiences.map((audience, i) => (
              <Reveal key={audience.title} index={i}>
                <span aria-hidden className="block h-[3px] w-8 bg-highlight" />
                <h3 className="mt-4 text-base font-semibold text-brand-deep">{audience.title}</h3>
                <p className="mt-2 text-[0.875rem] text-muted-ink">{audience.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Specifications ───────────────────────────────────────────── */}
      <section className="bg-paper py-16 md:py-20" aria-labelledby="specifications">
        <Reveal fade className="container-site grid gap-10 md:grid-cols-2 md:items-start md:gap-16">
          <div>
            <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Specifications</span>
            <h2 id="specifications" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
              Technical detail
            </h2>
            <SpecTable rows={orbitfl.specs} />
          </div>
          <div>
            <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Release</span>
            <h2 className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">Version and citation</h2>
            <SpecTable rows={orbitfl.release} />
            <p className="mt-8 text-[0.8125rem] tracking-[0.1em] text-faint-ink uppercase">Cite OrbitFL</p>
            <p className="mt-3 rounded-r-md border-l-[3px] border-brand bg-brand-wash px-6 py-5 font-mono text-[0.8125rem] leading-relaxed text-ink-soft">
              {orbitfl.citation}
            </p>
          </div>
        </Reveal>
      </section>

      {/* ── Access ───────────────────────────────────────────────────── */}
      <section className="py-16 md:py-20" aria-labelledby="access">
        <div className="container-site">
          <Reveal fade>
            <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Access</span>
            <h2 id="access" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
              Licensing
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {orbitfl.tiers.map((tier, i) => (
              <Reveal
                as="article"
                key={tier.name}
                index={i}
                className={`flex flex-col rounded-md border p-7 ${tier.featured ? "border-brand ring-1 ring-brand" : "border-rule"}`}
              >
                <h3 className="font-headline text-[1.125rem] text-brand-deep uppercase">{tier.name}</h3>
                <p className="numerals-tabular mt-2 font-headline text-[2rem] leading-none text-brand">{tier.price}</p>
                <p className="mt-1.5 text-[0.8125rem] text-faint-ink">{tier.per}</p>
                <ul className="my-7 grid flex-1 content-start gap-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="relative pl-5 text-[0.875rem] text-muted-ink">
                      <span aria-hidden className="absolute top-2 left-0 size-2 rounded-full bg-highlight" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button asChild variant={tier.featured ? "default" : "outline"} className="w-full">
                  <Link href="/contact">{tier.action}</Link>
                </Button>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-[0.875rem] text-faint-ink">
            RiTECHS Digital Subscription Members receive Institutional access as part of membership.
          </p>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────── */}
      <section className="bg-paper py-16 md:py-20" aria-labelledby="faq">
        <div className="container-site">
          <Reveal fade>
            <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Questions</span>
            <h2 id="faq" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
              Before you ask
            </h2>
          </Reveal>
          <dl className="mt-8 grid md:grid-cols-2 md:gap-x-16">
            {orbitfl.faqs.map((faq, i) => (
              <Reveal key={faq.q} index={i} className="border-b border-rule py-5">
                <dt className="text-base font-semibold text-brand-deep">{faq.q}</dt>
                <dd className="mt-2 text-[0.9375rem] text-muted-ink">{faq.a}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Closing ──────────────────────────────────────────────────── */}
      <section className="bg-stripes bg-brand text-white">
        <div className="container-site flex flex-col gap-7 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-headline text-[1.75rem] uppercase">Try it on your own orbit</h2>
            <p className="mt-2 max-w-xl text-[0.9375rem] text-white/80">
              Bring a TLE and a ground station, and we will walk you through the next seven days of passes.
            </p>
          </div>
          <div className="flex flex-none flex-wrap gap-3">
            <Button asChild variant="highlight">
              <Link href="/contact">Request access</Link>
            </Button>
            <Button asChild variant="outline-inverse">
              <Link href="/products">All products</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

/** The window chrome above each interface panel. */
function PanelBar({ title }: { title: string }) {
  return (
    <div className="flex h-7 items-center gap-1.5 bg-brand-deep px-3">
      <span aria-hidden className="size-[7px] rounded-full bg-white/25" />
      <span aria-hidden className="size-[7px] rounded-full bg-white/25" />
      <span aria-hidden className="size-[7px] rounded-full bg-white/25" />
      <span className="ml-2 text-[0.625rem] tracking-[0.06em] text-white/60 uppercase">{title}</span>
    </div>
  );
}

function SpecTable({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="mt-7">
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-[34%_1fr] gap-4 border-b border-rule py-3.5">
          <dt className="text-[0.9375rem] font-semibold text-brand-deep">{row.label}</dt>
          <dd className="text-[0.9375rem] text-muted-ink">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
