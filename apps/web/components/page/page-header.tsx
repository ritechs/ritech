import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LegacyImage } from "@/components/media/legacy-image";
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

/**
 * Header band for inner pages: breadcrumb, title and optional description.
 *
 * A page's title block. Given a `backdrop` it becomes a dark banner over that
 * photograph instead of the usual light band.
 *
 * The photograph is darkened hard and blurred a little, which is not a mood: a
 * header has to stay readable over whatever picture a conference happens to
 * have, and those range from wide room shots to posters full of text. Dimming
 * the picture is what makes the type safe on any of them.
 */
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
      <div className="relative isolate overflow-hidden bg-brand-deep text-white">
        <LegacyImage path={backdrop} alt="" sizes="100vw" className="-z-20 scale-105 opacity-45 blur-[2px]" fallback={<span />} />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,var(--brand-deep)_12%,color-mix(in_oklab,var(--brand-deep)_72%,transparent)_58%,color-mix(in_oklab,var(--brand-deep)_52%,transparent)_100%)]" />
        <div className="container-site py-12 md:py-16">
          <Breadcrumbs crumbs={crumbs} onDark />
          <h1 className="mt-4 max-w-4xl font-serif text-h2 font-normal [text-wrap:balance]">{title}</h1>
          {description && <p className="mt-3 max-w-2xl text-[1.0625rem] leading-relaxed text-white/80">{description}</p>}
          {children}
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
