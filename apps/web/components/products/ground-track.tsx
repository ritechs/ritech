import { cn } from "@/lib/utils";
import { WORLD_OUTLINE_PATH } from "./world-outline";
import {
  footprintDegrees,
  groundTrack,
  periodSeconds,
  subPoint,
  type Orbit,
  type SubPoint,
} from "@/lib/orbit";

/**
 * The orbit drawn for a product with `showGroundTrack` set: a 420 km,
 * 51.6° inclination low-Earth orbit. Real geometry, so the period, speed and
 * westward drift between revolutions are correct rather than sketched.
 */
export const DEMO_ORBIT: Orbit = {
  altitudeKm: 420,
  inclinationDeg: 51.64,
  raanDeg: -35,
  argLatDeg: 20,
};

/** The ground station used for the illustrative pass schedule. */
export const DEMO_STATION = { name: "Dhaka", latDeg: 23.8103, lonDeg: 90.4125 };

/** The map's own coordinate space: lon -180..180 -> 0..720, lat 90..-90 -> 0..360. */
const MAP_W = 720;
const MAP_H = 360;

const projectX = (lonDeg: number) => ((lonDeg + 180) / 360) * MAP_W;
const projectY = (latDeg: number) => ((90 - latDeg) / 180) * MAP_H;

const polyline = (points: SubPoint[]) =>
  points.map((p) => `${projectX(p.lonDeg).toFixed(1)},${projectY(p.latDeg).toFixed(1)}`).join(" ");

const LONGITUDES = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
const LATITUDES = [60, 30, -30, -60];

/**
 * A satellite ground track over a world outline, drawn from real orbital
 * geometry (see lib/orbit.ts). Server-rendered SVG — no client JavaScript.
 *
 * `viewBox` crops the 720x360 map; pass a window to zoom in on the satellite.
 */
export function GroundTrack({
  orbit,
  /** Seconds after epoch at which to place the satellite marker. */
  atSeconds,
  /** How much of the track to draw, in whole revolutions. */
  revolutions = 2,
  viewBox = `0 0 ${MAP_W} ${MAP_H}`,
  crop = false,
  className,
  label,
}: {
  orbit: Orbit;
  atSeconds?: number;
  revolutions?: number;
  viewBox?: string;
  /** Fill the container, cropping to `viewBox`, instead of scaling to fit. */
  crop?: boolean;
  className?: string;
  label?: React.ReactNode;
}) {
  const period = periodSeconds(orbit);
  const now = atSeconds ?? period * 0.3;

  const full = groundTrack(orbit, 0, period * revolutions, 700 * revolutions);
  // The most recent 25 minutes, drawn brighter so the direction of travel reads.
  const recent = groundTrack(orbit, now - 25 * 60, now, 260);
  const marker = subPoint(orbit, now);
  const footprint = (footprintDegrees(orbit) / 180) * MAP_H;

  return (
    <div className={cn("relative overflow-hidden rounded-md bg-[#0b1016] ring-1 ring-white/10", className)}>
      <svg
        viewBox={viewBox}
        preserveAspectRatio={crop ? "xMidYMid slice" : "xMidYMid meet"}
        className={crop ? "absolute inset-0 size-full" : "block h-auto w-full"}
        role="img"
        aria-label="Satellite ground track over a world map"
      >
        <g stroke="rgb(255 255 255 / 0.07)" strokeWidth="0.5" fill="none">
          {LONGITUDES.map((lon) => (
            <line key={`x${lon}`} x1={projectX(lon)} y1={0} x2={projectX(lon)} y2={MAP_H} />
          ))}
          {LATITUDES.map((lat) => (
            <line key={`y${lat}`} x1={0} y1={projectY(lat)} x2={MAP_W} y2={projectY(lat)} />
          ))}
        </g>
        <line x1={0} y1={projectY(0)} x2={MAP_W} y2={projectY(0)} stroke="rgb(255 255 255 / 0.16)" strokeWidth="0.7" />

        <path d={WORLD_OUTLINE_PATH} fill="#263340" stroke="#3a4a5b" strokeWidth="0.5" />

        <g fill="none" stroke="var(--highlight)" strokeWidth="1.1" opacity="0.35">
          {full.map((segment, i) => (
            <polyline key={i} points={polyline(segment)} />
          ))}
        </g>

        <circle
          cx={projectX(marker.lonDeg)}
          cy={projectY(marker.latDeg)}
          r={footprint}
          fill="rgb(255 138 61 / 0.13)"
          stroke="rgb(255 138 61 / 0.45)"
          strokeWidth="0.8"
        />

        <g fill="none" stroke="var(--highlight)" strokeWidth="1.9">
          {recent.map((segment, i) => (
            <polyline key={i} points={polyline(segment)} />
          ))}
        </g>

        <circle
          cx={projectX(marker.lonDeg)}
          cy={projectY(marker.latDeg)}
          r="7"
          fill="none"
          stroke="var(--highlight)"
          strokeWidth="1.2"
          opacity="0.6"
        />
        <circle cx={projectX(marker.lonDeg)} cy={projectY(marker.latDeg)} r="3.2" fill="var(--highlight)" />
      </svg>

      {label && (
        <div className="absolute inset-x-0 top-0 bg-linear-to-b from-[#080c11]/90 to-transparent px-3.5 py-2.5 text-[0.625rem] tracking-[0.1em] text-white/55 uppercase">
          {label}
        </div>
      )}
    </div>
  );
}
