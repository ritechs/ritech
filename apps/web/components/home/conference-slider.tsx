"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const INTERVAL = 5000;

/**
 * The conference panels on the home page, one at a time.
 *
 * Scrolling is the mechanism, not a script: the slides sit in a scroll
 * container that snaps, so a touch swipe and a trackpad flick are the
 * browser's own and need no code, and the arrows and dots just scroll to a
 * slide. What the code adds is the five-second advance, and reading back which
 * slide the reader has landed on so the dots stay honest when they swipe.
 *
 * The advance stops whenever it would fight the reader — pointer over the
 * panel, keyboard focus inside it, the tab in the background, a swipe in
 * progress — and does not start at all for anyone who has asked their system
 * for less motion. A single conference renders as a plain panel: no controls,
 * no timer.
 */
export function ConferenceSlider({ children, label = "Featured conferences" }: { children: React.ReactNode[]; label?: string }) {
  const slides = children.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = ((i % slides) + slides) % slides;
    const left = next * track.clientWidth;
    track.scrollTo({ left, behavior: "smooth" });
    // Smooth scrolling is not always honoured — a background tab throttles the
    // animation away, and some browsers and extensions suppress it outright.
    // When it has not moved by now, go there without it: a slider that does
    // not slide is worse than one that arrives abruptly.
    window.setTimeout(() => {
      if (Math.abs(track.scrollLeft - left) < 4) return;
      const had = track.style.scrollBehavior;
      track.style.scrollBehavior = "auto";
      track.scrollLeft = left;
      track.style.scrollBehavior = had;
    }, 450);
  }, [slides]);

  // Which slide is actually in view — the reader may have swiped there.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const w = track.clientWidth || 1;
        setIndex(Math.round(track.scrollLeft / w));
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (slides < 2 || held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      // A background tab would otherwise queue up advances and jump on return.
      if (document.visibilityState === "visible") goTo(index + 1);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [index, held, slides, goTo]);

  if (slides === 0) return null;
  if (slides === 1) return <>{children[0]}</>;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="relative"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onPointerDown={() => setHeld(true)}
      onPointerUp={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") (e.preventDefault(), goTo(index - 1));
        if (e.key === "ArrowRight") (e.preventDefault(), goTo(index + 1));
      }}
    >
      {/* The arrows are positioned against the panel, not the whole component,
          so they sit level with its middle rather than drifting towards the
          dots below it. */}
      <div className="relative">
        <div
          ref={trackRef}
          // The scrollbar is hidden, not the scrolling: the gesture still works.
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-reduce:scroll-auto"
        >
          {children.map((slide, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides}`}
              aria-hidden={i !== index}
              className="w-full shrink-0 snap-start"
            >
              {slide}
            </div>
          ))}
        </div>

        {/* On the panel's own edges, where the next slide is: below the panel
            they read as page controls rather than as a way through the
            conferences. They sit clear of the panel on a wide screen and
            overlap its edges on a narrow one, where there is no margin. */}
        <Arrow dir="left" onClick={() => goTo(index - 1)} className="left-1 sm:-left-3 lg:-left-5" />
        <Arrow dir="right" onClick={() => goTo(index + 1)} className="right-1 sm:-right-3 lg:-right-5" />
      </div>

      <ol className="mt-5 flex items-center justify-center gap-2">
        {children.map((_, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to conference ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "tap-target block h-2 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
                i === index ? "w-7 bg-highlight" : "w-2 bg-brand/25 hover:bg-brand/45",
              )}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}

function Arrow({ dir, onClick, className }: { dir: "left" | "right"; onClick: () => void; className?: string }) {
  const Icon = dir === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "left" ? "Previous conference" : "Next conference"}
      className={cn(
        "absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-rule bg-surface text-brand shadow-[0_6px_18px_-8px_rgba(32,33,36,0.5)] transition-colors hover:border-brand hover:bg-brand hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:size-11",
        className,
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
