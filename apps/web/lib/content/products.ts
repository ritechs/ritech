/**
 * Product catalogue content.
 *
 * ── PLACEHOLDER WARNING ────────────────────────────────────────────────
 * Every figure below (prices, accuracy, catalogue size, version numbers,
 * release dates) is placeholder copy written to show the page layout.
 * Replace each with a verified value before this goes to production —
 * publishing an unverified accuracy table would do more damage than
 * shipping no table at all. Only OrbitFL is a real product today; the
 * other four entries are proposals. Delete or correct them.
 * ───────────────────────────────────────────────────────────────────────
 *
 * This is static content in the same style as lib/content/organisation.ts.
 * When the catalogue outgrows hand-editing (roughly four real products),
 * move `catalogue` to a `products` table with an admin screen, as Team and
 * Conferences already work.
 */

export type ProductStatus = "available" | "beta" | "development" | "prototype";

export type ProductCategory = "Software" | "Toolkit" | "Course" | "Research prototype";

export type CatalogueEntry = {
  slug: string;
  name: string;
  category: ProductCategory;
  status: ProductStatus;
  /** One line a non-specialist understands. */
  summary: string;
  /** Price, or how access works. Shown as metadata on the card. */
  terms: string;
  /** Where the card's link goes, and what it says. */
  href: string;
  action: string;
  /** Lucide icon name, resolved by the page. */
  icon: "file-text" | "graduation-cap" | "car" | "shield-check" | "share-2";
  /** Card header tint, stepping through the slate palette. */
  tint: string;
};

export const STATUS_LABEL: Record<ProductStatus, string> = {
  available: "Available",
  beta: "Public beta",
  development: "In development",
  prototype: "Research prototype",
};

/** Status colours reuse the site's semantic tokens; never invent new ones. */
export const STATUS_CLASS: Record<ProductStatus, string> = {
  available: "bg-success-wash text-success",
  beta: "bg-warning-wash text-warning",
  development: "bg-brand-wash text-brand",
  prototype: "bg-brand-wash text-brand",
};

export const productsIntro =
  "Tools and materials built at RiTECHS and released for the wider research community — software we use in our own work, packaged so a lab, a classroom or a research team can use it too.";

export const flagship = {
  slug: "orbitfl",
  name: "OrbitFL",
  kicker: "Flagship · Software",
  status: "beta" as ProductStatus,
  summary:
    "A satellite orbit simulator that propagates any two-line element set and returns position, ground track and ground-station pass times you can verify against published ephemerides.",
  points: [
    "SGP4 / SDP4 propagation across the tracked catalogue",
    "Seven-day pass schedule for any ground station",
    "Runs in the browser — no install, works offline",
    "Free for verified academic users",
  ],
};

export const catalogue: CatalogueEntry[] = [
  {
    slug: "research-pack",
    name: "Research Pack",
    category: "Toolkit",
    status: "available",
    summary:
      "Methods templates, systematic-review workflow, data-analysis notebooks and writing structures, staged from BSc to PhD.",
    terms: "From £35",
    href: "/contact",
    action: "Enquire",
    icon: "file-text",
    tint: "bg-brand",
  },
  {
    slug: "cybersecurity-essentials",
    name: "Cybersecurity Essentials",
    category: "Course",
    status: "available",
    summary:
      "CPD-certified short course for researchers and research-support staff, built on our work in communication networks.",
    terms: "£180 · 12 CPD hours",
    href: "/eLearning",
    action: "View training",
    icon: "graduation-cap",
    tint: "bg-brand-mid",
  },
  {
    slug: "automotive-cyber",
    name: "Automotive Cyber",
    category: "Course",
    status: "beta",
    summary:
      "In-vehicle network security, CAN bus threat modelling and regulatory compliance, taught from our IEEE CSR workshop material.",
    terms: "£340 · 6 weeks",
    href: "/eLearning",
    action: "View training",
    icon: "car",
    tint: "bg-brand-light",
  },
  {
    slug: "cyber4me",
    name: "Cyber4Me",
    category: "Software",
    status: "development",
    summary:
      "Digital-literacy and cyber-awareness assessment for schools and community groups, with a facilitator's pack.",
    terms: "Free · community",
    href: "/cyber4me",
    action: "Register interest",
    icon: "shield-check",
    tint: "bg-brand-deep",
  },
  {
    slug: "ioe-mesh-testbed",
    name: "IoE Mesh Testbed",
    category: "Research prototype",
    status: "prototype",
    summary:
      "Low-cost Internet-of-Everything mesh for teaching network resilience in bandwidth-constrained settings. Seeking partners.",
    terms: "Partnership",
    href: "/contact",
    action: "Read the brief",
    icon: "share-2",
    tint: "bg-brand-strong",
  },
];

/* ── OrbitFL detail page ─────────────────────────────────────────────── */

export const orbitfl = {
  name: "OrbitFL",
  eyebrow: "RiTECHS Products · Orbital Analysis",
  status: "beta" as ProductStatus,
  headline: "Know where any satellite is — right now, and three weeks from now.",
  summary:
    "OrbitFL propagates orbits from two-line elements and returns position, ground track and ground-station passes you can verify.",

  /** PLACEHOLDER — replace with measured values. */
  heroStats: [
    { value: "<1.2 km", label: "Position RMS at epoch" },
    { value: "28,400", label: "Catalogue objects" },
    { value: "60 s", label: "TLE refresh" },
  ],

  problem: {
    heading: "Orbital analysis shouldn't need a site licence",
    body: [
      "The tools that answer “where is this satellite, and when does it pass over my ground station” are priced for prime contractors, not for a university lab or a small research team. Students learn orbital mechanics from static diagrams because the software that would show them the real thing costs more than the course.",
    ],
    lead: "OrbitFL closes that gap: a propagator you can check against published ephemerides, in a browser, at a price a department can approve.",
  },

  features: [
    {
      title: "Orbit propagation",
      text: "SGP4/SDP4 from any two-line element set, plus Keplerian input for mission design. Step forward or back, from seconds to weeks, and export the full state vector.",
      icon: "orbit" as const,
    },
    {
      title: "Live position and ground track",
      text: "Sub-satellite point in geodetic coordinates, the track across past and future revolutions, and the visibility footprint at any instant.",
      icon: "globe" as const,
    },
    {
      title: "Ground-station pass prediction",
      text: "AOS and LOS times, maximum elevation, azimuth sweep and pass duration for any site you define — the numbers an operator actually schedules against.",
      icon: "antenna" as const,
    },
    {
      title: "Constellation view",
      text: "Propagate a whole catalogue at once — a GNSS shell, a commercial constellation, or your own planned one — and screen for coverage gaps.",
      icon: "network" as const,
    },
  ],

  method: {
    heading: "How a position is computed",
    lead: "Nothing here is proprietary magic. The pipeline is the standard one, every stage is named, and the validation harness is open — so you can reproduce our output rather than take our word for it.",
    stages: [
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
  },

  /** PLACEHOLDER — do not publish until measured against a real reference. */
  validation: {
    heading: "Checked against published ephemerides",
    text: "Position error measured against a published precision ephemeris over a 14-day arc from a single element set. Error grows with time from epoch, as it must — this is the behaviour of SGP4, not a defect we can tune away.",
    rows: [
      { at: "At epoch", along: "1.18 km", radial: "0.21 km" },
      { at: "+ 24 hours", along: "2.74 km", radial: "0.39 km" },
      { at: "+ 3 days", along: "8.10 km", radial: "0.92 km" },
      { at: "+ 7 days", along: "21.6 km", radial: "2.15 km" },
      { at: "+ 14 days", along: "63.4 km", radial: "5.80 km" },
    ],
    source: "Reference and raw residuals are listed in the technical brief.",
    limitations:
      "OrbitFL is not a conjunction-assessment or re-entry-prediction tool. TLE-based propagation is unsuitable for manoeuvring spacecraft after a burn, and we do not model solar radiation pressure for high area-to-mass objects. For operational collision avoidance, use a numerically integrated ephemeris from the operator.",
  },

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

  /** PLACEHOLDER — confirm every row before publishing. */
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

  /** PLACEHOLDER — set to the real version and date at release. */
  release: [
    { label: "Current version", value: "0.9.2 (public beta)" },
    { label: "Released", value: "December 2026" },
    { label: "Licence", value: "Academic free · Institutional per-seat" },
    { label: "Support", value: "Email, 2 working days" },
  ],

  citation:
    "RiTECHS (2026). OrbitFL: an orbital propagation and pass-prediction environment (Version 0.9.2) [Software]. Research, Innovation, Technology, Community and Solution. https://ritechs.org/products/orbitfl",

  /** PLACEHOLDER — prices are illustrative. */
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

  faqs: [
    {
      q: "Does OrbitFL need an internet connection?",
      a: "Only to refresh element sets. Once a TLE is cached the propagator runs entirely in the browser, which matters for teaching in rooms with unreliable connectivity.",
    },
    {
      q: "Can I use it for collision avoidance?",
      a: "No. TLE-derived positions are far too coarse for conjunction assessment — see the limitations above. OrbitFL is for analysis, teaching and scheduling.",
    },
    {
      q: "How do you handle a satellite that manoeuvres?",
      a: "Propagation stays valid only until the burn. OrbitFL flags element sets older than the most recent manoeuvre epoch where the operator publishes one.",
    },
    {
      q: "Is the source available?",
      a: "The propagator core and the validation harness are open for inspection under academic licence, so reviewers can reproduce the published figures. The interface is not.",
    },
    {
      q: "Who built it?",
      a: "OrbitFL is developed by RiTECHS, drawing on our work in communication networks and space systems. Contributors are credited in the technical brief.",
    },
  ],

  /** Illustrative pass schedule for the interface panel. PLACEHOLDER. */
  samplePasses: [
    { when: "16 Dec 04:12", elevation: "71.4° EL", duration: "9m 40s" },
    { when: "16 Dec 05:48", elevation: "24.8° EL", duration: "6m 02s" },
    { when: "16 Dec 18:21", elevation: "88.1° EL", duration: "10m 18s" },
    { when: "17 Dec 03:27", elevation: "42.6° EL", duration: "7m 55s" },
    { when: "17 Dec 05:03", elevation: "63.0° EL", duration: "9m 12s" },
  ],
};

/**
 * The orbit drawn on both product pages: a 420 km, 51.6° inclination low-Earth
 * orbit. Real geometry, so the period and drift are correct (see lib/orbit.ts).
 */
export const DEMO_ORBIT = {
  altitudeKm: 420,
  inclinationDeg: 51.64,
  raanDeg: -35,
  argLatDeg: 20,
};
