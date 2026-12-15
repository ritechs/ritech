import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Car, FileText, GraduationCap, Share2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/home/reveal";
import { GroundTrack } from "@/components/products/ground-track";
import {
  catalogue,
  DEMO_ORBIT,
  flagship,
  productsIntro,
  STATUS_CLASS,
  STATUS_LABEL,
  type CatalogueEntry,
} from "@/lib/content/products";

export const metadata: Metadata = {
  title: "Our Products",
  description: productsIntro.slice(0, 155),
  alternates: { canonical: "/products" },
  openGraph: { url: "/products" },
};

const ICONS = {
  "file-text": FileText,
  "graduation-cap": GraduationCap,
  car: Car,
  "shield-check": ShieldCheck,
  "share-2": Share2,
} as const;

function StatusBadge({ status }: { status: CatalogueEntry["status"] }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold tracking-[0.09em] uppercase ${STATUS_CLASS[status]}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {STATUS_LABEL[status]}
    </span>
  );
}

function ProductCard({ entry, index }: { entry: CatalogueEntry; index: number }) {
  const Icon = ICONS[entry.icon];
  return (
    <Reveal as="article" index={index} className="flex flex-col overflow-hidden rounded-md border border-rule bg-surface">
      <div className={`relative grid h-32 place-items-center ${entry.tint}`}>
        <span className="absolute top-4 left-4 text-[0.625rem] font-semibold tracking-[0.11em] text-white/60 uppercase">
          {entry.category}
        </span>
        <Icon aria-hidden className="size-12 text-white/90" strokeWidth={1.1} />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-headline text-[1.1875rem] text-brand-deep">{entry.name}</h3>
        <div className="mt-2">
          <StatusBadge status={entry.status} />
        </div>
        <p className="mt-3 flex-1 text-[0.875rem] text-muted-ink">{entry.summary}</p>
        <div className="mt-6 flex items-center justify-between border-t border-rule pt-4">
          <span className="text-[0.8125rem] text-faint-ink">{entry.terms}</span>
          <Link
            href={entry.href}
            className="tap-target rounded-sm text-[0.8125rem] font-semibold text-brand hover:underline"
          >
            {entry.action} <ArrowRight aria-hidden className="ml-1 inline size-3.5" />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

export default function ProductsPage() {
  return (
    <main id="main" className="flex-1">
      <header className="bg-weave bg-brand-deep text-white">
        <div className="container-site pt-7 pb-14 md:pt-9 md:pb-16">
          <nav aria-label="Breadcrumb" className="flex items-center gap-3 text-sm text-white/75">
            <Link href="/" className="hover:underline">
              Home
            </Link>
            <span aria-hidden className="text-white/40">
              /
            </span>
            <span aria-current="page">Products</span>
          </nav>
          <div className="mt-9 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500">
            <span aria-hidden className="hatch-mark text-highlight" />
            <h1 className="mt-5 font-headline text-[clamp(2rem,1.3rem+2.2vw,3rem)] leading-[1.05] uppercase">
              Our Products
            </h1>
            <p className="mt-4 max-w-3xl text-[1.0625rem] leading-relaxed text-white/80">{productsIntro}</p>
          </div>
        </div>
      </header>

      {/* Flagship */}
      <div className="container-site py-14 md:py-16">
        <Reveal fade className="grid overflow-hidden rounded-md border border-rule lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="p-8 md:p-11">
            <span className="text-xs font-semibold tracking-[0.14em] text-highlight uppercase">{flagship.kicker}</span>
            <h2 className="mt-4 font-headline text-[2rem] text-brand-deep uppercase">{flagship.name}</h2>
            <div className="mt-3">
              <StatusBadge status={flagship.status} />
            </div>
            <p className="mt-5 max-w-lg text-[0.9375rem] text-muted-ink">{flagship.summary}</p>
            <ul className="mt-6 grid gap-2">
              {flagship.points.map((point) => (
                <li key={point} className="relative pl-5 text-[0.875rem] text-ink-soft">
                  <span aria-hidden className="absolute top-2 left-0 size-1.5 rounded-full bg-highlight" />
                  {point}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8">
              <Link href={`/products/${flagship.slug}`}>
                View {flagship.name} <ArrowRight aria-hidden className="size-4" />
              </Link>
            </Button>
          </div>
          <GroundTrack
            orbit={DEMO_ORBIT}
            viewBox="255 0 465 360"
            crop
            className="min-h-[22rem] rounded-none ring-0"
            label={
              <>
                <b className="font-semibold text-white/85">Live</b> · low-Earth orbit · 51.6° inclination · 420 km
              </>
            }
          />
        </Reveal>
      </div>

      {/* Catalogue */}
      <section className="container-site pb-20" aria-labelledby="catalogue">
        <Reveal fade>
          <h2 id="catalogue" className="font-headline text-2xl text-brand-deep uppercase">
            The full catalogue
          </h2>
          <p className="mt-2 text-[0.9375rem] text-muted-ink">
            Five products, at different stages of readiness. We label each one honestly.
          </p>
        </Reveal>
        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {catalogue.map((entry, i) => (
            <ProductCard key={entry.slug} entry={entry} index={i} />
          ))}
          <Reveal as="article" index={catalogue.length} className="flex flex-col justify-center rounded-md border border-dashed border-rule-strong bg-paper p-8">
            <h3 className="font-headline text-[1.0625rem] text-brand-deep">Building something with us?</h3>
            <p className="mt-2 text-[0.875rem] text-muted-ink">
              We co-develop tools with partner institutions and license RiTECHS technology for transfer.
            </p>
            <Button asChild variant="outline" className="mt-6 self-start">
              <Link href="/contact">Partnership enquiry</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      <section className="bg-stripes bg-brand-deep text-white">
        <div className="container-site flex flex-col gap-7 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-headline text-[1.625rem] uppercase">Not sure which product fits?</h2>
            <p className="mt-2 max-w-xl text-[0.9375rem] text-white/75">
              Tell us what you teach or research and we will point you to the right one — or tell you honestly
              that we do not have it yet.
            </p>
          </div>
          <div className="flex flex-none flex-wrap gap-3">
            <Button asChild variant="highlight">
              <Link href="/contact">Ask a question</Link>
            </Button>
            <Button asChild variant="outline-inverse">
              <Link href="/solutions">See Solutions</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
