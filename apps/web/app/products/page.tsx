import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/home/reveal";
import { GroundTrack, DEMO_ORBIT } from "@/components/products/ground-track";
import { ProductIcon, StatusBadge, TINTS } from "@/components/products/product-bits";
import { getProducts, type ProductCard } from "@/lib/server/content";

const INTRO =
  "Tools and materials built at RiTECHS and released for the wider research community — software we use in our own work, packaged so a lab, a classroom or a research team can use it too.";

export const metadata: Metadata = {
  title: "Our Products",
  description: INTRO.slice(0, 155),
  alternates: { canonical: "/products" },
  openGraph: { url: "/products" },
};

/** The large entry at the top: whichever product staff marked as the flagship. */
function Flagship({ product }: { product: ProductCard }) {
  return (
    <Reveal fade className="grid overflow-hidden rounded-md border border-rule lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="p-8 md:p-11">
        <span className="text-xs font-semibold tracking-[0.14em] text-highlight uppercase">
          Flagship · {product.category}
        </span>
        <h2 className="mt-4 font-headline text-[2rem] text-brand-deep uppercase">{product.name}</h2>
        <div className="mt-3">
          <StatusBadge stage={product.stage} />
        </div>
        <p className="mt-5 max-w-lg text-[0.9375rem] text-muted-ink">{product.tagline}</p>
        {product.highlights.length > 0 && (
          <ul className="mt-6 grid gap-2">
            {product.highlights.map((point) => (
              <li key={point} className="relative pl-5 text-[0.875rem] text-ink-soft">
                <span aria-hidden className="absolute top-2 left-0 size-1.5 rounded-full bg-highlight" />
                {point}
              </li>
            ))}
          </ul>
        )}
        <Button asChild className="mt-8">
          <Link href={`/products/${product.slug}`}>
            View {product.name} <ArrowRight aria-hidden className="size-4" />
          </Link>
        </Button>
      </div>
      {product.showGroundTrack ? (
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
      ) : product.heroUrl ? (
        <div className="relative min-h-[22rem] bg-brand-wash">
          <Image src={product.heroUrl} alt="" fill sizes="(min-width: 1024px) 36rem, 100vw" className="object-cover" />
        </div>
      ) : (
        <div className={`grid min-h-[22rem] place-items-center ${TINTS[0]}`}>
          <ProductIcon name={product.icon} className="size-20 text-white/85" strokeWidth={0.9} />
        </div>
      )}
    </Reveal>
  );
}

function Card({ product, index }: { product: ProductCard; index: number }) {
  return (
    <Reveal as="article" index={index} className="flex flex-col overflow-hidden rounded-md border border-rule bg-surface">
      <div className={`relative grid h-32 place-items-center ${TINTS[index % TINTS.length]}`}>
        <span className="absolute top-4 left-4 text-[0.625rem] font-semibold tracking-[0.11em] text-white/60 uppercase">
          {product.category}
        </span>
        {product.heroUrl ? (
          <Image src={product.heroUrl} alt="" fill sizes="(min-width: 1024px) 22rem, 100vw" className="object-cover" />
        ) : (
          <ProductIcon name={product.icon} className="size-12 text-white/90" strokeWidth={1.1} />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-headline text-[1.1875rem] text-brand-deep">{product.name}</h3>
        <div className="mt-2">
          <StatusBadge stage={product.stage} />
        </div>
        <p className="mt-3 flex-1 text-[0.875rem] text-muted-ink">{product.tagline}</p>
        <div className="mt-6 flex items-center justify-between border-t border-rule pt-4">
          <span className="text-[0.8125rem] text-faint-ink">{product.terms ?? ""}</span>
          <Link
            href={`/products/${product.slug}`}
            className="tap-target rounded-sm text-[0.8125rem] font-semibold text-brand hover:underline"
          >
            View product <ArrowRight aria-hidden className="ml-1 inline size-3.5" />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

async function ProductsContent() {
  const all = await getProducts();
  const flagship = all.find((p) => p.featured);
  const rest = all.filter((p) => p.id !== flagship?.id);

  return (
    <>
      {flagship && (
        <div className="container-site py-14 md:py-16">
          <Flagship product={flagship} />
        </div>
      )}

      <section className={`container-site pb-20 ${flagship ? "" : "pt-14"}`} aria-labelledby="catalogue">
        {all.length === 0 ? (
          <Reveal fade className="rounded-md border border-dashed border-rule-strong bg-paper p-10 text-center">
            <h2 id="catalogue" className="font-headline text-xl text-brand-deep uppercase">
              Nothing listed yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[0.9375rem] text-muted-ink">
              Our products are being prepared. In the meantime, our services are on the Solutions page.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/solutions">See Solutions</Link>
            </Button>
          </Reveal>
        ) : (
          <>
            {rest.length > 0 && (
              <Reveal fade>
                <h2 id="catalogue" className="font-headline text-2xl text-brand-deep uppercase">
                  The full catalogue
                </h2>
                <p className="mt-2 text-[0.9375rem] text-muted-ink">
                  {all.length} {all.length === 1 ? "product" : "products"}, at different stages of readiness. We label
                  each one honestly.
                </p>
              </Reveal>
            )}
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((product, i) => (
                <Card key={product.id} product={product} index={i} />
              ))}
              <Reveal
                as="article"
                index={rest.length}
                className="flex flex-col justify-center rounded-md border border-dashed border-rule-strong bg-paper p-8"
              >
                <h3 className="font-headline text-[1.0625rem] text-brand-deep">Building something with us?</h3>
                <p className="mt-2 text-[0.875rem] text-muted-ink">
                  We co-develop tools with partner institutions and license RiTECHS technology for transfer.
                </p>
                <Button asChild variant="outline" className="mt-6 self-start">
                  <Link href="/contact">Partnership enquiry</Link>
                </Button>
              </Reveal>
            </div>
          </>
        )}
      </section>
    </>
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
            <p className="mt-4 max-w-3xl text-[1.0625rem] leading-relaxed text-white/80">{INTRO}</p>
          </div>
        </div>
      </header>

      <Suspense fallback={<div className="min-h-[50vh]" aria-busy="true" />}>
        <ProductsContent />
      </Suspense>

      <section className="bg-stripes bg-brand-deep text-white">
        <div className="container-site flex flex-col gap-7 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-headline text-[1.625rem] uppercase">Not sure which product fits?</h2>
            <p className="mt-2 max-w-xl text-[0.9375rem] text-white/75">
              Tell us what you teach or research and we will point you to the right one — or tell you honestly that we
              do not have it yet.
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
