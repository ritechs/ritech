import { CountUp } from "@/components/home/count-up";
import { Reveal } from "@/components/home/reveal";
import { SectionHeading } from "@/components/home/section-heading";
import { getStats } from "@/lib/server/content";
import type { ImpactStat } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Two figures the database cannot count. Published work is spread across
 * journals and proceedings that were never recorded here, and the most-cited
 * list is published once a year by Stanford and Elsevier, so both are set by
 * hand. A figure left at 0 is dropped from the section rather than shown as a
 * zero, which is what makes it safe to keep them here.
 */
const TOP_2_PERCENT_RESEARCHERS = 20;
const PUBLICATIONS = 500;

/** Column count per row, as static classes so Tailwind keeps them. */
const COLUMNS: Record<number, { cls: string; perRow: number }> = {
  4: { cls: "lg:grid-cols-4", perRow: 4 },
  5: { cls: "lg:grid-cols-5", perRow: 5 },
  6: { cls: "lg:grid-cols-3", perRow: 3 },
};

/**
 * Live figures counted from the database, on a warm band whose angled top
 * meets the dark band above it. Numbers count up as they scroll into view.
 * Hidden until there is data to show.
 */
export async function ImpactStats() {
  const s = await getStats();
  const items: ImpactStat[] = [
    { value: PUBLICATIONS, suffix: "+", label: "Publications", description: "IEEE Transactions, Q1 and Q2 journals, ACM and A* conferences" },
    { value: TOP_2_PERCENT_RESEARCHERS, suffix: "+", accent: true, label: "Top 2% researchers", description: "Among the world's most-cited, in our network" },
    { value: s.conferences, label: "International conferences", description: "Hosted or co-organised since 2021" },
    { value: s.mentors, label: "Research mentors", description: "Academics and industry researchers" },
    { value: s.members, label: "Community members", description: "Approved mentors and mentees" },
    { value: s.countries, label: "Countries", description: "Where our members are based" },
  ].filter((i) => i.value > 0);
  if (items.length === 0) return null;

  const { cls, perRow } = COLUMNS[items.length] ?? COLUMNS[4]!;

  return (
    <section aria-labelledby="impact-heading" className="relative z-10 -mt-[3.5vw] bg-sand clip-angle-follow">
      <div className="container-site pt-[calc(4rem+3.5vw)] pb-[calc(4rem+3.5vw)] md:pt-[calc(5rem+3.5vw)] md:pb-[calc(5rem+3.5vw)]">
        <SectionHeading id="impact-heading" title="RiTECHS in Numbers" align="center" />
        <dl className={cn("mt-12 grid grid-cols-2 gap-y-12", cls)}>
          {items.map((it, i) => {
            const last = i === items.length - 1;
            // A divider belongs to the right of every figure except the one
            // ending its row, and the row is two wide on a phone and `perRow`
            // wide from lg. Each breakpoint gets exactly one display class, so
            // which one wins never depends on how the utilities are sorted.
            // A card has its own edges, so the dashed rules on either side of
            // the picked-out figure would only crowd it.
            const nextTo = it.accent || items[i + 1]?.accent;
            const divider = cn(
              "after:absolute after:top-[8%] after:right-0 after:h-[84%] after:w-0.5 after:-skew-x-[18deg] after:bg-[repeating-linear-gradient(180deg,var(--brand-tint)_0_8px,transparent_8px_14px)]",
              !last && !nextTo && i % 2 === 0 ? "after:block" : "after:hidden",
              !last && !nextTo && (i + 1) % perRow !== 0 ? "lg:after:block" : "lg:after:hidden",
            );
            return (
              <Reveal
                key={it.label}
                index={i}
                className={cn(
                  "relative flex flex-col items-center px-3 text-center",
                  divider,
                  // An odd count leaves the last figure alone on its row: let it
                  // take the full width so it sits centred rather than off to one side.
                  last && items.length % 2 === 1 && "max-lg:col-span-2",
                  // Picked out as a raised card with an orange rule, not orange
                  // numerals: the accent colour reaches only 2.2:1 on this band,
                  // which is below legible even at this size.
                  it.accent && "rounded-2xl border-t-4 border-highlight bg-surface px-5 pt-7 pb-8 shadow-[0_16px_36px_-24px_rgba(32,33,36,0.55)]",
                )}
              >
                <dt className="order-2 mt-3 text-base font-semibold text-ink">{it.label}</dt>
                <dd className="order-1 font-headline text-[clamp(3.5rem,2.4rem+4vw,5.75rem)] leading-none font-bold text-brand">
                  <CountUp value={it.value} suffix={it.suffix} />
                </dd>
                <dd className="order-3 mt-1 max-w-[15rem] text-sm text-muted-ink">{it.description}</dd>
              </Reveal>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
