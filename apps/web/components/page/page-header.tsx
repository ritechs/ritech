import Link from "next/link";
import { ChevronRight, Expand } from "lucide-react";
import { LegacyImage } from "@/components/media/legacy-image";
import { legacyAsset } from "@/lib/assets";
import { cn } from "@/lib/utils";

/**
 * The trail above the title, in either colour scheme.
 */
function Breadcrumbs({ crumbs, onDark }: { crumbs: { label: string; href?: string }[]; onDark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={cn("flex flex-wrap items-center gap-1 text-sm", onDark ? "text-white/65" : "text-faint-ink")}>
        {crumbs.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {c.href ? (
              <Link href={c.href} className={cn("tap-target rounded-sm", onDark ? "hover:text-white" : "hover:text-brand")}>
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className={onDark ? "text-white" : "text-ink"}>
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Inner page heading with an optional full-size conference cover. */
export function PageHeader({
  title,
  description,
  crumbs,
  backdrop,
  children,
}: {
  title: string;
  description?: string;
  crumbs: { label: string; href?: string }[];
  backdrop?: string | null;
  children?: React.ReactNode;
}) {
  if (backdrop) {
    return (
      <div className="bg-brand-deep text-white">
        <div className="container-site grid items-center gap-8 py-10 md:py-14 lg:grid-cols-2 lg:gap-12">
          <div className="min-w-0">
            <Breadcrumbs crumbs={crumbs} onDark />
            <h1 className="mt-4 font-serif text-h2 font-normal [text-wrap:balance]">{title}</h1>
            {description && <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-white/80">{description}</p>}
            {children}
          </div>
          <a href={legacyAsset(backdrop)} target="_blank" rel="noopener noreferrer" className="group block min-w-0 rounded-lg focus-visible:ring-2 focus-visible:ring-highlight">
            <span className="relative block aspect-video overflow-hidden rounded-lg">
              <LegacyImage path={backdrop} alt={`Conference cover for ${title}`} fit="contain" sizes="(min-width: 1280px) 576px, (min-width: 1024px) 46vw, 100vw" fallback={<span />} />
            </span>
            <span className="flex min-h-11 items-center justify-end gap-2 text-sm text-white/85 group-hover:underline">
              <Expand className="size-4" aria-hidden /> View full-size image<span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-rule bg-paper">
      <div className="container-site py-10 md:py-14">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="mt-4 max-w-4xl font-serif text-h2 font-normal text-ink [text-wrap:balance]">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-muted-ink">{description}</p>}
        {children}
      </div>
    </div>
  );
}
