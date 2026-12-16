/**
 * Ground-track geometry for a circular orbit.
 *
 * This is deliberately the simple closed-form model, not SGP4: it is used only
 * to draw the illustrative track on the OrbitFL pages, where what matters is
 * that the inclination, period and westward drift between revolutions are
 * physically right rather than sketched by hand. The product itself propagates
 * with SGP4/SDP4; nothing here is used for a figure we quote to a visitor.
 */

/** WGS-84 equatorial radius, km. */
export const EARTH_RADIUS_KM = 6378.137;
/** Earth's gravitational parameter, km^3/s^2. */
const MU = 398600.4418;
/** Earth's rotation rate, rad/s. */
const EARTH_ROTATION = 7.2921159e-5;

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

export type Orbit = {
  /** Altitude above the equatorial radius, km. */
  altitudeKm: number;
  inclinationDeg: number;
  /** Right ascension of the ascending node, degrees. */
  raanDeg: number;
  /** Argument of latitude at t = 0, degrees. */
  argLatDeg: number;
};

export type SubPoint = { latDeg: number; lonDeg: number };

const radius = (o: Orbit) => EARTH_RADIUS_KM + o.altitudeKm;

/** Orbital period, seconds. */
export function periodSeconds(o: Orbit): number {
  return 2 * Math.PI * Math.sqrt(radius(o) ** 3 / MU);
}

/** Orbital speed, km/s. */
export function speedKmPerSecond(o: Orbit): number {
  return Math.sqrt(MU / radius(o));
}

/**
 * Half-angle subtended at Earth's centre by the visibility footprint, in
 * degrees of arc — the ground range to the horizon.
 */
export function footprintDegrees(o: Orbit): number {
  return toDeg(Math.acos(EARTH_RADIUS_KM / radius(o)));
}

/** Sub-satellite point, t seconds after the epoch. */
export function subPoint(o: Orbit, t: number): SubPoint {
  const inc = toRad(o.inclinationDeg);
  const u = toRad(o.argLatDeg) + (2 * Math.PI * t) / periodSeconds(o);
  const latDeg = toDeg(Math.asin(Math.sin(inc) * Math.sin(u)));
  const lon =
    toRad(o.raanDeg) + Math.atan2(Math.cos(inc) * Math.sin(u), Math.cos(u)) - EARTH_ROTATION * t;
  // wrap to -180..180
  const lonDeg = ((toDeg(lon) + 180) % 360 + 360) % 360 - 180;
  return { latDeg, lonDeg };
}

/**
 * The track between two times, split into segments wherever it crosses the
 * antimeridian so each segment can be drawn as one polyline.
 */
export function groundTrack(o: Orbit, fromSeconds: number, toSeconds: number, steps: number): SubPoint[][] {
  const segments: SubPoint[][] = [];
  let current: SubPoint[] = [];
  let previousLon: number | null = null;

  for (let i = 0; i <= steps; i++) {
    const t = fromSeconds + ((toSeconds - fromSeconds) * i) / steps;
    const point = subPoint(o, t);
    if (previousLon !== null && Math.abs(point.lonDeg - previousLon) > 180) {
      segments.push(current);
      current = [];
    }
    current.push(point);
    previousLon = point.lonDeg;
  }
  segments.push(current);
  return segments.filter((s) => s.length > 1);
}

/* ── Ground-station visibility ───────────────────────────────────────────
 * Where the satellite appears in a station's sky, and when it is above the
 * horizon. Spherical Earth, to stay consistent with the circular orbit above:
 * good enough to draw a pass, and never quoted as a product figure.
 */

export type Station = { name: string; latDeg: number; lonDeg: number };

export type LookAngle = {
  /** Degrees above the horizon; negative means below it. */
  elevationDeg: number;
  /** Degrees clockwise from north. */
  azimuthDeg: number;
};

/** Earth-centred, Earth-fixed position of a point at (lat, lon, height). */
function ecef(latDeg: number, lonDeg: number, heightKm: number): [number, number, number] {
  const lat = toRad(latDeg);
  const lon = toRad(lonDeg);
  const r = EARTH_RADIUS_KM + heightKm;
  return [r * Math.cos(lat) * Math.cos(lon), r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat)];
}

/** Where the satellite sits in the station's sky at time t. */
export function lookAngle(o: Orbit, station: Station, t: number): LookAngle {
  const point = subPoint(o, t);
  const sat = ecef(point.latDeg, point.lonDeg, o.altitudeKm);
  const sta = ecef(station.latDeg, station.lonDeg, 0);
  const d: [number, number, number] = [sat[0] - sta[0], sat[1] - sta[1], sat[2] - sta[2]];

  const lat = toRad(station.latDeg);
  const lon = toRad(station.lonDeg);
  const up: [number, number, number] = [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
  const east: [number, number, number] = [-Math.sin(lon), Math.cos(lon), 0];
  const north: [number, number, number] = [
    -Math.sin(lat) * Math.cos(lon),
    -Math.sin(lat) * Math.sin(lon),
    Math.cos(lat),
  ];
  const dot = (a: [number, number, number], b: [number, number, number]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  const e = dot(d, east);
  const n = dot(d, north);
  const u = dot(d, up);
  return {
    elevationDeg: toDeg(Math.atan2(u, Math.hypot(e, n))),
    azimuthDeg: (toDeg(Math.atan2(e, n)) + 360) % 360,
  };
}

export type Pass = {
  /** Seconds after epoch. */
  startSeconds: number;
  endSeconds: number;
  durationSeconds: number;
  maxElevationDeg: number;
};

/**
 * Every pass above `minElevationDeg` in the next `hours`, found by sampling
 * the look angle every 30 seconds and keeping each run above the horizon.
 */
export function nextPasses(
  o: Orbit,
  station: Station,
  hours = 24 * 7,
  minElevationDeg = 5,
  stepSeconds = 30,
): Pass[] {
  const passes: Pass[] = [];
  let start: number | null = null;
  let peak = -90;
  let previous = 0;

  for (let t = 0; t <= hours * 3600; t += stepSeconds) {
    const { elevationDeg } = lookAngle(o, station, t);
    if (elevationDeg >= minElevationDeg) {
      if (start === null) start = t;
      if (elevationDeg > peak) peak = elevationDeg;
    } else if (start !== null) {
      passes.push({
        startSeconds: start,
        endSeconds: previous,
        durationSeconds: previous - start,
        maxElevationDeg: peak,
      });
      start = null;
      peak = -90;
    }
    previous = t;
  }
  return passes;
}

/** The look angles through one pass, for a sky plot. */
export function passTrack(o: Orbit, station: Station, pass: Pass, samples = 40): LookAngle[] {
  const out: LookAngle[] = [];
  for (let i = 0; i <= samples; i++) {
    out.push(lookAngle(o, station, pass.startSeconds + ((pass.endSeconds - pass.startSeconds) * i) / samples));
  }
  return out;
}
