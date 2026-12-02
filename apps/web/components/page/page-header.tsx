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
      <div className="relative isolate overflow-hidden bg-brand-deep text-white">
        <LegacyImage path={backdrop} alt="" sizes="100vw" className="object-[center_30%]" fallback={null} />
        <div aria-hidden className="absolute inset-0 bg-brand-deep/80 md:bg-linear-to-r md:from-brand-deep/95 md:via-brand-deep/75 md:to-brand-deep/10" />
        <div className="container-site relative flex min-h-80 flex-col justify-center py-14 md:min-h-96 md:py-20">
          <Breadcrumbs crumbs={crumbs} onDark />
          <h1 className="mt-4 max-w-[64rem] font-serif text-[clamp(1.6rem,0.95rem+1.65vw,2.5rem)] leading-[1.16] font-normal [text-wrap:balance]">{title}</h1>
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
