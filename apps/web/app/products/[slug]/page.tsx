import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/home/reveal";
import { DEMO_ORBIT, DEMO_STATION, GroundTrack } from "@/components/products/ground-track";
import { ProductIcon, StatusBadge, TINTS } from "@/components/products/product-bits";
import { VideoEmbed } from "@/components/products/video-embed";
import { getProduct, getProducts, type Product } from "@/lib/server/content";
import { nextPasses, passTrack, periodSeconds, speedKmPerSecond, subPoint } from "@/lib/orbit";
import { staticSlugs } from "@/lib/utils";

export async function generateStaticParams() {
  return staticSlugs((await getProducts()).map((p) => p.slug));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found" };
  const url = `/products/${product.slug}`;
  return {
    title: product.name,
    description: (product.summary ?? product.tagline).slice(0, 155),
    alternates: { canonical: url },
    openGraph: { url },
  };
}

/* ── pieces ─────────────────────────────────────────────────────────── */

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

const clock = (seconds: number) => {
  const d = new Date(Date.UTC(2026, 0, 1) + seconds * 1000);
  return `${String(d.getUTCDate() - 1).padStart(2, "0")}d ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
};
const mmss = (seconds: number) => `${Math.floor(seconds / 60)}m ${String(Math.round(seconds % 60)).padStart(2, "0")}s`;

/**
 * The orbital analysis panels, shown only for a product with the ground
 * track turned on. Everything here is computed from the orbit — the pass
 * times and the sky plot are the real geometry, not sample rows.
 */
function OrbitPanels() {
  const passes = nextPasses(DEMO_ORBIT, DEMO_STATION).slice(0, 5);
  // Bound to a local so noUncheckedIndexedAccess narrows it once, not twice.
  const first = passes[0];
  const track = first ? passTrack(DEMO_ORBIT, DEMO_STATION, first) : [];

  // Sky plot: 90° elevation at the centre, horizon at r = 78.
  const plot = track.map((a) => {
    const r = ((90 - a.elevationDeg) / 90) * 78;
    const theta = (a.azimuthDeg * Math.PI) / 180;
    return `${(100 + r * Math.sin(theta)).toFixed(1)},${(100 - r * Math.cos(theta)).toFixed(1)}`;
  });

  return (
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
            <GroundTrack orbit={DEMO_ORBIT} viewBox="255 0 465 360" crop className="h-44 rounded-none ring-0" />
            <p className="border-t border-rule px-4 py-3.5 text-[0.8125rem] text-muted-ink">
              Follow the sub-satellite point across successive revolutions.
            </p>
          </Reveal>

          <Reveal as="article" index={1} className="overflow-hidden rounded-md border border-rule">
            <PanelBar title={`Passes · ${DEMO_STATION.name}`} />
            <div className="h-44 bg-[#0b1016] py-2">
              {passes.map((pass) => (
                <div
                  key={pass.startSeconds}
                  className="numerals-tabular flex justify-between border-b border-white/5 px-3 py-[0.42rem] text-[0.6875rem] text-white/75 last:border-0"
                >
                  <span>{clock(pass.startSeconds)}</span>
                  <b className="font-semibold text-highlight">{pass.maxElevationDeg.toFixed(1)}° EL</b>
                  <span>{mmss(pass.durationSeconds)}</span>
                </div>
              ))}
            </div>
            <p className="border-t border-rule px-4 py-3.5 text-[0.8125rem] text-muted-ink">
              Every pass above 5° over your station, for the next seven days.
            </p>
          </Reveal>

          <Reveal as="article" index={2} className="overflow-hidden rounded-md border border-rule">
            <PanelBar title={`Sky plot · ${DEMO_STATION.name}`} />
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
                {plot.length > 1 && (
                  <>
                    <polyline points={plot.join(" ")} fill="none" stroke="var(--highlight)" strokeWidth="2" />
                    <circle cx={plot[0]!.split(",")[0]} cy={plot[0]!.split(",")[1]} r="3.5" fill="var(--highlight)" />
                  </>
                )}
              </svg>
            </div>
            <p className="border-t border-rule px-4 py-3.5 text-[0.8125rem] text-muted-ink">
              Azimuth and elevation through the next pass.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function HeroVisual({ product }: { product: Product }) {
  if (product.showGroundTrack) {
    const at = periodSeconds(DEMO_ORBIT) * 0.3;
    const point = subPoint(DEMO_ORBIT, at);
    const telemetry = [
      { label: "Latitude", value: `${point.latDeg.toFixed(2)}°` },
      { label: "Longitude", value: `${point.lonDeg.toFixed(2)}°` },
      { label: "Altitude", value: `${DEMO_ORBIT.altitudeKm} km` },
      { label: "Velocity", value: `${speedKmPerSecond(DEMO_ORBIT).toFixed(2)} km/s` },
    ];
    return (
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
    );
  }
  if (product.heroUrl) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-md ring-1 ring-white/10">
        <Image src={product.heroUrl} alt="" fill sizes="(min-width: 1024px) 40rem, 100vw" className="object-cover" />
      </div>
    );
  }
  return (
    <div className={`grid aspect-[16/10] place-items-center rounded-md ${TINTS[0]} ring-1 ring-white/10`}>
      <ProductIcon name={product.icon} className="size-24 text-white/80" strokeWidth={0.8} />
    </div>
  );
}

/* ── page ───────────────────────────────────────────────────────────── */

async function ProductContent({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();

  const hasProblem = !!(p.problemHeading || p.problemBody || p.problemLead);
  const hasValidation = p.validationRows.length > 0 || !!p.validationLimitations || !!p.validationText;
  const hasSpecs = p.specs.length > 0 || p.release.length > 0 || !!p.citation;

  return (
    <main id="main" className="flex-1">
      {/* Hero */}
      <header className="bg-weave bg-linear-160 from-brand-darkest via-brand-deep to-brand text-white">
        <div className="container-site pt-7 pb-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-sm text-white/75">
            <Link href="/" className="hover:underline">Home</Link>
            <span aria-hidden className="text-white/40">/</span>
            <Link href="/products" className="hover:underline">Products</Link>
            <span aria-hidden className="text-white/40">/</span>
            <span aria-current="page">{p.name}</span>
          </nav>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-14 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
            <div>
              {p.eyebrow && (
                <span className="text-xs font-semibold tracking-[0.14em] text-highlight uppercase">{p.eyebrow}</span>
              )}
              <h1 className="mt-4 font-headline text-[clamp(2.4rem,1.5rem+2.8vw,3.25rem)] leading-[1.03] uppercase">
                {p.name}
              </h1>
              <div className="mt-4">
                <StatusBadge stage={p.stage} />
              </div>
              <p className="mt-4 max-w-xl text-[1.125rem] leading-relaxed text-white/80">
                {[p.headline, p.summary].filter(Boolean).join(" ") || p.tagline}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="highlight">
                  <Link href={p.ctaHref || "/contact"}>{p.ctaLabel || "Request access"}</Link>
                </Button>
                <Button asChild variant="outline-inverse">
                  <Link href="/contact">Ask a question</Link>
                </Button>
              </div>
              {p.heroStats.length > 0 && (
                <dl className="mt-10 flex flex-wrap gap-x-9 gap-y-4 border-t border-white/15 pt-6">
                  {p.heroStats.map((stat) => (
                    <div key={stat.label}>
                      <dd className="numerals-tabular font-headline text-[1.75rem] leading-none">{stat.value}</dd>
                      <dt className="mt-1.5 text-[0.6875rem] tracking-[0.1em] text-white/55 uppercase">{stat.label}</dt>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <HeroVisual product={p} />
          </div>
        </div>
      </header>

      {/* Problem */}
      {hasProblem && (
        <section className="bg-paper py-16 md:py-20" aria-labelledby="problem">
          <Reveal fade className="container-site grid gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-16">
            <div>
              <span aria-hidden className="hatch-mark text-highlight" />
              <h2 id="problem" className="mt-5 font-headline text-[2rem] leading-tight text-brand-deep uppercase">
                {p.problemHeading || "Why it exists"}
              </h2>
            </div>
            <div>
              {p.problemBody && <p className="text-[1.0625rem] leading-relaxed text-muted-ink">{p.problemBody}</p>}
              {p.problemLead && (
                <p className="mt-4 text-[1.0625rem] leading-relaxed font-medium text-ink-soft">{p.problemLead}</p>
              )}
            </div>
          </Reveal>
        </section>
      )}

      {/* Features */}
      {p.features.length > 0 && (
        <section className="py-16 md:py-20" aria-labelledby="capabilities">
          <div className="container-site">
            <Reveal fade>
              <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Capabilities</span>
              <h2 id="capabilities" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
                What {p.name} does
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {p.features.map((feature, i) => (
                <Reveal
                  as="article"
                  key={feature.title}
                  index={i}
                  className="flex items-start gap-4 rounded-md border border-rule bg-surface p-7"
                >
                  <span aria-hidden className="grid size-11 flex-none place-items-center rounded-md bg-brand-wash text-brand">
                    <ProductIcon name={feature.icon ?? "package"} className="size-5.5" strokeWidth={1.6} />
                  </span>
                  <div>
                    <h3 className="text-[1.0625rem] font-semibold text-brand-deep">{feature.title}</h3>
                    <p className="mt-1.5 text-[0.9375rem] text-muted-ink">{feature.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Video */}
      {p.videos.length > 0 && (
        <section className="bg-paper py-16 md:py-20" aria-labelledby="watch">
          <div className="container-site">
            <Reveal fade>
              <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Watch</span>
              <h2 id="watch" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
                {p.videos.length === 1 ? "See it working" : "Videos"}
              </h2>
            </Reveal>
            <div className={`mt-10 grid gap-8 ${p.videos.length > 1 ? "md:grid-cols-2" : "mx-auto max-w-4xl"}`}>
              {p.videos.map((video, i) => (
                <Reveal key={video.url} index={i}>
                  <VideoEmbed url={video.url} title={video.title} />
                  {video.title && <p className="mt-3 text-[0.9375rem] text-muted-ink">{video.title}</p>}
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Method */}
      {p.steps.length > 0 && (
        <section className="bg-weave bg-brand-deep py-16 text-white md:py-20" aria-labelledby="method">
          <div className="container-site">
            <Reveal fade className="grid gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-end md:gap-16">
              <div>
                <span className="text-xs font-semibold tracking-[0.14em] text-highlight uppercase">Method</span>
                <h2 id="method" className="mt-3 font-headline text-[2rem] uppercase">
                  {p.methodHeading || "How it works"}
                </h2>
              </div>
              {p.methodLead && <p className="text-[1.0625rem] leading-relaxed text-white/70">{p.methodLead}</p>}
            </Reveal>
            <ol className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-0">
              {p.steps.map((step, i) => (
                <Reveal
                  as="li"
                  key={step.title}
                  index={i}
                  className="lg:px-6 lg:first:pl-0 lg:not-last:border-r lg:not-last:border-white/15"
                >
                  <span className="font-headline text-xs tracking-[0.14em] text-highlight">
                    STAGE {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2.5 text-[1.0625rem] font-semibold">{step.title}</h3>
                  <p className="mt-2 text-[0.875rem] text-white/65">
                    {step.text}
                    {step.code && <code className="mt-1 block font-mono text-[0.8125rem] text-white/85">{step.code}</code>}
                  </p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {p.showGroundTrack && <OrbitPanels />}

      {/* Validation */}
      {hasValidation && (
        <section className="bg-sand py-16 md:py-20" aria-labelledby="validation">
          <Reveal fade className="container-site grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-start md:gap-16">
            <div>
              <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Validation</span>
              <h2 id="validation" className="mt-3 font-headline text-[2rem] leading-tight text-brand-deep uppercase">
                {p.validationHeading || "How we checked it"}
              </h2>
              {p.validationText && <p className="mt-4 text-[0.9375rem] text-muted-ink">{p.validationText}</p>}
              {p.validationLimitations && (
                <div className="mt-8 rounded-md bg-warning-wash p-6">
                  <h3 className="text-[0.9375rem] font-semibold text-warning">Known limitations</h3>
                  <p className="mt-2 text-[0.875rem] text-ink-soft">{p.validationLimitations}</p>
                </div>
              )}
            </div>
            <div>
              {p.validationRows.length > 0 && (
                <table className="w-full border-collapse text-[0.9375rem]">
                  {p.validationColumns.length > 0 && (
                    <thead>
                      <tr>
                        {p.validationColumns.map((heading) => (
                          <th
                            key={heading}
                            scope="col"
                            className="border-b border-rule py-3 text-left font-semibold text-brand-deep"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {p.validationRows.map((row, r) => (
                      <tr key={r}>
                        {row.map((cell, c) => (
                          <td
                            key={c}
                            className={`border-b border-rule py-3 text-muted-ink ${c === 0 ? "" : "numerals-tabular"}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {p.validationSource && <p className="mt-4 text-[0.8125rem] text-faint-ink">{p.validationSource}</p>}
            </div>
          </Reveal>
        </section>
      )}

      {/* Audiences */}
      {p.audiences.length > 0 && (
        <section className="py-16 md:py-20" aria-labelledby="audiences">
          <div className="container-site">
            <Reveal fade>
              <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Who it is for</span>
              <h2 id="audiences" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
                Built for your work
              </h2>
            </Reveal>
            <div className="mt-11 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {p.audiences.map((audience, i) => (
                <Reveal key={audience.title} index={i}>
                  <span aria-hidden className="block h-[3px] w-8 bg-highlight" />
                  <h3 className="mt-4 text-base font-semibold text-brand-deep">{audience.title}</h3>
                  <p className="mt-2 text-[0.875rem] text-muted-ink">{audience.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Specifications */}
      {hasSpecs && (
        <section className="bg-paper py-16 md:py-20" aria-labelledby="specifications">
          <Reveal fade className="container-site grid gap-10 md:grid-cols-2 md:items-start md:gap-16">
            <div>
              <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Specifications</span>
              <h2 id="specifications" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
                Technical detail
              </h2>
              {p.specs.length > 0 && <SpecTable rows={p.specs} />}
            </div>
            <div>
              {p.release.length > 0 && (
                <>
                  <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Release</span>
                  <h2 className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">Version</h2>
                  <SpecTable rows={p.release} />
                </>
              )}
              {p.citation && (
                <>
                  <p className="mt-8 text-[0.8125rem] tracking-[0.1em] text-faint-ink uppercase">Cite {p.name}</p>
                  <p className="mt-3 rounded-r-md border-l-[3px] border-brand bg-brand-wash px-6 py-5 font-mono text-[0.8125rem] leading-relaxed text-ink-soft">
                    {p.citation}
                  </p>
                </>
              )}
            </div>
          </Reveal>
        </section>
      )}

      {/* Access */}
      {p.tiers.length > 0 && (
        <section className="py-16 md:py-20" aria-labelledby="access">
          <div className="container-site">
            <Reveal fade>
              <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Access</span>
              <h2 id="access" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
                Licensing
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {p.tiers.map((tier, i) => (
                <Reveal
                  as="article"
                  key={tier.name}
                  index={i}
                  className={`flex flex-col rounded-md border p-7 ${tier.featured ? "border-brand ring-1 ring-brand" : "border-rule"}`}
                >
                  <h3 className="font-headline text-[1.125rem] text-brand-deep uppercase">{tier.name}</h3>
                  <p className="numerals-tabular mt-2 font-headline text-[2rem] leading-none text-brand">{tier.price}</p>
                  {tier.per && <p className="mt-1.5 text-[0.8125rem] text-faint-ink">{tier.per}</p>}
                  <ul className="my-7 grid flex-1 content-start gap-2.5">
                    {tier.features.map((feature) => (
                      <li key={feature} className="relative pl-5 text-[0.875rem] text-muted-ink">
                        <span aria-hidden className="absolute top-2 left-0 size-2 rounded-full bg-highlight" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button asChild variant={tier.featured ? "default" : "outline"} className="w-full">
                    <Link href="/contact">{tier.action || "Enquire"}</Link>
                  </Button>
                </Reveal>
              ))}
            </div>
            {p.accessNote && <p className="mt-6 text-[0.875rem] text-faint-ink">{p.accessNote}</p>}
          </div>
        </section>
      )}

      {/* FAQ */}
      {p.faqs.length > 0 && (
        <section className="bg-paper py-16 md:py-20" aria-labelledby="faq">
          <div className="container-site">
            <Reveal fade>
              <span className="text-xs font-semibold tracking-[0.14em] text-brand uppercase">Questions</span>
              <h2 id="faq" className="mt-3 font-headline text-[2rem] text-brand-deep uppercase">
                Before you ask
              </h2>
            </Reveal>
            <dl className="mt-8 grid md:grid-cols-2 md:gap-x-16">
              {p.faqs.map((faq, i) => (
                <Reveal key={faq.question} index={i} className="border-b border-rule py-5">
                  <dt className="text-base font-semibold text-brand-deep">{faq.question}</dt>
                  <dd className="mt-2 text-[0.9375rem] text-muted-ink">{faq.answer}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Closing */}
      <section className="bg-stripes bg-brand text-white">
        <div className="container-site flex flex-col gap-7 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-headline text-[1.75rem] uppercase">Interested in {p.name}?</h2>
            <p className="mt-2 max-w-xl text-[0.9375rem] text-white/80">
              Tell us what you are working on and we will show you how it fits.
            </p>
          </div>
          <div className="flex flex-none flex-wrap gap-3">
            <Button asChild variant="highlight">
              <Link href={p.ctaHref || "/contact"}>{p.ctaLabel || "Request access"}</Link>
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

/**
 * `params` is read inside Suspense so a product added after the build renders
 * on its first visit and is then cached.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<main id="main" className="min-h-[70vh] flex-1 bg-paper" aria-busy="true" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
