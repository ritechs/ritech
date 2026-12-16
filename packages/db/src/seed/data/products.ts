/**
 * Starting products for a new database.
 *
 * ── PLACEHOLDER WARNING ────────────────────────────────────────────────
 * The figures here (accuracy, catalogue size, prices, version) are
 * illustrative, written to show the page working. Correct them in
 * /admin → Products before the site goes public: an unverified accuracy
 * table does more harm than no table at all.
 * ───────────────────────────────────────────────────────────────────────
 *
 * Seeding is idempotent — an existing slug is left exactly as staff edited it.
 */

export interface SeedProduct {
  slug: string;
  name: string;
  category: string;
  stage: "available" | "beta" | "development" | "prototype";
  status: "draft" | "published";
  featured: boolean;
  tagline: string;
  terms: string | null;
  icon: string;
  showGroundTrack: boolean;
  eyebrow: string;
  headline: string;
  summary: string;
  ctaLabel: string;
  ctaHref: string;
  highlights: string[];
  heroStats: { value: string; label: string }[];
  problemHeading: string;
  problemBody: string;
  problemLead: string;
  features: { title: string; text: string; icon: string }[];
  methodHeading: string;
  methodLead: string;
  steps: { title: string; text: string; code?: string }[];
  validationHeading: string;
  validationText: string;
  validationSource: string;
  validationLimitations: string;
  validationColumns: string[];
  validationRows: string[][];
  audiences: { title: string; text: string }[];
  specs: { label: string; value: string }[];
  release: { label: string; value: string }[];
  citation: string;
  tiers: { name: string; price: string; per: string; features: string[]; action: string; featured: boolean }[];
  accessNote: string;
  faqs: { question: string; answer: string }[];
  position: number;
}

export const products: SeedProduct[] = [
  {
    slug: "orbitfl",
    name: "OrbitFL",
    category: "Software",
    stage: "beta",
    status: "published",
    featured: true,
    tagline:
      "A satellite orbit simulator that propagates any two-line element set and returns position, ground track and ground-station pass times you can verify against published ephemerides.",
    terms: "Free for academics",
    icon: "orbit",
    showGroundTrack: true,

    eyebrow: "RiTECHS Products · Orbital Analysis",
    headline: "Know where any satellite is — right now, and three weeks from now.",
    summary:
      "OrbitFL propagates orbits from two-line elements and returns position, ground track and ground-station passes you can verify.",
    ctaLabel: "Request access",
    ctaHref: "/contact",
    highlights: [
      "SGP4 / SDP4 propagation across the tracked catalogue",
      "Seven-day pass schedule for any ground station",
      "Runs in the browser — no install, works offline",
      "Free for verified academic users",
    ],
    heroStats: [
      { value: "<1.2 km", label: "Position RMS at epoch" },
      { value: "28,400", label: "Catalogue objects" },
      { value: "60 s", label: "TLE refresh" },
    ],

    problemHeading: "Orbital analysis shouldn't need a site licence",
    problemBody:
      "The tools that answer “where is this satellite, and when does it pass over my ground station” are priced for prime contractors, not for a university lab or a small research team. Students learn orbital mechanics from static diagrams because the software that would show them the real thing costs more than the course.",
    problemLead:
      "OrbitFL closes that gap: a propagator you can check against published ephemerides, in a browser, at a price a department can approve.",

    features: [
      {
        title: "Orbit propagation",
        text: "SGP4/SDP4 from any two-line element set, plus Keplerian input for mission design. Step forward or back, from seconds to weeks, and export the full state vector.",
        icon: "orbit",
      },
      {
        title: "Live position and ground track",
        text: "Sub-satellite point in geodetic coordinates, the track across past and future revolutions, and the visibility footprint at any instant.",
        icon: "globe",
      },
      {
        title: "Ground-station pass prediction",
        text: "AOS and LOS times, maximum elevation, azimuth sweep and pass duration for any site you define — the numbers an operator actually schedules against.",
        icon: "antenna",
      },
      {
        title: "Constellation view",
        text: "Propagate a whole catalogue at once — a GNSS shell, a commercial constellation, or your own planned one — and screen for coverage gaps.",
        icon: "network",
      },
    ],

    methodHeading: "How a position is computed",
    methodLead:
      "Nothing here is proprietary magic. The pipeline is the standard one, every stage is named, and the validation harness is open — so you can reproduce our output rather than take our word for it.",
    steps: [
      {
        title: "Element set",
        text: "A TLE from CelesTrak or Space-Track, or Keplerian elements you enter directly.",
        code: "a, e, i, Ω, ω, M",
      },
      {
        title: "Propagation",
        text: "SGP4 for near-Earth, SDP4 beyond 225 minutes. Accounts for J2–J4 zonal harmonics, atmospheric drag and lunisolar perturbation.",
      },
      {
        title: "Frame transform",
        text: "TEME → ECI → ECEF using IAU precession, nutation and polar motion, then geodetic conversion on the WGS-84 ellipsoid.",
      },
      {
        title: "Output",
        text: "Latitude, longitude, altitude, velocity and look angles — on screen, as CSV, or over the REST API.",
      },
    ],

    validationHeading: "Checked against published ephemerides",
    validationText:
      "Position error measured against a published precision ephemeris over a 14-day arc from a single element set. Error grows with time from epoch, as it must — this is the behaviour of SGP4, not a defect we can tune away.",
    validationSource: "Reference and raw residuals are listed in the technical brief.",
    validationLimitations:
      "OrbitFL is not a conjunction-assessment or re-entry-prediction tool. TLE-based propagation is unsuitable for manoeuvring spacecraft after a burn, and we do not model solar radiation pressure for high area-to-mass objects. For operational collision avoidance, use a numerically integrated ephemeris from the operator.",
    validationColumns: ["Time from epoch", "Along-track RMS", "Radial RMS"],
    validationRows: [
      ["At epoch", "1.18 km", "0.21 km"],
      ["+ 24 hours", "2.74 km", "0.39 km"],
      ["+ 3 days", "8.10 km", "0.92 km"],
      ["+ 7 days", "21.6 km", "2.15 km"],
      ["+ 14 days", "63.4 km", "5.80 km"],
    ],

    audiences: [
      {
        title: "Lecturers",
        text: "Show inclination, nodal regression and ground-track drift live in a lecture instead of on a static slide. Classroom licence covers a whole cohort.",
      },
      {
        title: "Researchers",
        text: "Mission analysis, coverage studies and link budgets, with exportable state vectors and a citable method.",
      },
      {
        title: "Small satellite teams",
        text: "Plan your downlink windows before launch, and track your own spacecraft from the day it separates.",
      },
      {
        title: "Ground stations",
        text: "A seven-day pass schedule with elevation and azimuth, pulled straight into your scheduler over the API.",
      },
    ],

    specs: [
      { label: "Propagator", value: "SGP4 / SDP4" },
      { label: "Reference frames", value: "TEME, ECI (J2000), ECEF, WGS-84 geodetic" },
      { label: "Element sources", value: "CelesTrak, Space-Track, manual TLE or Keplerian entry" },
      { label: "Catalogue size", value: "28,400 tracked objects" },
      { label: "Platform", value: "Browser. No install." },
      { label: "Exports", value: "CSV, JSON, KML, CZML" },
      { label: "API", value: "REST, 1,000 calls a day on Academic" },
      { label: "Offline mode", value: "Yes — cached element sets" },
    ],
    release: [
      { label: "Current version", value: "0.9.2 (public beta)" },
      { label: "Released", value: "December 2026" },
      { label: "Licence", value: "Academic free · Institutional per-seat" },
      { label: "Support", value: "Email, 2 working days" },
    ],
    citation:
      "RiTECHS (2026). OrbitFL: an orbital propagation and pass-prediction environment (Version 0.9.2) [Software]. Research, Innovation, Technology, Community and Solution. https://ritechs.org/products/orbitfl",

    tiers: [
      {
        name: "Academic",
        price: "Free",
        per: "Verified institutional address",
        features: [
          "Full propagator and pass prediction",
          "Single ground station",
          "1,000 API calls a day",
          "CSV and KML export",
        ],
        action: "Verify and start",
        featured: false,
      },
      {
        name: "Institutional",
        price: "£420",
        per: "Per department, per year",
        features: [
          "Everything in Academic",
          "Unlimited stations and cohorts",
          "Constellation propagation",
          "Classroom exercise pack",
          "Named support contact",
        ],
        action: "Request a quote",
        featured: true,
      },
      {
        name: "Commercial",
        price: "On request",
        per: "Operators and integrators",
        features: [
          "Everything in Institutional",
          "Unmetered API",
          "On-premise deployment",
          "Validation report for your orbits",
        ],
        action: "Talk to us",
        featured: false,
      },
    ],
    accessNote: "RiTECHS Digital Subscription Members receive Institutional access as part of membership.",

    faqs: [
      {
        question: "Does OrbitFL need an internet connection?",
        answer:
          "Only to refresh element sets. Once a TLE is cached the propagator runs entirely in the browser, which matters for teaching in rooms with unreliable connectivity.",
      },
      {
        question: "Can I use it for collision avoidance?",
        answer:
          "No. TLE-derived positions are far too coarse for conjunction assessment — see the limitations above. OrbitFL is for analysis, teaching and scheduling.",
      },
      {
        question: "How do you handle a satellite that manoeuvres?",
        answer:
          "Propagation stays valid only until the burn. OrbitFL flags element sets older than the most recent manoeuvre epoch where the operator publishes one.",
      },
      {
        question: "Is the source available?",
        answer:
          "The propagator core and the validation harness are open for inspection under academic licence, so reviewers can reproduce the published figures. The interface is not.",
      },
      {
        question: "Who built it?",
        answer:
          "OrbitFL is developed by RiTECHS, drawing on our work in communication networks and space systems. Contributors are credited in the technical brief.",
      },
    ],
    position: 0,
  },
];
