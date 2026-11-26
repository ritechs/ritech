"use client";

import { useEffect, useState } from "react";

type Parts = { days: number; hours: number; minutes: number; seconds: number };

/** Time left until the target, or null once it has passed. */
function partsUntil(target: number): Parts | null {
  const ms = target - Date.now();
  if (ms <= 0) return null;
  const total = Math.floor(ms / 1000);
  return { days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24, minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
}

const UNITS: { key: keyof Parts; label: string }[] = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
];

function Tile({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center rounded-xl border border-white/15 bg-white/10 px-2 py-3 backdrop-blur-sm sm:px-3.5 sm:py-4">
      <span className="numerals-tabular font-headline text-[clamp(1.5rem,1rem+2vw,2.25rem)] leading-none font-bold text-white">{value}</span>
      <span className="mt-1.5 text-[0.625rem] font-semibold tracking-[0.12em] text-white/70 uppercase sm:text-[0.6875rem]">{label}</span>
    </div>
  );
}

/**
 * Days, hours, minutes and seconds until the conference opens.
 *
 * The clock only starts in the browser: the page itself is cached and served to
 * everyone, so a number rendered on the server would already be wrong when it
 * arrives. Until the first tick the tiles show dashes, which keeps their size
 * and stops the layout jumping. Screen readers get one quiet sentence instead
 * of four numbers changing every second.
 */
export function HeroCountdown({ startsAt, className = "" }: { startsAt: string; className?: string }) {
  const target = new Date(startsAt).getTime();
  const [parts, setParts] = useState<Parts | null | undefined>(undefined);

  useEffect(() => {
    if (!Number.isFinite(target)) return;
    const tick = () => setParts(partsUntil(target));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!Number.isFinite(target)) return null;

  const started = parts === null;
  return (
    <div className={className}>
      <p className="text-xs font-semibold tracking-[0.14em] text-white/70 uppercase">{started ? "Now under way" : "Conference begins in"}</p>
      <div aria-hidden className="mt-3 grid grid-cols-4 gap-2 sm:gap-2.5">
        {UNITS.map((u) => (
          <Tile key={u.key} value={parts ? String(parts[u.key]).padStart(2, "0") : "––"} label={u.label} />
        ))}
      </div>
      <p className="sr-only">
        {started ? "The conference has started." : parts ? `The conference begins in ${parts.days} days and ${parts.hours} hours.` : "Counting down to the conference."}
      </p>
    </div>
  );
}
