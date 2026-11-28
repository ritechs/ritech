"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useSession } from "@/lib/auth/session";
import { routes } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The hero's call to action, kept within reach after the hero has scrolled away.
 *
 * It is not in the header because it cannot be: the header row is capped at the
 * site container's 1280px and the navigation already fills it, so the wording
 * written out in full overflows at every window size. A pill in the corner has
 * room for the whole sentence, appears only once the hero is gone, and leaves
 * the header alone.
 *
 * It stays out of the way of people it does not apply to: anyone already signed
 * in, anyone who has scrolled to the footer, where the same invitation is
 * already on the page, and every page but the home page — elsewhere the reader
 * came for the page they are on, not to be followed down it.
 */
export function JoinCta() {
  const user = useSession();
  const home = usePathname() === "/";
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // The hero marks itself; pages without one show the pill after a screenful.
    const hero = document.querySelector("[data-hero-overlay]");
    const footer = document.querySelector("footer");

    let pastHero = !hero;
    let atFooter = false;
    const apply = () => setShown(pastHero && !atFooter);

    const observers: IntersectionObserver[] = [];
    if (hero) {
      const io = new IntersectionObserver(
        ([e]) => {
          pastHero = !e.isIntersecting;
          apply();
        },
        { rootMargin: "-120px 0px 0px 0px" },
      );
      io.observe(hero);
      observers.push(io);
    }
    if (footer) {
      const io = new IntersectionObserver(([e]) => {
        atFooter = e.isIntersecting;
        apply();
      });
      io.observe(footer);
      observers.push(io);
    }
    if (!hero) {
      const onScroll = () => {
        pastHero = window.scrollY > 320;
        apply();
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", onScroll);
        for (const o of observers) o.disconnect();
      };
    }
    apply();
    return () => {
      for (const o of observers) o.disconnect();
    };
  }, []);

  if (user || !home) return null;

  return (
    <Link
      href={routes.register}
      // aria-hidden while off screen, so it is not read out or tabbed into
      // before it appears; inert would be better supported than pointer-events
      // alone, but this keeps it to one element and no extra dependency.
      aria-hidden={!shown}
      tabIndex={shown ? undefined : -1}
      className={cn(
        "group fixed right-4 bottom-4 z-30 inline-flex min-h-12 items-center gap-2 rounded-full bg-highlight py-3 pr-4 pl-5 text-[0.9375rem] font-semibold text-on-highlight sm:right-6 sm:bottom-6",
        "shadow-[0_12px_32px_-10px_rgba(32,33,36,0.55)] ring-1 ring-black/[0.06]",
        "transition-[opacity,transform] duration-300 ease-out hover:brightness-[1.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
        "motion-reduce:transition-none motion-reduce:translate-y-0",
      )}
    >
      {/* The whole sentence where it fits; the short form on a phone, where a
          240px pill would sit across most of the screen. */}
      <span className="max-sm:hidden">Join Our Research Community</span>
      <span className="sm:hidden">Join Us</span>
      <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
