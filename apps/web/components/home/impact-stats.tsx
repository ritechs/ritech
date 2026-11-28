import { CountUp } from "@/components/home/count-up";
import { Reveal } from "@/components/home/reveal";
import { SectionHeading } from "@/components/home/section-heading";
import { getStats } from "@/lib/server/content";
import type { ImpactStat } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Live figures counted from the database, on a warm band whose angled top
 * meets the dark band above it. Numbers count up as they scroll into view.
 * Hidden until there is data to show.
 */
/**
 * Mentors in our network who appear in the Stanford/Elsevier list of the world's
 * most-cited researchers. It is not something the database knows, so it is set
 * here by hand; leave it at 0 and the figure is left out of the section
 * altogether rather than shown as a zero.
 */
const TOP_2_PERCENT_SCIENTISTS = 0;

export async function ImpactStats() {
  const s = await getStats();
  const items: ImpactStat[] = [
    { value: s.conferences, label: "International conferences", description: "Hosted or co-organised since 2021" },
    { value: s.mentors, label: "Research mentors", description: "Academics and industry researchers" },
    { value: TOP_2_PERCENT_SCIENTISTS, label: "Top 2% scientists", description: "In the Stanford/Elsevier most-cited list" },
    { value: s.members, label: "Community members", description: "Approved mentors and mentees" },
    { value: s.countries, label: "Countries", description: "Where our members are based" },
  ].filter((i) => i.value > 0);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="impact-heading" className="relative z-10 -mt-[3.5vw] bg-sand clip-angle-follow">
      <div className="container-site pt-[calc(4rem+3.5vw)] pb-[calc(4rem+3.5vw)] md:pt-[calc(5rem+3.5vw)] md:pb-[calc(5rem+3.5vw)]">
        <SectionHeading id="impact-heading" title="RiTECHS in Numbers" align="center" />
        <dl className={cn("mt-12 grid grid-cols-2 gap-y-12", items.length >= 5 ? "lg:grid-cols-5" : "lg:grid-cols-4")}>
          {items.map((it, i) => {
            const last = i === items.length - 1;
            // Two columns on small screens, one row on large ones: a divider
            // belongs to the right of every figure except the one ending a row.
            // Each breakpoint is given exactly one display class, so which wins
            // never depends on the order the utilities happen to be sorted in.
            const divider = cn(
              "after:absolute after:top-[8%] after:right-0 after:h-[84%] after:w-0.5 after:-skew-x-[18deg] after:bg-[repeating-linear-gradient(180deg,var(--brand-tint)_0_8px,transparent_8px_14px)]",
              !last && i % 2 === 0 ? "after:block" : "after:hidden",
              last ? "lg:after:hidden" : "lg:after:block",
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
