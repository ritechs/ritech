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
