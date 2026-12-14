/* Stylized 3D Istanbul for the talk deck: Historic Peninsula, Golden Horn, Beyoğlu, Bosphorus and Levent in three.js. */

import * as THREE from "./vendor/three.module.js";

const GDG = {
  blue: 0x4285f4,
  red: 0xea4335,
  yellow: 0xfbbc04,
  green: 0x34a853,
  sky: 0x63c5f2,
  sea: 0x1b66b8,
  navy: 0x14213d,
  limestone: 0xf4f2ec,
  stone: 0xe2d4b7,
  stoneDark: 0xbfa986,
  terracotta: 0xcf5d38,
  gold: 0xf2c14e,
  flagRed: 0xe30a17,
};

const CAT_COLORS = {
  food: 0xfbbc04,
  history: 0xea4335,
  museum: 0x8e5ce6,
  transport: 0x4285f4,
  view: 0x63c5f2,
  nature: 0x34a853,
  neighborhood: 0x5bb85f,
  shopping: 0xf9ab00,
  experience: 0xf2c14e,
  nightlife: 0xea4335,
  devfest: 0xea4335,
  devfest2025: 0xff758f,
  gemma: 0x4285f4,
};

/*
 * Geography. x grows to the east, z grows to the south (north is -z). One unit is loosely 8 m and the
 * landmarks are drawn about 1.8x so they read from far away.
 *   Bosphorus           water between bosWestX(z) (Europe) and bosEastX(z) (Asia), opening to the Marmara in the south.
 *   Golden Horn         cuts west from the Bosphorus mouth around z = 2; the Galata Bridge crosses it at x = -40.
 *   Historic Peninsula  south of the Golden Horn: Eminönü, Yeni Cami, Süleymaniye, Grand Bazaar, Hagia Sophia, Sultan Ahmed.
 *   Beyoğlu             north of it: Karaköy quay, Galata Tower, the cumba and tram street; Levent sits far north.
 *   Asian shore         Üsküdar with Maiden's Tower offshore; the 15 July Martyrs Bridge spans the strait at z = -170.
 */
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const gauss = (x, z, cx, cz, s) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (2 * s * s));
const ghCenterZ = (x) => 2 + 0.1 * (x + 40);
const ghHalfWidth = (x) => (x >= -40 ? 28 : Math.max(16, 28 + (x + 40) * 0.07));
const bosWestX = (z) => (z < 34 ? -6 + 2.5 * Math.sin(z * 0.025) : -4.1 + (z - 34) * 0.06 - Math.max(0, z - 112) * 0.9);
const bosEastX = (z) => 66 + 5 * Math.sin(z * 0.018 + 1) + Math.max(0, z - 40) * 0.55;

function landDist(x, z) {
  const dB = Math.max(bosWestX(z) - x, x - bosEastX(z));
  const dG = Math.max(Math.abs(z - ghCenterZ(x)) - ghHalfWidth(x), x - 2);
  const dM = 165 + 0.1 * x - z;
  return Math.min(dB, dG, dM);
}
const isAsia = (x, z) => x > (bosWestX(z) + bosEastX(z)) * 0.5;
const isPeninsula = (x, z) => !isAsia(x, z) && z > ghCenterZ(x);

function hillsAt(x, z) {
  const n =
    1.1 * Math.sin(x * 0.083 + 0.7) * Math.cos(z * 0.071) +
    0.7 * Math.sin((x + z) * 0.047 + 2.1) +
    0.35 * Math.sin(x * 0.21 - z * 0.17);
  if (isAsia(x, z)) {
    return 6 + n + 20 * gauss(x, z, 140, -24, 30) + 6 * gauss(x, z, 110, 60, 30) + 5 * gauss(x, z, 104, -130, 40);
  }
  if (isPeninsula(x, z)) {
    return (
      4.2 +
      0.8 * n +
      6.5 * gauss(x, z, -104, 54, 24) +
      3 * gauss(x, z, -18, 70, 16) +
      4 * gauss(x, z, -58, 84, 22) +
      4 * gauss(x, z, -150, 70, 40)
    );
  }
  return 3.6 + n + 3 * gauss(x, z, -46, -56, 15) + 4 * gauss(x, z, -42, -112, 34) + 4 * smoothstep(-60, -190, z);
}

function baseHeight(x, z) {
  const d = landDist(x, z);
  if (d < 0) return Math.max(-6, d * 0.45) - 0.9;
  return 1.1 + Math.max(0, hillsAt(x, z)) * smoothstep(2.5, 30, d);
}

const SITE = {
  bridgeX: -40,
  cart: [-30, 34.5],
  yeniCami: [-56, 47],
  spice: [-77, 36],
  suleymaniye: [-104, 54],
  bazaar: [-62, 84],
  hagiaSophia: [-18, 70],
  sultanAhmed: [-36, 102],
  galataTower: [-46, -56],
  street: { x: -78, z0: -108, z1: -38 },
  gates: [-23, -31],
  maiden: [50, 40],
  uskudarPlaza: [76, -10],
  mihrimah: [88, 12],
  camlica: [140, -24],
  sphere: [26, 17.5, -46],
  galaxy: [26, 0, -46],
  matryoshka: [28, -108],
  bridge15: { cx: 29, z: -170, half: 35, side: 24, deckY: 7.2, towerH: 24 },
  pavilion: [-108, -226],
};

// Flattened pads: { x, z, r, f } circles or { rect: [x0, x1, z0, z1], f } boxes. h omitted means "natural height at center",
// cap means "only lower", h0/h1 slope a rect along z.
const PADS = [
  { x: -40, z: -33, r: 3, f: 5, h: 2.9 },
  { x: -40, z: 37, r: 3, f: 5, h: 2.9 },
  { x: SITE.yeniCami[0], z: SITE.yeniCami[1], r: 13, f: 8, h: 1.4 },
  { rect: [-88, -66, 31, 41], f: 6, h: 1.5 },
  { rect: [-36, -8, -40, -24], f: 6, h: 1.2 },
  { x: SITE.galataTower[0], z: SITE.galataTower[1], r: 5.5, f: 6 },
  { x: SITE.suleymaniye[0], z: SITE.suleymaniye[1], r: 16, f: 10 },
  { x: SITE.hagiaSophia[0], z: SITE.hagiaSophia[1], r: 12, f: 8 },
  { x: SITE.sultanAhmed[0], z: SITE.sultanAhmed[1], r: 17, f: 9 },
  { rect: [-76, -48, 76, 92], f: 6 },
  { rect: [SITE.street.x - 6, SITE.street.x + 6, SITE.street.z0, SITE.street.z1], f: 4, slope: true },
  { x: SITE.uskudarPlaza[0], z: SITE.uskudarPlaza[1], r: 14, f: 8, h: 1.3 },
  { x: SITE.mihrimah[0], z: SITE.mihrimah[1], r: 9, f: 6 },
  { rect: [-52, -4, -176, -164], f: 8, h: 5.2, cap: true },
  { rect: [62, 102, -176, -164], f: 8, h: 5.2, cap: true },
  { x: SITE.pavilion[0], z: SITE.pavilion[1], r: 24, f: 10 },
  { rect: [-160, -66, -300, -244], f: 10 },
].map((p) => {
  if (p.slope) {
    const cx = (p.rect[0] + p.rect[1]) * 0.5;
    return { ...p, h0: baseHeight(cx, p.rect[2]), h1: baseHeight(cx, p.rect[3]) };
  }
  if (p.h !== undefined) return p;
  const cx = p.rect ? (p.rect[0] + p.rect[1]) * 0.5 : p.x;
  const cz = p.rect ? (p.rect[2] + p.rect[3]) * 0.5 : p.z;
  return { ...p, h: baseHeight(cx, cz) };
});

function padWeight(p, x, z) {
  if (p.rect) {
    const [x0, x1, z0, z1] = p.rect;
    const dx = Math.max(x0 - x, 0, x - x1);
    const dz = Math.max(z0 - z, 0, z - z1);
    return 1 - smoothstep(0, p.f, Math.hypot(dx, dz));
  }
  return 1 - smoothstep(p.r, p.r + p.f, Math.hypot(x - p.x, z - p.z));
}

function padTarget(p, z) {
  if (p.h0 === undefined) return p.h;
  const t = Math.min(1, Math.max(0, (z - p.rect[2]) / (p.rect[3] - p.rect[2])));
  return p.h0 + (p.h1 - p.h0) * t;
}

function terrainHeight(x, z) {
  let h = baseHeight(x, z);
  if (h < 1.0) return h;
  for (const p of PADS) {
    const w = padWeight(p, x, z);
    if (w <= 0) continue;
    const target = padTarget(p, z);
    if (p.cap && target >= h) continue;
    h += (target - h) * w;
  }
  return h;
}

const STREET_PAD = PADS.find((p) => p.slope);
const streetHeight = (z) => padTarget(STREET_PAD, z);

function urbanAt(x, z) {
  if (landDist(x, z) < 3) return 0;
  if (isAsia(x, z)) {
    const core = smoothstep(150, 105, x) * smoothstep(-150, -95, z) * (1 - 0.9 * gauss(x, z, 140, -24, 18));
    return Math.max(0.92 * core, 0.16);
  }
  if (isPeninsula(x, z)) return 0.95 * (1 - 0.95 * gauss(x, z, -4, 46, 11));
  const core = smoothstep(-185, -130, z) * (1 - 0.92 * gauss(x, z, -16, -132, 13));
  return Math.max(0.92 * core, 0.6 * gauss(x, z, -112, -262, 40), 0.2);
}

// Areas where the instanced city leaves room for landmarks and props.
const RESERVED = [
  { x: SITE.yeniCami[0], z: SITE.yeniCami[1], r: 15 },
  { rect: [-90, -64, 30, 42] },
  { x: SITE.suleymaniye[0], z: SITE.suleymaniye[1], r: 18 },
  { rect: [-78, -46, 74, 94] },
  { x: SITE.hagiaSophia[0], z: SITE.hagiaSophia[1], r: 14 },
  { x: SITE.sultanAhmed[0], z: SITE.sultanAhmed[1], r: 19 },
  { rect: [-47, -33, -42, 46] },
  { rect: [-36, -6, 28, 46] },
  { rect: [-38, -6, -42, -22] },
  { x: SITE.galataTower[0], z: SITE.galataTower[1], r: 7.5 },
  { rect: [SITE.street.x - 14, SITE.street.x + 14, SITE.street.z0 - 10, SITE.street.z1 + 2] },
  { x: SITE.uskudarPlaza[0], z: SITE.uskudarPlaza[1], r: 19 },
  { x: SITE.mihrimah[0], z: SITE.mihrimah[1], r: 11 },
  { x: SITE.camlica[0], z: SITE.camlica[1], r: 6 },
  { rect: [-52, 104, -179, -161] },
  { x: SITE.pavilion[0], z: SITE.pavilion[1], r: 26 },
  { rect: [-160, -64, -302, -240] },
];

function isReserved(x, z, pad = 0) {
  for (const r of RESERVED) {
    if (r.rect) {
      if (x > r.rect[0] - pad && x < r.rect[1] + pad && z > r.rect[2] - pad && z < r.rect[3] + pad) return true;
    } else if (Math.hypot(x - r.x, z - r.z) < r.r + pad) return true;
  }
  return false;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Horizontal distance to the nearest camera stop; the city thins out where no stop can see it through the fog.
function nearestStopDist(x, z) {
  let best = Infinity;
  for (const s of CAMERA_STOPS) {
    best = Math.min(best, Math.hypot(x - s.pos[0], z - s.pos[2]), Math.hypot(x - s.look[0], z - s.look[2]));
  }
  return best;
}

const SULEYMANIYE_TOP = terrainHeight(...SITE.suleymaniye) + 14.5;
const GALATA_BASE = terrainHeight(...SITE.galataTower);
const GALATA_TOP = GALATA_BASE + 21.2;

/*
 * Camera stops. pos is the eye, look is the subject. A lens shift (setViewOffset) moves the subject to the right
 * of the frame on desktop (the story card covers the left) and to the upper part on phones (the card sits below).
 */
const PAVILION_Y = terrainHeight(...SITE.pavilion);

export const CAMERA_STOPS = [
  { id: 0, pos: [-8.0, 9.5, 14.0], look: [-42.0, 7.0, 40.0], mood: "morning", area: "Eminönü · Fatih" },
  { id: 1, pos: [-14.0, 10.5, 4.0], look: [-40.0, 8.5, -16.0], mood: "morning", area: "Galata Bridge · Golden Horn" },
  { id: 2, pos: [50.0, 8.5, -58.0], look: [26.0, 17.5, -46.0], mood: "morning", area: "Bosphorus Unit Sphere" },
  {
    id: 3,
    pos: [46.0, 34.0, -104.0],
    look: [26.0, 6.0, -40.0],
    mood: "daylight",
    area: "Aerial Bosphorus · 253 Vectors",
  },
  { id: 4, pos: [5.0, 10.0, -20.0], look: [-23.0, 9.0, -31.0], mood: "daylight", area: "Karaköy Waterfront" },
  { id: 5, pos: [4.0, 8.5, -14.0], look: [32.0, 4.0, 8.0], mood: "sunset", area: "Bosphorus Vapur Crossing" },
  {
    id: 6,
    pos: [-77.0, streetHeight(SITE.street.z0) + 11.5, -119.0],
    look: [-81.0, streetHeight(-74) + 3.0, -74.0],
    mood: "sunset",
    area: "Balat & Cihangir · Beyoğlu",
  },
  {
    id: 7,
    pos: [-16.0, GALATA_BASE + 12.0, -80.0],
    look: [-46.0, GALATA_BASE + 11.0, -56.0],
    mood: "sunset",
    area: "Galata Tower · Golden Horn",
  },
  { id: 8, pos: [14.0, 9.0, -134.0], look: [28.0, 6.5, -108.0], mood: "twilight", area: "Bosphorus Matryoshka Island" },
  { id: 9, pos: [44.0, 12.0, -26.0], look: [76.0, 4.0, -8.0], mood: "twilight", area: "Üsküdar · Asian Shore" },
  { id: 10, pos: [6.0, 20.0, -128.0], look: [34.0, 8.0, -170.0], mood: "twilight", area: "15 July Martyrs Bridge" },
  {
    id: 11,
    pos: [-96.0, PAVILION_Y + 6.0, -196.0],
    look: [-108.0, PAVILION_Y + 14.0, -234.0],
    mood: "dawn",
    area: "Levent · Wyndham Grand (Conf Point)",
  },
];

const B15 = SITE.bridge15;
const RACE_X0 = -B15.half + 3;
const RACE_X1 = B15.half - 3;

export const LANDMARK_ANNOTATIONS = [
  {
    id: "eminonu",
    name: "Eminönü Pier & Simit Cart",
    sub: "Fatih · Street Food & Balık Ekmek",
    desc: "Historic Golden Horn waterfront where grilled fish sandwiches (balık ekmek) and sesame simit inspire our bilingual cross-lingual search hook.",
    talkRole: "Slide 01 · Cross-lingual query hook (TR + EN)",
    pos: [SITE.cart[0], terrainHeight(...SITE.cart) + 3.6, SITE.cart[1]],
    stopId: 0,
    color: "#EA4335",
    stops: [0],
    primary: true,
  },
  {
    id: "galata-bridge",
    name: "Galata Bridge",
    sub: "Golden Horn · Two-Tier Bridge & Fishermen",
    desc: "Spans the Golden Horn linking Eminönü and Karaköy with waterfront restaurants below and tram/pedestrians above.",
    talkRole: "Slide 02 · Tokens, Self-Attention & Mean Pooling",
    pos: [SITE.bridgeX, 5.2, 18.0],
    stopId: 1,
    color: "#4285F4",
    stops: [0, 1],
    primary: true,
  },
  {
    id: "suleymaniye",
    name: "Süleymaniye & Historic Peninsula",
    sub: "Fatih · 16th-Century Ottoman Skyline",
    desc: "Mimar Sinan's cascading domes and four minarets crowning Istanbul's Third Hill, a top hit in our history and fasil audio clusters.",
    talkRole: "Indexed in data/istanbul.jsonl (TR + EN)",
    pos: [SITE.suleymaniye[0], SULEYMANIYE_TOP + 9.0, SITE.suleymaniye[1]],
    stopId: 0,
    color: "#FBBC04",
    stops: [0, 1, 6],
  },
  {
    id: "sultanahmet",
    name: "Hagia Sophia & Blue Mosque",
    sub: "Sultanahmet · Six Minarets & a 1,500-Year Dome",
    desc: "Hagia Sophia's buttressed dome faces Sultan Ahmed Mosque, the only one in the city with six minarets, across Sultanahmet Square.",
    talkRole: "Indexed in data/istanbul.jsonl (TR + EN)",
    pos: [SITE.hagiaSophia[0] - 8, terrainHeight(...SITE.hagiaSophia) + 22, SITE.hagiaSophia[1] + 14],
    stopId: 2,
    color: "#EA4335",
    stops: [3],
  },
  {
    id: "vapur",
    name: "Şehir Hatları Vapur Ferry",
    sub: "Bosphorus · Europe to Asia Crossing",
    desc: "Iconic white Istanbul commuter ferry with yellow funnel and tea service. Its horn and gulls are real audio presets in data/audio/.",
    talkRole: "Slide 06 · Audio Embeddings & Modality Gap",
    pos: [30.0, 6.2, 6.0],
    stopId: 5,
    color: "#63C5F2",
    dynamicFerry: true,
    stops: [5],
    primary: true,
  },
  {
    id: "kiz-kulesi",
    name: "Kız Kulesi (Maiden's Tower)",
    sub: "Üsküdar · Bosphorus Islet Lighthouse",
    desc: "Medieval watchtower and lighthouse perched on a tiny rocky shoal off Salacak, scoring 0.847 cosine similarity with Galata Kulesi.",
    talkRole: "Slide 03 · Closest tower neighbor in 768d space",
    pos: [SITE.maiden[0], 9.6, SITE.maiden[1]],
    stopId: 2,
    color: "#FBBC04",
    stops: [5],
  },
  {
    id: "galata-tower",
    name: "Galata Tower (1348)",
    sub: "Beyoğlu · Genoese Watchtower",
    desc: "63-meter stone tower with panoramic 360-degree views over the Bosphorus and Golden Horn. Used in our live photo + text remix demo.",
    talkRole: "Slide 08 · Photo + Words Vector Mixing",
    pos: [SITE.galataTower[0], GALATA_TOP + 1.2, SITE.galataTower[1]],
    stopId: 7,
    color: "#EA4335",
    stops: [1, 4, 7],
    primary: true,
  },
  {
    id: "balat-tram",
    name: "Balat & İstiklal Red Tram",
    sub: "Beyoğlu / Fatih · Cumba Houses & Street Vision",
    desc: "Colorful overhanging Ottoman timber bay windows (cumba) and the nostalgic red tramway along Beyoğlu.",
    talkRole: "Slide 07 · Photo Search & Region Detection (CV)",
    pos: [SITE.street.x, streetHeight(-62) + 8.5, -62.0],
    stopId: 6,
    color: "#34A853",
    stops: [6],
    primary: true,
  },
  {
    id: "prompt-gates",
    name: "GDG Modality & Prompt Gates",
    sub: "270M Text · +170M Vision · +300M Audio",
    desc: "Modular EmbeddingGemma 2 encoders: load only what you need, use task prompts for text, and pass images/audio in raw.",
    talkRole: "Slide 05 · Modular Checkpoint Architecture",
    pos: [SITE.gates[0], 9.4, SITE.gates[1]],
    stopId: 4,
    color: "#4285F4",
    stops: [4],
    primary: true,
  },
  {
    id: "unit-sphere",
    name: "768D Unit Hypersphere (||v|| = 1)",
    sub: "L2-Normalized Vector Geometry",
    desc: "Normalizing removes length bias so cosine similarity becomes one fast matrix dot product (a @ b).",
    talkRole: "Slide 03 · Prompts & Musical Cosine Harmony",
    pos: [SITE.sphere[0], SITE.sphere[1] + 6.4, SITE.sphere[2]],
    stopId: 2,
    color: "#4285F4",
    stops: [2],
    primary: true,
  },
  {
    id: "galaxy-253",
    name: "253 Real EmbeddingGemma 2 Vectors",
    sub: "147 Docs + 106 Photos · Live 3D PCA",
    desc: "Every glowing sphere is an actual document or photo vector from index.json morphing between Bosphorus lat/lon and semantic space.",
    talkRole: "Slide 04 · Real Vector Index Exploration",
    pos: [SITE.galaxy[0], 19.0, SITE.galaxy[2]],
    stopId: 3,
    color: "#34A853",
    stops: [3],
    primary: true,
  },
  {
    id: "matryoshka",
    name: "Matryoshka Glass Sanctuary",
    sub: "768d · 512d · 256d (Sweet Spot) · 128d",
    desc: "Nested vector dimensions trained so slicing to 256d cuts storage 3x while preserving 0.97 recall@3 on our Istanbul benchmark.",
    talkRole: "Slide 09 · Truncate & Re-Normalize",
    pos: [SITE.matryoshka[0], 15.0, SITE.matryoshka[1]],
    stopId: 8,
    color: "#FBBC04",
    stops: [8],
    primary: true,
  },
  {
    id: "router-hub",
    name: "Zero-Shot Hybrid Roundabout",
    sub: "Üsküdar Shore · Classification + BM25",
    desc: "Reuses EmbeddingGemma 2 with task: classification plus a tiny BM25 boost for 1 to 2 word queries, lifting precision@5 from 0.68 to 0.83.",
    talkRole: "Slide 10 · Fixing Short Queries",
    pos: [SITE.uskudarPlaza[0], 7.0, SITE.uskudarPlaza[1]],
    stopId: 9,
    color: "#34A853",
    stops: [9],
    primary: true,
  },
  {
    id: "bosphorus-bridge",
    name: "15 July Martyrs Bridge",
    sub: "Beşiktaş to Üsküdar · Runtime Viaduct",
    desc: "Suspension bridge linking Europe and Asia, carrying our 5 live racing runtimes (OpenVINO 6.6 ms, LiteRT, PyTorch, Browser WebGPU).",
    talkRole: "Slide 11 · One Index, Every Runtime",
    pos: [B15.cx + 8, B15.deckY + 7, B15.z],
    stopId: 10,
    color: "#63C5F2",
    stops: [10],
    primary: true,
  },
  {
    id: "conf-point",
    name: "CONF POINT · Wyndham Grand Levent",
    sub: "GDG DevFest İstanbul 2026 · 19 Dec · Metro M2/M6",
    desc: "Esentepe, Büyükdere Cd. No:177, Şişli. Direct indoor access from Levent Metro (M2 and M6). Home of today's live talk and hands-on workshop!",
    talkRole: "Slide 12 · Conference Venue & Live Audience Demo",
    pos: [SITE.pavilion[0], PAVILION_Y + 11.0, SITE.pavilion[1]],
    stopId: 11,
    color: "#EA4335",
    isConfPoint: true,
    stops: [11],
    primary: true,
  },
];

// deck.js sends the original remix destinations; map them onto the matching places of this map.
const REMIX_REMAP = [
  { from: [-40.0, 14.0, 64.0], to: [SITE.suleymaniye[0], SULEYMANIYE_TOP + 1.5, SITE.suleymaniye[1]] },
  { from: [-22.0, 5.5, 20.0], to: [SITE.street.x, streetHeight(-70) + 3.5, -70.0] },
  { from: [-20.0, 4.5, 88.0], to: [SITE.cart[0], terrainHeight(...SITE.cart) + 3.2, SITE.cart[1]] },
  { from: [-34.0, 7.5, 26.0], to: [SITE.bazaar[0], terrainHeight(...SITE.bazaar) + 4.5, SITE.bazaar[1]] },
];

const SKY_MOODS = {
  morning: {
    top: new THREE.Color(0x5b9edb),
    mid: new THREE.Color(0xbcd9ee),
    horizon: new THREE.Color(0xf3ead8),
    fog: new THREE.Color(0xe6e4da),
    sun: new THREE.Color(0xfff1d8),
    sunInt: 2.3,
    sunPos: [58, 62, 68],
    hemiSky: new THREE.Color(0xcfe3f5),
    hemiGround: new THREE.Color(0xc8b28e),
    hemiInt: 1.0,
    water: new THREE.Color(0x2f6f9e),
    glow: 0.14,
  },
  daylight: {
    top: new THREE.Color(0x3f8bd6),
    mid: new THREE.Color(0xa9d0ee),
    horizon: new THREE.Color(0xeef0ea),
    fog: new THREE.Color(0xdde6ea),
    sun: new THREE.Color(0xffffff),
    sunInt: 2.4,
    sunPos: [38, 74, 34],
    hemiSky: new THREE.Color(0xbfdcf5),
    hemiGround: new THREE.Color(0xc4b496),
    hemiInt: 1.05,
    water: new THREE.Color(0x29679c),
    glow: 0.16,
  },
  sunset: {
    top: new THREE.Color(0x34426f),
    mid: new THREE.Color(0xd9876a),
    horizon: new THREE.Color(0xf6c793),
    fog: new THREE.Color(0xe6b48e),
    sun: new THREE.Color(0xffad5c),
    sunInt: 2.5,
    sunPos: [-80, 24, 30],
    hemiSky: new THREE.Color(0xf7c9a4),
    hemiGround: new THREE.Color(0x5a4a5e),
    hemiInt: 0.95,
    water: new THREE.Color(0x3a5c82),
    glow: 0.78,
  },
  twilight: {
    top: new THREE.Color(0x0a1633),
    mid: new THREE.Color(0x1c2f5e),
    horizon: new THREE.Color(0x3a4f7f),
    fog: new THREE.Color(0x26375f),
    sun: new THREE.Color(0x9cc8ff),
    sunInt: 1.1,
    sunPos: [-36, 36, -82],
    hemiSky: new THREE.Color(0x4466a8),
    hemiGround: new THREE.Color(0x1a2038),
    hemiInt: 0.9,
    water: new THREE.Color(0x13294d),
    glow: 1.32,
  },
  dawn: {
    top: new THREE.Color(0x5a8fd2),
    mid: new THREE.Color(0xc9dcef),
    horizon: new THREE.Color(0xfbe9d2),
    fog: new THREE.Color(0xeae6de),
    sun: new THREE.Color(0xffebc8),
    sunInt: 2.3,
    sunPos: [60, 48, 40],
    hemiSky: new THREE.Color(0xd2e4f6),
    hemiGround: new THREE.Color(0xd6c6aa),
    hemiInt: 1.05,
    water: new THREE.Color(0x316f9f),
    glow: 0.34,
  },
};

/* ---------- Procedural Local Textures (Zero External Assets) ---------- */
function createCanvasTexture(width, height, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildTextureLibrary() {
  const stone = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#e6dcc8";
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r += 1) {
        const cols = 4;
        const cw = w / cols;
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c += 1) {
          const shade = 226 + Math.floor(Math.sin(r * 13 + c * 7) * 10);
          ctx.fillStyle = `rgb(${shade}, ${shade - 8}, ${shade - 24})`;
          ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
        }
      }
    },
    3,
    4,
  );

  const cobble = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#a9a296";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 24) {
          const ox = (Math.floor(y / 16) % 2) * 12;
          const v = 196 + Math.floor(Math.sin(x * 0.3 + y * 0.2) * 14);
          ctx.fillStyle = `rgb(${v}, ${v - 6}, ${v - 16})`;
          ctx.beginPath();
          ctx.roundRect(x + ox + 1.5, y + 1.5, 20, 12.5, 4);
          ctx.fill();
        }
      }
    },
    4,
    20,
  );

  const wood = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#9c6b3f";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = y % 32 === 0 ? "#ab7849" : "#915f35";
        ctx.fillRect(0, y, w, 14);
        ctx.fillStyle = "rgba(42, 24, 10, 0.35)";
        ctx.fillRect(0, y + 14, w, 2);
      }
    },
    2,
    4,
  );

  // Light tile pattern, tinted per instance into terracotta tones.
  const roof = createCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = "#f2f2f2";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = "#cfcfcf";
        ctx.fillRect(0, y + 12, w, 4);
        for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) {
          ctx.fillStyle = "#dedede";
          ctx.fillRect(x, y, 2, 12);
        }
      }
    },
    2,
    2,
  );

  // House facade: white wall (tinted per instance) with a 2 x 3 window grid.
  const drawFacade = (glow) => (ctx, w, h) => {
    ctx.fillStyle = glow ? "#000000" : "#ffffff";
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        const x = 14 + c * 56;
        const y = 12 + r * 40;
        if (glow) {
          ctx.fillStyle = (r * 3 + c * 5) % 4 === 0 ? "#1a1408" : "#ffd27a";
          ctx.fillRect(x, y, 22, 26);
        } else {
          ctx.fillStyle = "#f7f3ea";
          ctx.fillRect(x - 3, y - 3, 28, 32);
          ctx.fillStyle = "#56606c";
          ctx.fillRect(x, y, 22, 26);
          ctx.fillStyle = "#7c8794";
          ctx.fillRect(x, y, 22, 8);
        }
      }
    }
  };
  const facade = createCanvasTexture(128, 128, drawFacade(false), 1, 1);
  const facadeGlow = createCanvasTexture(128, 128, drawFacade(true), 1, 1);

  // Curtain wall glass for the Levent towers.
  const drawGlass = (glow) => (ctx, w, h) => {
    ctx.fillStyle = glow ? "#000000" : "#ffffff";
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      for (let x = 0; x < w; x += 16) {
        const lit = (x * 7 + y * 13) % 5 === 0;
        if (glow) {
          ctx.fillStyle = lit ? "#ffe2a6" : "#05070c";
        } else {
          const v = 200 + ((x * 3 + y * 5) % 40);
          ctx.fillStyle = `rgb(${v - 30}, ${v - 10}, ${v})`;
        }
        ctx.fillRect(x + 1, y + 1, 14, 12);
      }
      if (!glow) {
        ctx.fillStyle = "#e9eef4";
        ctx.fillRect(0, y + 13, w, 3);
      }
    }
  };
  const glassTower = createCanvasTexture(128, 128, drawGlass(false), 1, 1);
  const glassGlow = createCanvasTexture(128, 128, drawGlass(true), 1, 1);

  // Ring of arched windows for mosque drums.
  const drum = createCanvasTexture(
    256,
    64,
    (ctx, w, h) => {
      ctx.fillStyle = "#ece3d0";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i += 1) {
        const x = i * 32 + 10;
        ctx.fillStyle = "#4a5160";
        ctx.beginPath();
        ctx.moveTo(x, h - 12);
        ctx.lineTo(x, 22);
        ctx.arc(x + 6, 22, 6, Math.PI, 0);
        ctx.lineTo(x + 12, h - 12);
        ctx.closePath();
        ctx.fill();
      }
    },
    4,
    1,
  );

  const waterBump = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        for (let x = 0; x < w; x += 16) {
          const g = 128 + Math.floor(Math.sin(x * 0.12 + y * 0.2) * 35);
          ctx.fillStyle = `rgb(${g},${g},${g})`;
          ctx.fillRect(x, y, 16, 6);
        }
      }
    },
    40,
    48,
  );

  return { stone, cobble, wood, roof, facade, facadeGlow, glassTower, glassGlow, drum, waterBump };
}

function makeStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xa9cbea);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({ color: 0x6b6458, side: THREE.DoubleSide }),
  );
  floor.rotation.x = Math.PI / 2;
  floor.position.y = -4;
  const sunPanel = new THREE.Mesh(
    new THREE.SphereGeometry(5, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff5db }),
  );
  sunPanel.position.set(12, 14, 10);
  const warmPanel = new THREE.Mesh(
    new THREE.SphereGeometry(4, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xf2c14e }),
  );
  warmPanel.position.set(-14, 6, -8);
  envScene.add(floor, sunPanel, warmPanel);
  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

// Unit gable roof: footprint 1 x 1, ridge along z at y = 1.
function gableRoofGeometry() {
  const A = [-0.5, 0, -0.5];
  const B = [-0.5, 0, 0.5];
  const C = [0, 1, 0.5];
  const D = [0, 1, -0.5];
  const E = [0.5, 0, 0.5];
  const F = [0.5, 0, -0.5];
  const tris = [A, B, C, A, C, D, E, F, D, E, D, C, B, E, C, F, A, D];
  const uvs = [
    0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

export class IstanbulWorld3D {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(SKY_MOODS.morning.fog.getHex(), 0.0056);

    this.isMobile = window.innerWidth <= 760;
    this.reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.3, 560);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.isMobile, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.25 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isMobile;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // Shadows refresh every third frame unless the camera is moving, which saves a lot on slow GPUs.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.scene.environment = makeStudioEnv(this.renderer);
    this.textures = buildTextureLibrary();
    this.rand = mulberry32(1453);

    // Camera state
    this.stopIndex = 0;
    this.targetPos = new THREE.Vector3(...CAMERA_STOPS[0].pos);
    this.targetLook = new THREE.Vector3(...CAMERA_STOPS[0].look);
    this.currentPos = this.targetPos.clone();
    this.currentLook = this.targetLook.clone();
    this.walkOffset = new THREE.Vector3();
    this.lookYawOffset = 0;
    this.lookPitchOffset = 0;
    this.keys = new Set();
    this.isDragging = false;
    this.dragMoved = false;
    this.lastMouse = { x: 0, y: 0 };
    this.frameX = 0.5;
    this.frameY = 0.5;

    // Animated world objects
    this.skyUniforms = null;
    this.sunDisc = null;
    this.litMaterials = [];
    this.nightMaterials = [];
    this.glowLevel = SKY_MOODS.morning.glow;
    this.clouds = [];
    this.gulls = [];
    this.waterGeo = null;
    this.waterMat = null;
    this.ferry = null;
    this.ferryPuffs = [];
    this.tram = null;
    this.lighthouseBeam = null;
    this.tokenGroup = new THREE.Group();
    this.promptGatesGroup = new THREE.Group();
    this.tokenBlocks = [];
    this.unitSphereGroup = null;
    this.vecArrowA = null;
    this.vecArrowB = null;
    this.vecTargetAngle = 0.68;
    this.vecCurrentAngle = 0.68;
    this.spherePulseRing = null;
    this.spherePulse = 0;
    this.soundRipples = [];

    // 253-Node Galaxy + live query beacon
    this.galaxyGroup = new THREE.Group();
    this.galaxyNodes = [];
    this.galaxyPhotos = [];
    this.galaxyById = new Map();
    this.galaxyLines = new THREE.Group();
    this.queryBeacon = null;
    this.galaxyMorph = 0;
    this.galaxyTargetMorph = 0;
    this.galaxyFilter = "all";
    this.galaxyShowPhotos = true;
    this.selectedDocId = "balik-ekmek";

    // Matryoshka towers & Remix arc & Bridge race
    this.matryoshkaTowers = new Map();
    this.activeDim = 256;
    this.remixArcGroup = new THREE.Group();
    this.remixSpark = null;
    this.remixCurve = null;
    this.remixT = 0;
    this.racePods = [];
    this.raceRunning = false;
    this.raceStartMs = 0;

    // 3D-to-2D annotation tracking
    this.annotationEls = new Map();
    this.showAnnotations = true;
    this._projVec = new THREE.Vector3();
    this._annSizes = new Map();
    this._uiRects = { at: -1, card: null };

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.setupSkyAndLights();
    this.buildWorld();
    this.bindEvents();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  registerAnnotationElements(map) {
    this.annotationEls = map;
    this._annSizes.clear();
  }

  setShowAnnotations(show) {
    this.showAnnotations = show;
    this.annotationEls.forEach((el) => {
      if (!show) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      }
    });
  }

  setupSkyAndLights() {
    this.skyUniforms = {
      topColor: { value: SKY_MOODS.morning.top.clone() },
      midColor: { value: SKY_MOODS.morning.mid.clone() },
      bottomColor: { value: SKY_MOODS.morning.horizon.clone() },
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        varying vec3 vDir;
        void main() {
          float h = normalize(vDir).y;
          vec3 col = mix(bottomColor, midColor, smoothstep(0.0, 0.22, h));
          col = mix(col, topColor, smoothstep(0.2, 0.75, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), skyMat);
    this.skyMesh.renderOrder = -1;
    this.scene.add(this.skyMesh);

    this.sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(9.0, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff4dd, fog: false }),
    );
    this.scene.add(this.sunDisc);

    this.hemi = new THREE.HemisphereLight(0xcfe3f5, 0xc8b28e, 1.0);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff1d8, 2.3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 10;
    this.sun.shadow.camera.far = 340;
    const d = 80;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.04;
    this.scene.add(this.sun, this.sun.target);
    this.sunDir = new THREE.Vector3(...SKY_MOODS.morning.sunPos).normalize();

    this.rim = new THREE.DirectionalLight(0x9cc8f0, 0.45);
    this.rim.position.set(-55, 24, -45);
    this.scene.add(this.rim);
  }

  buildWorld() {
    this.buildWater();
    this.buildTerrain();
    this.buildCity();
    this.buildTrees();
    this.buildHistoricPeninsula();
    this.buildEminonuPromenade();
    this.buildGalataBridge();
    this.buildFerry();
    this.buildMaidensTower();
    this.buildGalataTower();
    this.buildTramStreet();
    this.buildUskudar();
    this.buildPromptGates();
    this.buildRealPhotoPostcards();
    this.buildUnitHypersphere();
    this.buildMatryoshkaSanctuary();
    this.buildHybridRoundabout();
    this.buildBosphorusBridge();
    this.buildLeventSkylineAndDevFestConfPoint();
    this.buildCloudsAndGulls();

    // Live query beacon inside the galaxy
    this.queryBeacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.9, 0),
      new THREE.MeshPhysicalMaterial({ color: GDG.red, emissive: GDG.red, emissiveIntensity: 0.9, clearcoat: 1 }),
    );
    this.queryBeacon.visible = false;
    this.galaxyGroup.add(this.queryBeacon);

    this.scene.add(this.tokenGroup);
    this.scene.add(this.galaxyGroup);
    this.galaxyGroup.add(this.galaxyLines);
    this.scene.add(this.remixArcGroup);
    this.setRemixTarget([-40.0, 14.0, 64.0], GDG.blue);

    this.bakeStaticMeshes([
      this.terrain,
      this.waterMesh,
      this.skyMesh,
      this.sunDisc,
      this.ferry,
      this.tram,
      this.lighthouseBeam,
      this.tokenGroup,
      this.promptGatesGroup,
      this.unitSphereGroup,
      this.galaxyGroup,
      this.remixArcGroup,
      this.routerHub,
      this.roundaboutGroup,
      this.matryoshkaGroup,
      this.devfestGem,
      ...this.racePods.map((p) => p.mesh),
      ...[...this.matryoshkaTowers.values()].map((m) => m.group),
      ...this.clouds,
      ...this.gulls.map((g) => g.group),
    ]);
  }

  // Merge every static mesh that shares a material into one draw call (hundreds of props become a few dozen draws).
  bakeStaticMeshes(dynamicRoots) {
    this.scene.updateMatrixWorld(true);
    const dynamic = new Set(dynamicRoots.filter(Boolean));
    const isDynamic = (o) => {
      for (let p = o; p; p = p.parent) if (dynamic.has(p)) return true;
      return false;
    };
    const buckets = new Map();
    const baked = [];
    this.scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || isDynamic(o)) return;
      const key = `${o.material.uuid}|${o.castShadow ? 1 : 0}`;
      if (!buckets.has(key)) buckets.set(key, { mat: o.material, cast: o.castShadow, geos: [] });
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(o.matrixWorld);
      buckets.get(key).geos.push(g);
      baked.push(o);
    });
    baked.forEach((o) => o.parent.remove(o));
    buckets.forEach(({ mat, cast, geos }) => {
      let count = 0;
      geos.forEach((g) => {
        count += g.attributes.position.count;
      });
      const position = new Float32Array(count * 3);
      const normal = new Float32Array(count * 3);
      const uv = new Float32Array(count * 2);
      let off = 0;
      geos.forEach((g) => {
        const n = g.attributes.position.count;
        position.set(g.attributes.position.array, off * 3);
        normal.set(g.attributes.normal.array, off * 3);
        if (g.attributes.uv) uv.set(g.attributes.uv.array, off * 2);
        off += n;
        g.dispose();
      });
      const merged = new THREE.BufferGeometry();
      merged.setAttribute("position", new THREE.BufferAttribute(position, 3));
      merged.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
      merged.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = cast && !this.isMobile;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    });
  }

  addNightMaterial(mat, k = 1) {
    this.nightMaterials.push({ mat, k });
    return mat;
  }

  buildWater() {
    this.waterGeo = new THREE.PlaneGeometry(600, 720, 72, 86);
    this.waterGeo.rotateX(-Math.PI / 2);
    this.waterMat = new THREE.MeshStandardMaterial({
      color: SKY_MOODS.morning.water.clone(),
      roughness: 0.16,
      metalness: 0.1,
      bumpMap: this.textures.waterBump,
      bumpScale: 0.12,
      envMapIntensity: 1.1,
    });
    const water = new THREE.Mesh(this.waterGeo, this.waterMat);
    this.waterMesh = water;
    water.position.set(0, 0, -110);
    water.receiveShadow = true;
    this.scene.add(water);
  }

  buildTerrain() {
    const geo = new THREE.PlaneGeometry(560, 680, 186, 226);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cSea = new THREE.Color(0x4d7380);
    const cQuay = new THREE.Color(0xc8b99c);
    const cUrbanA = new THREE.Color(0xc4a982);
    const cUrbanB = new THREE.Color(0xd2bb94);
    const cGreenA = new THREE.Color(0x748f4d);
    const cGreenB = new THREE.Color(0x4f7642);
    const cDeep = new THREE.Color(0x3d5f38);
    const tmp = new THREE.Color();
    const tmp2 = new THREE.Color();
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 110;
      const y = terrainHeight(x, z);
      pos.setXYZ(i, x, y, z);
      const d = landDist(x, z);
      if (d < 0) tmp.copy(cSea);
      else if (d < 2.8) tmp.copy(cQuay);
      else {
        const n = 0.5 + 0.5 * Math.sin(x * 0.31 + z * 0.17) * Math.cos(z * 0.23 - x * 0.07);
        tmp.copy(cGreenA).lerp(cGreenB, n);
        tmp.lerp(cDeep, smoothstep(10, 22, y) * 0.7);
        tmp2.copy(cUrbanA).lerp(cUrbanB, n);
        tmp.lerp(tmp2, Math.min(1, urbanAt(x, z) * 1.05));
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
    const terrain = new THREE.Mesh(geo, mat);
    terrain.receiveShadow = true;
    this.terrain = terrain;
    this.scene.add(terrain);

    // Quay walls along the waterfronts in the center of town
    const quayMat = new THREE.MeshStandardMaterial({ color: 0xcfc3a8, map: this.textures.stone, roughness: 0.85 });
    const addQuay = (x, z, w, d) => {
      const q = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), quayMat);
      q.position.set(x, 0.05, z);
      q.receiveShadow = true;
      this.scene.add(q);
    };
    addQuay(-62, ghCenterZ(-62) + ghHalfWidth(-62) + 0.6, 44, 1.6);
    addQuay(-22, ghCenterZ(-22) + ghHalfWidth(-22) + 0.4, 30, 1.6);
    addQuay(-22, ghCenterZ(-22) - ghHalfWidth(-22) - 0.4, 30, 1.6);
    addQuay(-62, ghCenterZ(-62) - ghHalfWidth(-62) - 0.6, 44, 1.6);
  }

  /* ---------- Instanced dense city on the hills ---------- */
  buildCity() {
    const rand = mulberry32(2026);
    const pathGrid = this.buildPathGrid();
    const chunkSize = 64;
    const chunks = new Map();
    const getChunk = (x, z) => {
      const key = `${Math.floor(x / chunkSize)}:${Math.floor(z / chunkSize)}`;
      if (!chunks.has(key)) chunks.set(key, { body: [], gable: [], hip: [], flat: [], cumba: [] });
      return chunks.get(key);
    };
    const wallPalette = [
      0xefe3cc, 0xe8d5b0, 0xf2e8d8, 0xe9c9a3, 0xdfb48f, 0xf0d9b5, 0xe3c7b8, 0xd8d6c8, 0xd9c2a0, 0xf5efe2, 0xe6b98f,
      0xcfae8c, 0xe8cfa0, 0xd7b9a8,
    ];
    const woodPalette = [0xa9c1c9, 0xd98c6a, 0xe8c36a, 0xb7c99a, 0xc98b7b];
    const roofPalette = [0xb8573a, 0xc4653f, 0xa84b33, 0xcf7348, 0x9e4a35, 0xb96446, 0xc25a3c];
    const flatPalette = [0xbdb3a3, 0xc9bfae, 0xa9a194, 0xd2c7b4];
    const q = new THREE.Quaternion();
    const yAxis = new THREE.Vector3(0, 1, 0);
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    const step = 3.5;

    for (let gx = -270; gx <= 270; gx += step) {
      for (let gz = -440; gz <= 215; gz += step) {
        const x = gx + (rand() - 0.5) * 1.4;
        const z = gz + (rand() - 0.5) * 1.4;
        const u = urbanAt(x, z) * (1 - smoothstep(110, 175, nearestStopDist(x, z)) * 0.85);
        if (u <= 0 || rand() > u) continue;
        if (isReserved(x, z, 1.5)) continue;
        const asia = isAsia(x, z);
        const pen = isPeninsula(x, z);
        const north = !asia && !pen && z < -150;
        let w = 2.2 + rand() * 1.3;
        let d = 2.2 + rand() * 1.2;
        let h = 1.8 + rand() * 1.7;
        let roofType = rand() < 0.62 ? "gable" : "hip";
        if (!asia && !pen && !north) {
          h = 2.3 + rand() * 2.6;
          if (rand() < 0.32) roofType = "flat";
        } else if (asia) {
          if (rand() < 0.22) roofType = "flat";
        } else if (north) {
          w = 3 + rand() * 1.8;
          d = 3 + rand() * 1.4;
          h = 3 + rand() * 3.5;
          if (rand() < 0.65) roofType = "flat";
        } else if (rand() < 0.12) roofType = "flat";

        const yaw = Math.floor(rand() * 4) * (Math.PI / 2) + (rand() - 0.5) * 0.5 + x * 0.004;
        const r = Math.hypot(w, d) * 0.5;
        let minH = Infinity;
        let maxH = -Infinity;
        for (const [ox, oz] of [
          [0, 0],
          [r, 0],
          [-r, 0],
          [0, r],
          [0, -r],
        ]) {
          const th = terrainHeight(x + ox * 0.75, z + oz * 0.75);
          minH = Math.min(minH, th);
          maxH = Math.max(maxH, th);
        }
        if (minH < 1.05) continue;
        const base = minH - 0.6;
        const top = maxH + h;
        const roofH = roofType === "flat" ? 0.3 : Math.min(w, d) * (0.34 + rand() * 0.14);
        if (!this.clearOfPaths(pathGrid, x, z, top + roofH, r)) continue;

        const chunk = getChunk(x, z);
        q.setFromAxisAngle(yAxis, yaw);
        const wood = (pen || (!asia && !north)) && rand() < 0.16;
        const wallColor = new THREE.Color(wood ? pick(woodPalette) : pick(wallPalette));
        chunk.body.push({
          m: new THREE.Matrix4().compose(pos.set(x, base, z), q, scl.set(w, top - base, d)),
          c: wallColor,
        });
        if (roofType === "flat") {
          chunk.flat.push({
            m: new THREE.Matrix4().compose(pos.set(x, top, z), q, scl.set(w * 1.02, 0.3, d * 1.02)),
            c: new THREE.Color(pick(flatPalette)),
          });
        } else {
          chunk[roofType].push({
            m: new THREE.Matrix4().compose(pos.set(x, top - 0.02, z), q, scl.set(w * 1.12, roofH, d * 1.1)),
            c: new THREE.Color(pick(roofPalette)),
          });
          if (rand() < (pen ? 0.18 : 0.24) && h > 2.2) {
            const fx = Math.sin(yaw) * (d * 0.5 + 0.32);
            const fz = Math.cos(yaw) * (d * 0.5 + 0.32);
            chunk.cumba.push({
              m: new THREE.Matrix4().compose(
                pos.set(x + fx, top - h * 0.62, z + fz),
                q,
                scl.set(w * 0.56, h * 0.42, 0.64),
              ),
              c: wallColor.clone().multiplyScalar(0.92),
            });
          }
        }
      }
    }

    const bodyGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const gableGeo = gableRoofGeometry();
    const hipGeo = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0);
    const flatGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const wallMat = this.addNightMaterial(
      new THREE.MeshStandardMaterial({
        map: this.textures.facade,
        emissive: 0xffc46b,
        emissiveMap: this.textures.facadeGlow,
        emissiveIntensity: 0,
        roughness: 0.9,
      }),
      1.1,
    );
    const roofMat = new THREE.MeshStandardMaterial({ map: this.textures.roof, roughness: 0.82 });
    const flatMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
    const cumbaMat = this.addNightMaterial(
      new THREE.MeshStandardMaterial({
        map: this.textures.facade,
        emissive: 0xffc46b,
        emissiveMap: this.textures.facadeGlow,
        emissiveIntensity: 0,
        roughness: 0.85,
      }),
      1.1,
    );
    const shadows = !this.isMobile;
    const make = (list, geo, mat, cast) => {
      if (!list.length) return;
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((it, i) => {
        mesh.setMatrixAt(i, it.m);
        mesh.setColorAt(i, it.c);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.castShadow = cast && shadows;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      this.cityChunks.push(mesh);
    };
    this.cityChunks = [];
    this.houseCount = 0;
    chunks.forEach((c) => {
      this.houseCount += c.body.length;
      make(c.body, bodyGeo, wallMat, true);
      make(c.gable, gableGeo, roofMat, true);
      make(c.hip, hipGeo, roofMat, true);
      make(c.flat, flatGeo, flatMat, false);
      make(c.cumba, bodyGeo, cumbaMat, false);
    });
  }

  // Samples along the straight camera path between consecutive stops (goToStop interpolates on that line).
  buildPathGrid() {
    if (this.pathGrid) return this.pathGrid;
    const grid = new Map();
    const cell = 10;
    const add = (p) => {
      const key = `${Math.floor(p.x / cell)}:${Math.floor(p.z / cell)}`;
      if (!grid.has(key)) grid.set(key, []);
      grid.get(key).push(p);
    };
    for (let i = 0; i < CAMERA_STOPS.length; i += 1) {
      const a = new THREE.Vector3(...CAMERA_STOPS[i].pos);
      const b = new THREE.Vector3(...CAMERA_STOPS[Math.min(CAMERA_STOPS.length - 1, i + 1)].pos);
      const n = Math.max(1, Math.ceil(a.distanceTo(b) / 1.5));
      for (let k = 0; k <= n; k += 1) add(a.clone().lerp(b, k / n));
    }
    this.pathGrid = { grid, cell };
    return this.pathGrid;
  }

  clearOfPaths(pathGrid, x, z, top, r, clearance = 4) {
    const { grid, cell } = pathGrid;
    const reach = r + clearance;
    const cx0 = Math.floor((x - reach) / cell);
    const cx1 = Math.floor((x + reach) / cell);
    const cz0 = Math.floor((z - reach) / cell);
    const cz1 = Math.floor((z + reach) / cell);
    for (let cx = cx0; cx <= cx1; cx += 1) {
      for (let cz = cz0; cz <= cz1; cz += 1) {
        const list = grid.get(`${cx}:${cz}`);
        if (!list) continue;
        for (const p of list) {
          if (Math.hypot(p.x - x, p.z - z) < reach && p.y < top + clearance) return false;
        }
      }
    }
    return true;
  }

  buildTrees() {
    const rand = mulberry32(1923);
    const pathGrid = this.buildPathGrid();
    const round = [];
    const cypress = [];
    const trunks = [];
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    const crownColors = [0x5a8143, 0x4d7a3d, 0x6a8f4c, 0x41693a, 0x5f8a4a];
    const step = 3.2;
    for (let gx = -270; gx <= 270; gx += step) {
      for (let gz = -440; gz <= 215; gz += step) {
        const x = gx + (rand() - 0.5) * 2.2;
        const z = gz + (rand() - 0.5) * 2.2;
        if (landDist(x, z) < 3.2) continue;
        const u = urbanAt(x, z);
        const park = Math.max(gauss(x, z, -4, 46, 11), gauss(x, z, -16, -132, 13), gauss(x, z, 140, -24, 18));
        const p = Math.max(0.04, (1 - u) * 0.26, park * 0.7) * (1 - smoothstep(90, 160, nearestStopDist(x, z)) * 0.9);
        if (rand() > p) continue;
        if (isReserved(x, z, 1)) continue;
        const y = terrainHeight(x, z);
        if (y < 1.05) continue;
        const isCypress = rand() < 0.3;
        const hgt = isCypress ? 3.6 + rand() * 2.6 : 1.2 + rand() * 0.8;
        if (!this.clearOfPaths(pathGrid, x, z, y + hgt + 2, 1.5)) continue;
        if (isCypress) {
          cypress.push(new THREE.Matrix4().compose(pos.set(x, y - 0.2, z), q.identity(), scl.set(0.55, hgt, 0.55)));
        } else {
          const r = 1.0 + rand() * 0.8;
          q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand() * Math.PI);
          round.push({
            m: new THREE.Matrix4().compose(pos.set(x, y + hgt + r * 0.6, z), q, scl.set(r, r * 0.85, r)),
            c: new THREE.Color(crownColors[Math.floor(rand() * crownColors.length)]),
          });
          trunks.push(new THREE.Matrix4().compose(pos.set(x, y - 0.1, z), q.identity(), scl.set(1, hgt + r * 0.4, 1)));
        }
      }
    }
    const shadows = !this.isMobile;
    const cypressMesh = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.5, 1, 7).translate(0, 0.5, 0),
      new THREE.MeshStandardMaterial({ color: 0x2f5236, roughness: 0.9 }),
      cypress.length,
    );
    cypress.forEach((m, i) => cypressMesh.setMatrixAt(i, m));
    const roundMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }),
      round.length,
    );
    round.forEach((it, i) => {
      roundMesh.setMatrixAt(i, it.m);
      roundMesh.setColorAt(i, it.c);
    });
    const trunkMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.12, 0.17, 1, 5).translate(0, 0.5, 0),
      new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.9 }),
      trunks.length,
    );
    trunks.forEach((m, i) => trunkMesh.setMatrixAt(i, m));
    [cypressMesh, roundMesh, trunkMesh].forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.castShadow = shadows;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
    });
    this.treeCount = cypress.length + round.length;
  }

  /* ---------- Mosques ---------- */
  mosqueMaterials() {
    if (this._mosqueMats) return this._mosqueMats;
    const drumTex = this.textures.drum;
    this._mosqueMats = {
      stone: new THREE.MeshStandardMaterial({ color: 0xf3ead8, map: this.textures.stone, roughness: 0.86 }),
      pink: new THREE.MeshStandardMaterial({ color: 0xe2a993, map: this.textures.stone, roughness: 0.86 }),
      brick: new THREE.MeshStandardMaterial({ color: 0xc27a5f, roughness: 0.85 }),
      lead: new THREE.MeshStandardMaterial({
        color: 0x8c99ab,
        roughness: 0.45,
        metalness: 0.35,
        side: THREE.DoubleSide,
      }),
      gold: new THREE.MeshStandardMaterial({ color: 0xe0b44a, metalness: 0.8, roughness: 0.3 }),
      drum: new THREE.MeshStandardMaterial({ color: 0xf3ead8, map: drumTex, roughness: 0.85 }),
      pinkDrum: new THREE.MeshStandardMaterial({ color: 0xe2a993, map: drumTex, roughness: 0.85 }),
    };
    return this._mosqueMats;
  }

  buildMinaret(h, balconies, r, mat) {
    const M = this.mosqueMaterials();
    const m = new THREE.Group();
    const add = (geo, material, y) => {
      const mesh = new THREE.Mesh(geo, material);
      mesh.position.y = y;
      mesh.castShadow = true;
      m.add(mesh);
      return mesh;
    };
    add(new THREE.BoxGeometry(r * 2.8, h * 0.1 + 2, r * 2.8), mat, (h * 0.1 + 2) / 2 - 2);
    add(new THREE.CylinderGeometry(r * 1.1, r * 1.38, h * 0.04, 12), mat, h * 0.12);
    add(new THREE.CylinderGeometry(r * 0.88, r, h * 0.74, 12), mat, h * 0.1 + h * 0.37);
    for (let i = 0; i < balconies; i += 1) {
      const y = balconies === 1 ? h * 0.74 : h * (0.5 + (0.3 * i) / (balconies - 1));
      add(new THREE.CylinderGeometry(r * 1.75, r * 1.15, h * 0.03 + 0.12, 12), mat, y);
      add(new THREE.CylinderGeometry(r * 1.75, r * 1.75, 0.28, 12, 1, true), mat, y + h * 0.015 + 0.2);
    }
    add(new THREE.ConeGeometry(r * 1.02, h * 0.17, 12), M.lead, h * 0.84 + h * 0.085);
    add(new THREE.CylinderGeometry(0.04, 0.06, h * 0.05, 6), M.gold, h * 1.035);
    return m;
  }

  buildMosque(o) {
    const M = this.mosqueMaterials();
    const g = new THREE.Group();
    const wall = o.wallMat || M.stone;
    const hallW = o.hallW;
    const hallD = o.hallD ?? o.hallW;
    const hallH = o.hallH;
    const R = o.domeR;
    const add = (geo, mat, x, y, z, cast = true) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      g.add(mesh);
      return mesh;
    };
    add(new THREE.BoxGeometry(hallW + 1, 3, hallD + 1), wall, 0, -1.3, 0, false);
    add(new THREE.BoxGeometry(hallW, hallH, hallD), wall, 0, hallH / 2, 0);
    add(new THREE.BoxGeometry(hallW + 0.4, 0.3, hallD + 0.4), wall, 0, hallH, 0, false);

    // Weight turrets at the corners
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const tx = sx * (hallW / 2 - 0.9);
        const tz = sz * (hallD / 2 - 0.9);
        add(new THREE.CylinderGeometry(0.55, 0.62, 1.5, 8), wall, tx, hallH + 0.75, tz);
        add(new THREE.SphereGeometry(0.62, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), M.lead, tx, hallH + 1.5, tz);
      }
    }

    // Buttresses (Hagia Sophia)
    if (o.buttress) {
      for (const sx of [-1, 1]) {
        for (const bz of [-hallD * 0.22, hallD * 0.22]) {
          add(new THREE.BoxGeometry(2.4, hallH * 1.05, 3.0), wall, sx * (hallW / 2 + 1.1), hallH * 0.52, bz);
          const cap = add(new THREE.BoxGeometry(2.4, 0.4, 3.0), M.lead, sx * (hallW / 2 + 1.1), hallH * 1.05 + 0.2, bz);
          cap.rotation.z = sx * -0.25;
        }
      }
    }

    // Semi-domes stepping down from the main dome, with optional small exedra half-domes
    const semiR = R * (o.semiScale ?? 0.74);
    (o.semi || []).forEach((a) => {
      const sd = add(
        new THREE.SphereGeometry(semiR, 20, 8, 0, Math.PI, 0, Math.PI / 2),
        M.lead,
        Math.sin(a) * R * 0.8,
        hallH + 0.15,
        Math.cos(a) * R * 0.8,
      );
      sd.rotation.y = a;
      if (o.exedra) {
        [-1, 1].forEach((s) => {
          const b = a + s * 0.62;
          const ex = add(
            new THREE.SphereGeometry(semiR * 0.42, 12, 6, 0, Math.PI, 0, Math.PI / 2),
            M.lead,
            Math.sin(b) * R * 1.35,
            hallH + 0.1,
            Math.cos(b) * R * 1.35,
          );
          ex.rotation.y = b;
        });
      }
    });

    // Small side domes (Süleymaniye's flanking bays)
    if (o.sideDomes) {
      for (const sx of [-1, 1]) {
        for (let i = 0; i < o.sideDomes; i += 1) {
          const z = -hallD / 2 + 1.6 + (i * (hallD - 3.2)) / Math.max(1, o.sideDomes - 1);
          add(
            new THREE.SphereGeometry(1.15, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2),
            M.lead,
            sx * (hallW / 2 - 1.5),
            hallH,
            z,
          );
        }
      }
    }

    // Drum with arched windows and the central dome
    const lift = o.semi?.length ? semiR * 0.5 : 0.3;
    const drumH = (o.drumH ?? 1.3) + lift;
    const drumTex = (o.drumMat || M.drum).map;
    const drumMesh = add(
      new THREE.CylinderGeometry(R * 1.03, R * 1.08, drumH, 32, 1, false),
      o.drumMat || M.drum,
      0,
      hallH + drumH / 2,
      0,
    );
    drumMesh.material = drumMesh.material.clone();
    drumMesh.material.map = drumTex.clone();
    drumMesh.material.map.needsUpdate = true;
    drumMesh.material.map.repeat.set(Math.round(R * 1.4), 1);
    const dome = add(
      new THREE.SphereGeometry(R, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      M.lead,
      0,
      hallH + drumH - 0.05,
      0,
    );
    dome.scale.y = o.domeScaleY ?? 0.92;
    const topY = hallH + drumH + R * dome.scale.y;
    add(new THREE.CylinderGeometry(0.06, 0.1, 1.4, 6), M.gold, 0, topY + 0.6, 0, false);
    add(new THREE.SphereGeometry(0.2, 8, 6), M.gold, 0, topY + 1.0, 0, false);
    const crescent = add(new THREE.TorusGeometry(0.3, 0.06, 6, 14, Math.PI * 1.5), M.gold, 0, topY + 1.55, 0, false);
    crescent.rotation.z = Math.PI * 0.75;

    // Courtyard with arcade domes and a fountain
    if (o.courtD) {
      const cw = o.courtW ?? hallW;
      const cd = o.courtD;
      const cz = hallD / 2 + cd / 2;
      add(new THREE.BoxGeometry(cw + 1, 3, cd + 1), wall, 0, -1.3, cz, false);
      add(new THREE.BoxGeometry(cw, 2.0, 0.7), wall, 0, 1.0, cz + cd / 2 - 0.35);
      add(new THREE.BoxGeometry(0.7, 2.0, cd), wall, -cw / 2 + 0.35, 1.0, cz);
      add(new THREE.BoxGeometry(0.7, 2.0, cd), wall, cw / 2 - 0.35, 1.0, cz);
      add(new THREE.BoxGeometry(cw - 1.4, 0.18, cd - 1.4), M.stone, 0, 0.1, cz, false);
      const domeGeo = new THREE.SphereGeometry(0.78, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
      const nx = Math.max(3, Math.floor(cw / 2.2));
      for (let i = 0; i < nx; i += 1) {
        const x = -cw / 2 + 1.1 + (i * (cw - 2.2)) / (nx - 1);
        add(domeGeo, M.lead, x, 2.0, cz + cd / 2 - 1.1, false);
        add(domeGeo, M.lead, x, 2.0, hallD / 2 + 1.1, false);
      }
      const nz = Math.max(2, Math.floor(cd / 2.2) - 1);
      for (let i = 1; i <= nz; i += 1) {
        const z = hallD / 2 + 1.1 + (i * (cd - 2.2)) / (nz + 1);
        add(domeGeo, M.lead, -cw / 2 + 1.1, 2.0, z, false);
        add(domeGeo, M.lead, cw / 2 - 1.1, 2.0, z, false);
      }
      add(new THREE.CylinderGeometry(1.1, 1.1, 1.1, 8), wall, 0, 0.55, cz);
      add(new THREE.SphereGeometry(1.15, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), M.lead, 0, 1.1, cz);
    }

    (o.minarets || []).forEach((mn) => {
      const minaret = this.buildMinaret(mn.h, mn.b, mn.r ?? 0.42, mn.mat || wall);
      minaret.position.set(mn.x, 0, mn.z);
      g.add(minaret);
    });

    g.userData.topY = topY;
    return g;
  }

  buildHistoricPeninsula() {
    const M = this.mosqueMaterials();
    const place = (group, [x, z], yaw) => {
      group.position.set(x, terrainHeight(x, z), z);
      group.rotation.y = yaw;
      this.scene.add(group);
      return group;
    };

    // Süleymaniye: two semi-domes on the axis, flanking small domes, four minarets at the courtyard corners
    place(
      this.buildMosque({
        domeR: 5.2,
        hallW: 16,
        hallD: 15,
        hallH: 6.8,
        semi: [0, Math.PI],
        sideDomes: 4,
        courtD: 13,
        courtW: 16,
        minarets: [
          { x: -8.3, z: 7.9, h: 21, b: 3 },
          { x: 8.3, z: 7.9, h: 21, b: 3 },
          { x: -8.3, z: 20.6, h: 17, b: 2 },
          { x: 8.3, z: 20.6, h: 17, b: 2 },
        ],
      }),
      SITE.suleymaniye,
      Math.PI - 0.35,
    );

    // Sultan Ahmed (Blue Mosque): four semi-domes with exedrae and six minarets
    place(
      this.buildMosque({
        domeR: 5.0,
        hallW: 16,
        hallH: 6.5,
        semi: [0, Math.PI / 2, Math.PI, -Math.PI / 2],
        exedra: true,
        courtD: 14,
        courtW: 16,
        minarets: [
          { x: -8.8, z: -8.8, h: 20, b: 3 },
          { x: 8.8, z: -8.8, h: 20, b: 3 },
          { x: -8.8, z: 8.8, h: 20, b: 3 },
          { x: 8.8, z: 8.8, h: 20, b: 3 },
          { x: -8.8, z: 22.4, h: 17, b: 2 },
          { x: 8.8, z: 22.4, h: 17, b: 2 },
        ],
      }),
      SITE.sultanAhmed,
      -2.4,
    );

    // Hagia Sophia: wide shallow dome on a ribbed drum, two semi-domes, buttresses, four mismatched minarets
    place(
      this.buildMosque({
        domeR: 5.6,
        domeScaleY: 0.62,
        drumH: 1.0,
        drumMat: M.pinkDrum,
        hallW: 15,
        hallD: 19,
        hallH: 7.6,
        semi: [0, Math.PI],
        semiScale: 0.86,
        exedra: true,
        buttress: true,
        wallMat: M.pink,
        minarets: [
          { x: -9.6, z: -10.6, h: 16, b: 2, r: 0.5, mat: M.brick },
          { x: 9.6, z: -10.6, h: 15, b: 1, r: 0.55, mat: M.brick },
          { x: -9.6, z: 10.6, h: 17, b: 2, mat: M.stone },
          { x: 9.6, z: 10.6, h: 17, b: 2, mat: M.stone },
        ],
      }),
      SITE.hagiaSophia,
      Math.PI / 2,
    );

    // Yeni Cami at Eminönü: four semi-domes, two minarets beside the courtyard
    place(
      this.buildMosque({
        domeR: 4.0,
        hallW: 12.5,
        hallH: 5.6,
        semi: [0, Math.PI / 2, Math.PI, -Math.PI / 2],
        exedra: true,
        courtD: 11,
        courtW: 12.5,
        minarets: [
          { x: -6.9, z: 6.6, h: 16, b: 3, r: 0.38 },
          { x: 6.9, z: 6.6, h: 16, b: 3, r: 0.38 },
        ],
      }),
      SITE.yeniCami,
      Math.PI + 0.2,
    );

    // Grand Bazaar (Kapalıçarşı): low stone block under a grid of small lead domes
    const bazaar = new THREE.Group();
    const bz = new THREE.Mesh(new THREE.BoxGeometry(26, 5, 14), M.stone);
    bz.position.y = 0.5;
    bz.castShadow = true;
    bz.receiveShadow = true;
    bazaar.add(bz);
    const smallDome = new THREE.SphereGeometry(1.15, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    const domes = new THREE.InstancedMesh(smallDome, M.lead, 40);
    const m4 = new THREE.Matrix4();
    let k = 0;
    for (let i = 0; i < 10; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        m4.makeTranslation(-11.7 + i * 2.6, 3.0, -4.8 + j * 3.2);
        domes.setMatrixAt(k, m4);
        k += 1;
      }
    }
    domes.castShadow = true;
    bazaar.add(domes);
    place(bazaar, SITE.bazaar, 0.15);

    // Spice Bazaar (Mısır Çarşısı) next to Yeni Cami
    const spice = new THREE.Group();
    const sb = new THREE.Mesh(new THREE.BoxGeometry(20, 5.4, 5), M.stone);
    sb.position.y = 0.6;
    sb.castShadow = true;
    spice.add(sb);
    for (let i = 0; i < 7; i += 1) {
      const d = new THREE.Mesh(smallDome, M.lead);
      d.position.set(-8.4 + i * 2.8, 3.3, 0);
      spice.add(d);
    }
    place(spice, SITE.spice, 0.1);

    // Topkapı walls and the Tower of Justice at the tip of the peninsula
    const topkapi = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.4, 9, 2.4), M.stone);
    tower.position.y = 4;
    tower.castShadow = true;
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.6, 8), M.lead);
    spire.position.y = 10.3;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(12, 3.2, 6), M.stone);
    hall.position.set(-4, 1.1, 2);
    hall.castShadow = true;
    const hallRoof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.4, 6.6), M.lead);
    hallRoof.position.set(-4, 2.9, 2);
    topkapi.add(tower, spire, hall, hallRoof);
    place(topkapi, [-12, 52], 0.4);
  }

  buildEminonuPromenade() {
    const lanternGlow = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb703,
      emissiveIntensity: 0.25,
      roughness: 0.2,
    });
    this.litMaterials.push(lanternGlow);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x2a3448, metalness: 0.5, roughness: 0.45 });

    [-35, -25, -20].forEach((lx) => {
      const lz = ghCenterZ(lx) + ghHalfWidth(lx) + 1.4;
      const lamp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.2, 8), poleMat);
      pole.position.y = 1.6;
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), lanternGlow);
      globe.position.y = 3.3;
      lamp.add(pole, globe);
      lamp.position.set(lx, terrainHeight(lx, lz), lz);
      this.scene.add(lamp);
    });

    // Eminönü ferry pier on piles with a green and cream hall
    const pier = new THREE.Group();
    const deckMat = new THREE.MeshStandardMaterial({ map: this.textures.wood, roughness: 0.8 });
    const hallMat = new THREE.MeshStandardMaterial({ color: 0xf1ead9, roughness: 0.7 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x3e7a5a, roughness: 0.6 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x8c99ab, roughness: 0.5, metalness: 0.3 });
    const platform = new THREE.Mesh(new THREE.BoxGeometry(13, 0.45, 5.5), deckMat);
    platform.position.y = 1.15;
    platform.receiveShadow = true;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(10, 2.6, 3.4), hallMat);
    hall.position.y = 2.65;
    hall.castShadow = true;
    const band = new THREE.Mesh(new THREE.BoxGeometry(10.1, 0.5, 3.5), trimMat);
    band.position.y = 3.7;
    const roof = new THREE.Mesh(gableRoofGeometry(), roofMat);
    roof.scale.set(4.2, 1.5, 11);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 3.95;
    roof.castShadow = true;
    pier.add(platform, hall, band, roof);
    for (let i = 0; i < 6; i += 1) {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 2.2, 6), trimMat);
      pile.position.set(-5.5 + i * 2.2, 0.1, 2.4);
      pier.add(pile);
    }
    pier.position.set(-5, 0, ghCenterZ(-5) + ghHalfWidth(-5) - 3.6);
    this.scene.add(pier);

    // Red Simit Cart with spoked wheels, brass frame & sesame simits
    const cart = new THREE.Group();
    const redMat = new THREE.MeshStandardMaterial({ color: GDG.red, roughness: 0.42, metalness: 0.1 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.72, roughness: 0.28 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
    });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.85, 1.0), redMat);
    body.position.y = 1.0;
    body.castShadow = true;
    const vitrine = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.9, 0.9), glassMat);
    vitrine.position.y = 1.88;
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.8, 12, 1, false, 0, Math.PI), redMat);
    canopy.rotation.z = Math.PI / 2;
    canopy.rotation.x = Math.PI / 2;
    canopy.scale.set(1, 1, 0.42);
    canopy.position.y = 2.35;
    cart.add(body, vitrine, canopy);
    [
      [-0.76, -0.43],
      [0.76, -0.43],
      [-0.76, 0.43],
      [0.76, 0.43],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 6), brassMat);
      post.position.set(px, 1.88, pz);
      cart.add(post);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 8, 16), brassMat);
      wheel.position.set(px * 0.8, 0.32, pz * 1.15);
      cart.add(wheel);
    });
    const simitMat = new THREE.MeshStandardMaterial({ color: 0xd9923b, roughness: 0.78 });
    for (let sx = -0.45; sx <= 0.45; sx += 0.3) {
      for (let sy = 0; sy < 3; sy += 1) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.048, 8, 14), simitMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(sx, 1.54 + sy * 0.11, 0);
        cart.add(ring);
      }
    }
    cart.scale.setScalar(1.25);
    cart.position.set(SITE.cart[0], terrainHeight(...SITE.cart), SITE.cart[1]);
    cart.rotation.y = 0.9;
    this.scene.add(cart);

    // Tuxedo street cat on the quay edge
    const cat = new THREE.Group();
    const darkFur = new THREE.MeshStandardMaterial({ color: 0x1b2438, roughness: 0.82 });
    const whiteFur = new THREE.MeshStandardMaterial({ color: 0xf9fafc, roughness: 0.8 });
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.35, 8, 12), darkFur);
    torso.position.y = 0.42;
    torso.castShadow = true;
    const bib = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 10), whiteFur);
    bib.position.set(0, 0.42, 0.14);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), darkFur);
    head.position.set(0, 0.86, 0.05);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.2, 6), darkFur);
    earL.position.set(-0.14, 1.1, 0.05);
    earL.rotation.z = 0.18;
    const earR = earL.clone();
    earR.position.x = 0.14;
    earR.rotation.z = -0.18;
    const tailCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.18, -0.2),
      new THREE.Vector3(0.2, 0.22, -0.52),
      new THREE.Vector3(0.28, 0.56, -0.44),
    );
    const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 14, 0.045, 6, false), darkFur);
    cat.add(torso, bib, head, earL, earR, tail);
    cat.scale.setScalar(1.3);
    const catX = SITE.cart[0] + 2.4;
    const catZ = SITE.cart[1] - 1.6;
    cat.position.set(catX, terrainHeight(catX, catZ), catZ);
    cat.rotation.y = 1.2;
    this.scene.add(cat);
  }

  /* ---------- Galata Bridge: long, low, two levels, tram on top, fishermen along the rails ---------- */
  buildGalataBridge() {
    const bridge = new THREE.Group();
    const L = 68;
    const W = 9;
    const deckY = 3.0;
    const gap = 5.5;
    const asphalt = new THREE.MeshStandardMaterial({ color: 0x6f6c68, roughness: 0.85 });
    const walkMat = new THREE.MeshStandardMaterial({ color: 0xc9c0ae, roughness: 0.8 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x5d6f86, metalness: 0.5, roughness: 0.45 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xb9c2cc, metalness: 0.8, roughness: 0.3 });
    const cafeWall = new THREE.MeshStandardMaterial({ color: 0xece4d3, roughness: 0.7 });
    const cafeGlow = new THREE.MeshStandardMaterial({
      color: 0xffe4a0,
      emissive: 0xffb703,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    this.litMaterials.push(cafeGlow);
    const leadMat = this.mosqueMaterials().lead;
    const add = (geo, mat, x, y, z, cast = false) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      bridge.add(m);
      return m;
    };

    // Upper deck: roadway, sidewalks and the T1 tram tracks in the middle
    add(new THREE.BoxGeometry(W, 0.6, L), steelMat, 0, deckY - 0.3, 0, true);
    add(new THREE.BoxGeometry(W - 3.4, 0.06, L), asphalt, 0, deckY + 0.03, 0);
    [-1, 1].forEach((s) => add(new THREE.BoxGeometry(1.6, 0.16, L), walkMat, s * (W / 2 - 0.8), deckY + 0.08, 0));
    [-1.25, -0.55, 0.55, 1.25].forEach((rx) => add(new THREE.BoxGeometry(0.08, 0.06, L), railMat, rx, deckY + 0.09, 0));

    // Lower level: restaurant galleries under the deck on both sides, open over the bascule span
    add(new THREE.BoxGeometry(W - 0.4, 0.3, L), steelMat, 0, 0.75, 0);
    [-1, 1].forEach((s) => {
      [-1, 1].forEach((half) => {
        const len = L / 2 - gap - 1;
        const zc = half * (gap + len / 2);
        add(new THREE.BoxGeometry(2.2, 1.55, len), cafeWall, s * (W / 2 - 1.3), 1.68, zc);
        add(new THREE.BoxGeometry(0.12, 0.7, len - 0.6), cafeGlow, s * (W / 2 - 0.15), 1.8, zc);
        const awning = add(
          new THREE.BoxGeometry(1.1, 0.06, len),
          new THREE.MeshStandardMaterial({ color: 0xc8553d }),
          s * (W / 2 + 0.2),
          2.45,
          zc,
        );
        awning.rotation.z = s * -0.35;
      });
    });

    // Piers and pontoons
    for (let z = -L / 2 + 4; z <= L / 2 - 4; z += 7.5) {
      if (Math.abs(z) < gap) continue;
      [-3, 3].forEach((px) => add(new THREE.CylinderGeometry(0.45, 0.55, 2.6, 10), steelMat, px, -0.4, z));
    }

    // Bascule pavilions at the four corners of the opening span
    [-1, 1].forEach((sx) => {
      [-1, 1].forEach((sz) => {
        add(new THREE.BoxGeometry(1.9, 2.4, 1.9), cafeWall, sx * (W / 2 - 1.0), deckY + 1.2, sz * (gap + 1), true);
        const cap = add(new THREE.ConeGeometry(1.5, 1.3, 4), leadMat, sx * (W / 2 - 1.0), deckY + 3.05, sz * (gap + 1));
        cap.rotation.y = Math.PI / 4;
      });
    });

    // Railings with balusters
    [-1, 1].forEach((s) => add(new THREE.BoxGeometry(0.1, 0.08, L), railMat, s * (W / 2 - 0.05), deckY + 1.0, 0));
    const balusterCount = Math.floor(L / 0.9);
    const balusters = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.9, 0.06), steelMat, balusterCount * 2);
    const m4 = new THREE.Matrix4();
    let bi = 0;
    [-1, 1].forEach((s) => {
      for (let i = 0; i < balusterCount; i += 1) {
        m4.makeTranslation(s * (W / 2 - 0.05), deckY + 0.55, -L / 2 + 0.45 + i * 0.9);
        balusters.setMatrixAt(bi, m4);
        bi += 1;
      }
    });
    bridge.add(balusters);

    // Lamp posts and tram catenary poles
    const lampGlow = new THREE.MeshStandardMaterial({
      color: 0xfff0c2,
      emissive: 0xffc04d,
      emissiveIntensity: 0.25,
      roughness: 0.2,
    });
    this.litMaterials.push(lampGlow);
    for (let z = -L / 2 + 3; z <= L / 2 - 3; z += 6) {
      [-1, 1].forEach((s) => {
        add(new THREE.CylinderGeometry(0.06, 0.09, 3.0, 6), steelMat, s * (W / 2 - 0.35), deckY + 1.5, z);
        add(new THREE.SphereGeometry(0.22, 10, 8), lampGlow, s * (W / 2 - 0.35), deckY + 3.1, z);
      });
      add(new THREE.CylinderGeometry(0.06, 0.07, 3.6, 6), steelMat, 0, deckY + 1.8, z);
      add(new THREE.BoxGeometry(3.4, 0.07, 0.07), steelMat, 0, deckY + 3.4, z);
    }
    [-0.9, 0.9].forEach((wx) => add(new THREE.BoxGeometry(0.03, 0.03, L), steelMat, wx, deckY + 3.3, 0));

    // Fishermen with rods leaning over both rails, lines dropping to the water
    const jackets = [0x2d3e5c, 0x8b3a2e, 0x4f5a3b, 0x5b4a3a, 0x37474f, 0x7a2f3b, 0x2f4f6f];
    const fishers = [];
    const rand = mulberry32(77);
    [-1, 1].forEach((s) => {
      for (let z = -L / 2 + 2; z <= L / 2 - 2; z += 1.1 + rand() * 0.9) {
        if (Math.abs(z) < gap + 2.2) continue;
        if (Math.abs(((z + L / 2 - 3) % 6) - 0) < 0.4) continue;
        fishers.push({ s, z, c: jackets[Math.floor(rand() * jackets.length)], lean: 0.85 + rand() * 0.25 });
      }
    });
    const bodyMesh = new THREE.InstancedMesh(
      new THREE.CapsuleGeometry(0.2, 0.55, 4, 8),
      new THREE.MeshStandardMaterial({ roughness: 0.8 }),
      fishers.length,
    );
    const headMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.15, 8, 6),
      new THREE.MeshStandardMaterial({ color: 0xc99a74, roughness: 0.8 }),
      fishers.length,
    );
    const rodMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.015, 0.03, 3.4, 4).translate(0, 1.7, 0),
      new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.6 }),
      fishers.length,
    );
    const linePts = [];
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const one = new THREE.Vector3(1, 1, 1);
    fishers.forEach((f, i) => {
      const bx = f.s * (W / 2 - 0.55);
      m4.compose(pos.set(bx, deckY + 0.62, f.z), q.identity(), one);
      bodyMesh.setMatrixAt(i, m4);
      bodyMesh.setColorAt(i, new THREE.Color(f.c));
      m4.compose(pos.set(bx, deckY + 1.18, f.z), q.identity(), one);
      headMesh.setMatrixAt(i, m4);
      q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -f.s * f.lean);
      const rx = f.s * (W / 2 - 0.2);
      m4.compose(pos.set(rx, deckY + 0.95, f.z), q, one);
      rodMesh.setMatrixAt(i, m4);
      const tipX = rx + f.s * Math.sin(f.lean) * 3.4;
      const tipY = deckY + 0.95 + Math.cos(f.lean) * 3.4;
      linePts.push(tipX, tipY, f.z, tipX, 0.05, f.z);
    });
    bodyMesh.instanceColor.needsUpdate = true;
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
    const lines = new THREE.LineSegments(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0xf4f4f4, transparent: true, opacity: 0.55 }),
    );
    bridge.add(bodyMesh, headMesh, rodMesh, lines);

    // A modern T1 tram crossing
    const tram = new THREE.Group();
    const tramBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 1.5, 9),
      new THREE.MeshStandardMaterial({ color: 0xf3f3f0, roughness: 0.4 }),
    );
    tramBody.position.y = 0.9;
    tramBody.castShadow = true;
    const tramBand = new THREE.Mesh(
      new THREE.BoxGeometry(1.54, 0.5, 9.02),
      new THREE.MeshStandardMaterial({ color: 0xc8202f, roughness: 0.4 }),
    );
    tramBand.position.y = 0.55;
    const tramWin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.45, 8.4), cafeGlow);
    tramWin.position.y = 1.25;
    tram.add(tramBody, tramBand, tramWin);
    tram.position.set(0.9, deckY + 0.1, 16);
    bridge.add(tram);

    bridge.position.set(SITE.bridgeX, 0, 2);
    this.scene.add(bridge);

    // Stop 2: token cubes and attention arcs float above the northern half of the bridge
    const tokenColors = [GDG.blue, GDG.yellow, GDG.red, GDG.green, GDG.sky];
    const tz = (i) => -24 + i * 3.2;
    const ty = 8.6;
    for (let i = 0; i < 5; i += 1) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: tokenColors[i],
        roughness: 0.22,
        clearcoat: 0.6,
        emissive: tokenColors[i],
        emissiveIntensity: 0.2,
      });
      const cube = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 1.6), mat);
      cube.position.set(SITE.bridgeX, ty, tz(i));
      cube.castShadow = true;
      this.tokenGroup.add(cube);
      this.tokenBlocks.push({ mesh: cube, baseY: ty, idx: i });
    }
    [
      [0, 2],
      [1, 3],
      [0, 4],
      [2, 3],
    ].forEach(([a, b], idx) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(SITE.bridgeX, ty + 0.7, tz(a)),
        new THREE.Vector3(SITE.bridgeX, ty + 3.4 + (idx % 2) * 1.4, (tz(a) + tz(b)) * 0.5),
        new THREE.Vector3(SITE.bridgeX, ty + 0.7, tz(b)),
      );
      this.tokenGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 28, 0.09, 8, false),
          new THREE.MeshStandardMaterial({
            color: idx % 2 === 0 ? GDG.blue : GDG.yellow,
            emissive: idx % 2 === 0 ? GDG.blue : GDG.yellow,
            emissiveIntensity: 0.45,
          }),
        ),
      );
    });
  }

  buildFerry() {
    const f = new THREE.Group();
    const hullShape = new THREE.Shape();
    hullShape.moveTo(0, 5.2);
    hullShape.quadraticCurveTo(2.0, 3.2, 1.9, -3.4);
    hullShape.quadraticCurveTo(1.7, -5.0, 0, -5.2);
    hullShape.quadraticCurveTo(-1.7, -5.0, -1.9, -3.4);
    hullShape.quadraticCurveTo(-2.0, 3.2, 0, 5.2);
    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 1.15,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 3,
    });
    hullGeo.rotateX(Math.PI / 2);
    const hull = new THREE.Mesh(hullGeo, new THREE.MeshStandardMaterial({ color: 0xfafbfc, roughness: 0.35 }));
    hull.position.y = 1.25;
    hull.castShadow = true;

    const deck = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.75, 0.16, 16),
      new THREE.MeshStandardMaterial({ map: this.textures.wood, roughness: 0.7 }),
    );
    deck.scale.set(1.0, 1.0, 2.55);
    deck.position.y = 1.35;

    const salon = new THREE.Mesh(
      new THREE.BoxGeometry(2.65, 1.45, 5.6),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }),
    );
    salon.position.set(0, 2.15, -0.35);
    salon.castShadow = true;

    const winMat = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb703,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    });
    this.litMaterials.push(winMat);
    for (let wz = -2.4; wz <= 1.8; wz += 0.84) {
      const wPane = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.54, 0.56), winMat);
      wPane.position.set(0, 2.22, wz);
      f.add(wPane);
    }

    const bridgeCabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.95, 2.4),
      new THREE.MeshStandardMaterial({ color: 0xf4f6f9, roughness: 0.35 }),
    );
    bridgeCabin.position.set(0, 3.35, 0.8);
    bridgeCabin.castShadow = true;

    const funnel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.5, 2.1, 16),
      new THREE.MeshStandardMaterial({ color: GDG.yellow, roughness: 0.4 }),
    );
    funnel.position.set(0, 3.9, -1.25);
    funnel.castShadow = true;
    const funnelBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.44, 0.38, 16),
      new THREE.MeshStandardMaterial({ color: GDG.navy, roughness: 0.45 }),
    );
    funnelBand.position.set(0, 4.78, -1.25);

    const puffMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, roughness: 1 });
    for (let p = 0; p < 4; p += 1) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), puffMat.clone());
      puff.position.set(0, 5.2 + p * 0.65, -1.25 - p * 0.35);
      f.add(puff);
      this.ferryPuffs.push({ mesh: puff, phase: p * 0.25 });
    }

    const lifeMat = new THREE.MeshStandardMaterial({ color: 0xea4335, roughness: 0.45 });
    [-1.4, 1.4].forEach((lx) => {
      const lb = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.75, 6, 10), lifeMat);
      lb.rotation.x = Math.PI / 2;
      lb.position.set(lx, 3.15, -1.2);
      f.add(lb);
    });
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.6, 8),
      new THREE.MeshStandardMaterial({ color: 0xffffff }),
    );
    pole.position.set(0, 2.1, -4.6);
    const flag = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.52, 0.82),
      new THREE.MeshStandardMaterial({ color: GDG.flagRed }),
    );
    flag.position.set(0, 2.6, -5.0);

    const wake = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.6, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    );
    wake.rotation.x = -Math.PI / 2;
    wake.scale.set(1.0, 2.35, 1.0);
    wake.position.y = 0.08;

    f.add(hull, deck, salon, bridgeCabin, funnel, funnelBand, pole, flag, wake);
    this.ferryRoute = { cx: 30, cz: 6, ax: 19, az: 4.5 };
    f.position.set(this.ferryRoute.cx, 0.05, this.ferryRoute.cz);
    this.ferry = f;
    this.scene.add(f);
  }

  buildMaidensTower() {
    const k = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ map: this.textures.stone, color: 0xd8cbb2, roughness: 0.82 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.65 });
    const leadMat = this.mosqueMaterials().lead;

    const islet = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 5.2, 1.6, 14), stoneMat);
    islet.position.y = 0.4;
    islet.receiveShadow = true;
    const surf = new THREE.Mesh(
      new THREE.RingGeometry(5.0, 5.8, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.36, side: THREE.DoubleSide }),
    );
    surf.rotation.x = -Math.PI / 2;
    surf.position.y = 0.07;
    const quay = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.8, 0.45, 14), whiteMat);
    quay.position.y = 1.35;
    const hall = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.2, 3.2), whiteMat);
    hall.position.set(-0.6, 2.6, 0);
    hall.castShadow = true;
    const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.1, 4), leadMat);
    hallRoof.rotation.y = Math.PI / 4;
    hallRoof.position.set(-0.6, 4.25, 0);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.8, 5.4, 1.8), whiteMat);
    tower.position.set(1.0, 4.2, 0);
    tower.castShadow = true;
    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.2, 0.35, 14), stoneMat);
    balcony.position.set(1.0, 7.0, 0);
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb703,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    this.litMaterials.push(lanternMat);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.1, 14), lanternMat);
    lantern.position.set(1.0, 7.7, 0);
    this.lighthouseBeam = new THREE.Mesh(
      new THREE.ConeGeometry(2.4, 14, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe49e,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.lighthouseBeam.rotation.z = Math.PI / 2;
    this.lighthouseBeam.position.set(1.0, 7.75, 0);
    const cupola = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.9, 14), leadMat);
    cupola.position.set(1.0, 9.2, 0);
    k.add(islet, surf, quay, hall, hallRoof, tower, balcony, lantern, this.lighthouseBeam, cupola);
    k.position.set(SITE.maiden[0], 0, SITE.maiden[1]);
    this.scene.add(k);
  }

  buildGalataTower() {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: this.textures.stone,
      color: 0xd9ccb2,
      bumpMap: this.textures.stone,
      bumpScale: 0.12,
      roughness: 0.85,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xeee6d4, roughness: 0.72 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x5a6478, roughness: 0.55, metalness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b84c, metalness: 0.78, roughness: 0.25 });
    const winMat = new THREE.MeshStandardMaterial({
      color: 0x3f4654,
      emissive: 0xffb703,
      emissiveIntensity: 0.4,
      roughness: 0.3,
    });
    this.litMaterials.push(winMat);
    const add = (geo, mat, y, cast = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.y = y;
      m.castShadow = cast;
      m.receiveShadow = true;
      g.add(m);
      return m;
    };
    add(new THREE.CylinderGeometry(3.1, 3.4, 3.2, 28), stoneMat, 0.1);
    add(new THREE.CylinderGeometry(2.45, 2.75, 10.6, 28), stoneMat, 1.5 + 5.3);
    [4.4, 8.6].forEach((ry) => {
      const band = add(new THREE.TorusGeometry(2.62 - ry * 0.02, 0.1, 6, 32), trimMat, ry, false);
      band.rotation.x = Math.PI / 2;
    });
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.2), winMat);
      slit.position.set(Math.cos(a) * 2.55, 6.5 + (i % 2) * 2.4, Math.sin(a) * 2.55);
      g.add(slit);
    }
    add(new THREE.CylinderGeometry(2.95, 2.45, 0.8, 28), trimMat, 12.4);
    add(new THREE.CylinderGeometry(2.95, 2.95, 0.5, 28, 1, true), trimMat, 13.05, false);
    add(new THREE.CylinderGeometry(2.25, 2.25, 2.3, 28), stoneMat, 13.95);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const arch = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.6, 4, 8), winMat);
      arch.position.set(Math.cos(a) * 2.22, 13.95, Math.sin(a) * 2.22);
      g.add(arch);
    }
    add(new THREE.CylinderGeometry(2.5, 2.3, 0.4, 28), trimMat, 15.2);
    add(new THREE.ConeGeometry(2.45, 5.6, 28), slateMat, 15.4 + 2.8);
    add(new THREE.CylinderGeometry(0.05, 0.1, 1.4, 8), goldMat, 21.2 + 0.1, false);
    add(new THREE.SphereGeometry(0.2, 10, 8), goldMat, 21.4, false);
    g.position.set(SITE.galataTower[0], GALATA_BASE, SITE.galataTower[1]);
    this.scene.add(g);
  }

  /* ---------- Cumba house street with the nostalgic red tram, running down to the Golden Horn ---------- */
  buildTramStreet() {
    const S = SITE.street;
    const rand = mulberry32(31);
    const palette = [0xe8b04f, 0xd9785a, 0x86b6cf, 0x8db574, 0xf1e2c4, 0x7d9bd6, 0xe7a2a0, 0xc79a6e, 0xe9d48a];
    const roofMat = new THREE.MeshStandardMaterial({ map: this.textures.roof, color: 0xc4653f, roughness: 0.8 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.7 });
    const winMat = this.addNightMaterial(
      new THREE.MeshStandardMaterial({ color: 0x5b6676, emissive: 0xffc46b, emissiveIntensity: 0, roughness: 0.3 }),
      1.2,
    );
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x5a3b28, roughness: 0.7 });
    const roofGeo = gableRoofGeometry();

    const buildHouse = (w, d, h, color) => {
      const house = new THREE.Group();
      const wallMat = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
      const add = (geo, mat, x, y, z, cast = true) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(x, y, z);
        m.castShadow = cast;
        m.receiveShadow = true;
        house.add(m);
        return m;
      };
      add(new THREE.BoxGeometry(w, h + 2, d), wallMat, 0, h / 2 - 1, 0);
      add(new THREE.BoxGeometry(w + 0.2, 0.18, d + 0.2), trimMat, 0, h * 0.48, 0, false);
      // cumba: the closed timber bay window of the upper floor
      const cw = w * 0.62;
      add(new THREE.BoxGeometry(cw, h * 0.4, 0.8), wallMat, 0, h * 0.72, d / 2 + 0.4);
      add(new THREE.BoxGeometry(cw + 0.2, 0.14, 0.95), trimMat, 0, h * 0.52, d / 2 + 0.42, false);
      [-1, 0, 1].forEach((i) =>
        add(new THREE.BoxGeometry(cw * 0.24, h * 0.2, 0.06), winMat, i * cw * 0.31, h * 0.73, d / 2 + 0.82, false),
      );
      [-1, 1].forEach((i) =>
        add(new THREE.BoxGeometry(0.06, h * 0.18, 0.5), winMat, i * (cw / 2 + 0.03), h * 0.73, d / 2 + 0.4, false),
      );
      add(new THREE.BoxGeometry(0.9, 1.5, 0.08), doorMat, -w * 0.25, 0.75, d / 2 + 0.03, false);
      add(new THREE.BoxGeometry(0.8, 0.9, 0.06), winMat, w * 0.25, 1.2, d / 2 + 0.03, false);
      add(new THREE.BoxGeometry(w + 0.3, 0.2, d + 0.3), trimMat, 0, h + 0.05, 0, false);
      const roof = add(roofGeo, roofMat, 0, h + 0.12, 0);
      roof.rotation.y = Math.PI / 2;
      roof.scale.set(d + 1.4, 1.6, w + 0.5);
      return house;
    };

    [-1, 1].forEach((side) => {
      let z = S.z0 + 2.5;
      while (z < S.z1 - 3) {
        const w = 3.8 + rand() * 1.3;
        const d = 4.5;
        const h = 4.0 + rand() * 2.0;
        const zc = z + w / 2;
        const house = buildHouse(w, d, h, palette[Math.floor(rand() * palette.length)]);
        house.position.set(S.x + side * (6.3 + d / 2), streetHeight(zc) - 0.1, zc);
        house.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        this.scene.add(house);
        z += w + 0.12;
      }
    });

    // Cobbled street surface following the slope
    const len = Math.hypot(S.z1 - S.z0, streetHeight(S.z1) - streetHeight(S.z0));
    const slope = (streetHeight(S.z1) - streetHeight(S.z0)) / (S.z1 - S.z0);
    const cobbleTex = this.textures.cobble.clone();
    cobbleTex.needsUpdate = true;
    cobbleTex.repeat.set(3, len / 3);
    const street = new THREE.Mesh(
      new THREE.PlaneGeometry(11.6, len),
      new THREE.MeshStandardMaterial({ map: cobbleTex, color: 0xd8d0c2, roughness: 0.9 }),
    );
    street.rotation.x = -Math.PI / 2 - Math.atan(slope);
    const zMid = (S.z0 + S.z1) / 2;
    street.position.set(S.x, streetHeight(zMid) + 0.06, zMid);
    street.receiveShadow = true;
    this.scene.add(street);

    const railMat = new THREE.MeshStandardMaterial({ color: 0xc9b98a, metalness: 0.75, roughness: 0.3 });
    [-0.7, 0.7].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, len), railMat);
      rail.rotation.x = -Math.atan(slope);
      rail.position.set(S.x + rx, streetHeight(zMid) + 0.12, zMid);
      this.scene.add(rail);
    });
    this.streetSlope = slope;

    const winMat2 = new THREE.MeshStandardMaterial({
      color: 0xffe6a6,
      emissive: 0xffb703,
      emissiveIntensity: 0.32,
      roughness: 0.2,
    });
    this.litMaterials.push(winMat2);
    const tram = new THREE.Group();
    const tramRed = new THREE.MeshStandardMaterial({ color: GDG.red, roughness: 0.32, metalness: 0.12 });
    const tramCream = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.4 });
    const tLower = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.2, 5.0), tramRed);
    tLower.position.y = 0.95;
    tLower.castShadow = true;
    const tUpper = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.95, 4.85), tramCream);
    tUpper.position.y = 2.0;
    const tWin = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.62, 4.2), winMat2);
    tWin.position.y = 2.0;
    const tRoof = new THREE.Mesh(new THREE.CapsuleGeometry(0.86, 3.5, 6, 12), tramCream);
    tRoof.rotation.x = Math.PI / 2;
    tRoof.scale.set(1.0, 1.0, 0.32);
    tRoof.position.y = 2.58;
    const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), winMat2);
    headlight.position.set(0, 1.0, 2.55);
    const panto = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 6, 4), railMat);
    panto.position.y = 3.1;
    tram.add(tLower, tUpper, tWin, tRoof, headlight, panto);
    tram.rotation.x = -Math.atan(slope);
    this.tram = tram;
    this.scene.add(tram);
  }

  buildUskudar() {
    // Mihrimah Sultan Mosque by the Üsküdar pier
    const mosque = this.buildMosque({
      domeR: 3.2,
      hallW: 9.5,
      hallH: 4.6,
      semi: [Math.PI, Math.PI / 2, -Math.PI / 2],
      minarets: [
        { x: -5.4, z: 5.0, h: 12.5, b: 1, r: 0.34 },
        { x: 5.4, z: 5.0, h: 12.5, b: 1, r: 0.34 },
      ],
    });
    mosque.position.set(SITE.mihrimah[0], terrainHeight(...SITE.mihrimah), SITE.mihrimah[1]);
    mosque.rotation.y = -Math.PI / 2;
    this.scene.add(mosque);

    // Çamlıca TV tower on the big Asian hill
    const cam = new THREE.Group();
    const concrete = new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.6 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x6d8fb0, metalness: 0.5, roughness: 0.25 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.2, 30, 12), concrete);
    shaft.position.y = 15;
    const pod = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 12), glass);
    pod.scale.y = 1.8;
    pod.position.y = 27;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.45, 14, 8), concrete);
    mast.position.y = 38;
    cam.add(shaft, pod, mast);
    cam.position.set(SITE.camlica[0], terrainHeight(...SITE.camlica) - 0.5, SITE.camlica[1]);
    this.scene.add(cam);
  }

  buildPromptGates() {
    const gates = new THREE.Group();
    const makeArch = (color, x) => {
      const a = new THREE.Group();
      const mat = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.25,
        clearcoat: 0.6,
        emissive: color,
        emissiveIntensity: 0.16,
      });
      const top = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.3, 12, 32, Math.PI), mat);
      top.position.y = 3.2;
      const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 3.2, 12), mat);
      pL.position.set(-2.7, 1.6, 0);
      const pR = pL.clone();
      pR.position.x = 2.7;
      a.add(top, pL, pR);
      a.position.set(x, 0, 0);
      a.rotation.y = Math.PI / 2;
      a.children.forEach((c) => {
        c.castShadow = true;
      });
      return a;
    };
    gates.add(makeArch(GDG.blue, 6.5));
    gates.add(makeArch(GDG.green, 0.5));
    const mediaRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.3, 0.24, 14, 36),
      new THREE.MeshPhysicalMaterial({
        color: GDG.yellow,
        roughness: 0.2,
        clearcoat: 0.8,
        emissive: GDG.yellow,
        emissiveIntensity: 0.28,
      }),
    );
    mediaRing.position.set(-5.5, 3.2, 0);
    mediaRing.rotation.y = Math.PI / 2;
    gates.add(mediaRing);
    gates.position.set(SITE.gates[0], terrainHeight(...SITE.gates), SITE.gates[1]);
    this.promptGatesGroup = gates;
    this.scene.add(gates);
  }

  buildRealPhotoPostcards() {
    // Framed Wikimedia Commons Istanbul photos (data/images) standing in the street and at Eminönü
    const loader = new THREE.TextureLoader();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x14213d, roughness: 0.45, metalness: 0.2 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.5 });
    const S = SITE.street;
    const sx = S.x - 4.4;
    const cards = [
      { file: "balik-ekmek.jpg", x: SITE.cart[0] + 1.6, z: SITE.cart[1] + 3.2, rotY: 2.43, w: 3.4, h: 2.3 },
      { file: "galata-kulesi.jpg", x: sx, z: -92, rotY: Math.PI - 0.55, w: 2.6, h: 3.5 },
      { file: "balat.jpg", x: sx, z: -80, rotY: Math.PI - 0.55, w: 3.6, h: 2.5 },
      { file: "nostaljik-tramvay.jpg", x: sx, z: -68, rotY: Math.PI - 0.55, w: 3.6, h: 2.5 },
    ];
    cards.forEach((c) => {
      const grp = new THREE.Group();
      const photoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
      loader.load(
        `/images/${c.file}`,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          photoMat.map = tex;
          photoMat.needsUpdate = true;
        },
        undefined,
        () => {
          loader.load(`../data/images/${c.file}`, (tex2) => {
            tex2.colorSpace = THREE.SRGBColorSpace;
            photoMat.map = tex2;
            photoMat.needsUpdate = true;
          });
        },
      );
      const border = new THREE.Mesh(new THREE.BoxGeometry(c.w + 0.36, c.h + 0.36, 0.2), frameMat);
      border.castShadow = true;
      const matBoard = new THREE.Mesh(new THREE.BoxGeometry(c.w + 0.16, c.h + 0.16, 0.22), postMat);
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(c.w, c.h), photoMat);
      photo.position.z = 0.12;
      const photoBack = photo.clone();
      photoBack.rotation.y = Math.PI;
      photoBack.position.z = -0.12;
      const legH = 1.4;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, legH + c.h * 0.5, 8), frameMat);
      leg.position.y = -(legH + c.h * 0.5) / 2;
      grp.add(border, matBoard, photo, photoBack, leg);
      const ground = c.file === "balik-ekmek.jpg" ? terrainHeight(c.x, c.z) : streetHeight(c.z);
      grp.position.set(c.x, ground + legH + c.h * 0.5, c.z);
      grp.rotation.y = c.rotY;
      this.scene.add(grp);
    });
  }

  buildUnitHypersphere() {
    const grp = new THREE.Group();
    const outerGlass = new THREE.Mesh(
      new THREE.SphereGeometry(5.2, 32, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0xdaf0ff,
        transparent: true,
        opacity: 0.16,
        roughness: 0.08,
        clearcoat: 1.0,
      }),
    );
    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(5.22, 2),
      new THREE.MeshBasicMaterial({ color: GDG.blue, wireframe: true, transparent: true, opacity: 0.28 }),
    );
    const equator = new THREE.Mesh(
      new THREE.TorusGeometry(5.24, 0.05, 8, 64),
      new THREE.MeshBasicMaterial({ color: GDG.sky, transparent: true, opacity: 0.6 }),
    );
    equator.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: GDG.blue, emissiveIntensity: 0.7 }),
    );
    const makeArrow = (color) => {
      const h = new THREE.Group();
      const mat = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.2,
        clearcoat: 0.8,
        emissive: color,
        emissiveIntensity: 0.35,
      });
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 4.3, 14), mat);
      shaft.position.y = 2.15;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.95, 14), mat);
      tip.position.y = 4.65;
      h.add(shaft, tip);
      return h;
    };
    this.vecArrowA = makeArrow(GDG.yellow);
    this.vecArrowB = makeArrow(GDG.blue);
    this.vecArrowA.rotation.z = 0.42;
    this.vecArrowB.rotation.z = 0.42 - this.vecCurrentAngle;
    this.spherePulseRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.3, 0.09, 10, 64),
      new THREE.MeshBasicMaterial({ color: GDG.green, transparent: true, opacity: 0 }),
    );
    this.spherePulseRing.rotation.x = Math.PI / 2;
    grp.add(outerGlass, wire, equator, core, this.vecArrowA, this.vecArrowB, this.spherePulseRing);
    grp.position.set(...SITE.sphere);
    this.unitSphereGroup = grp;
    this.scene.add(grp);
  }

  buildMatryoshkaSanctuary() {
    const [mx, mz] = SITE.matryoshka;
    const root = new THREE.Group();
    this.matryoshkaGroup = root;
    this.scene.add(root);
    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(10.5, 11.4, 1.6, 40),
      new THREE.MeshStandardMaterial({ map: this.textures.stone, color: 0x8e8a86, roughness: 0.7 }),
    );
    island.position.set(mx, 0.2, mz);
    island.receiveShadow = true;
    root.add(island);
    const rimGlow = new THREE.Mesh(
      new THREE.TorusGeometry(10.4, 0.14, 10, 48),
      new THREE.MeshStandardMaterial({ color: GDG.sky, emissive: GDG.sky, emissiveIntensity: 0.85 }),
    );
    rimGlow.rotation.x = Math.PI / 2;
    rimGlow.position.set(mx, 1.05, mz);
    root.add(rimGlow);

    [
      { dim: 768, x: -5.8, h: 11.5, r: 1.5, color: GDG.blue },
      { dim: 512, x: -1.9, h: 8.8, r: 1.28, color: GDG.green },
      { dim: 256, x: 1.9, h: 6.4, r: 1.08, color: GDG.yellow },
      { dim: 128, x: 5.6, h: 4.1, r: 0.88, color: GDG.red },
    ].forEach((s) => {
      const grp = new THREE.Group();
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: s.color,
        transparent: true,
        opacity: s.dim === 256 ? 0.78 : 0.42,
        roughness: 0.1,
        metalness: 0.1,
        clearcoat: 1.0,
        emissive: s.color,
        emissiveIntensity: s.dim === 256 ? 0.75 : 0.2,
      });
      const col = new THREE.Mesh(new THREE.CylinderGeometry(s.r * 0.86, s.r, s.h, 24), glassMat);
      col.position.y = s.h * 0.5;
      col.userData = { matryoshkaDim: s.dim };
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(s.r * 0.86, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
        glassMat,
      );
      dome.position.y = s.h;
      const core = new THREE.Mesh(
        new THREE.CylinderGeometry(s.r * 0.36, s.r * 0.42, s.h * 0.85, 16),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: s.color, emissiveIntensity: 0.9 }),
      );
      core.position.y = s.h * 0.46;
      const baseRing = new THREE.Mesh(
        new THREE.CylinderGeometry(s.r * 1.12, s.r * 1.18, 0.36, 20),
        new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.4 }),
      );
      baseRing.position.y = 0.18;
      grp.add(baseRing, col, dome, core);
      // Rotate the row square to the stop 9 camera (north-west of the island looking south-east).
      const a = 0.49;
      grp.position.set(mx + s.x * Math.cos(a), 1.0, mz - s.x * Math.sin(a));
      root.add(grp);
      this.matryoshkaTowers.set(s.dim, { group: grp, mat: glassMat });
    });
  }

  buildHybridRoundabout() {
    const r = new THREE.Group();
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(6.4, 6.8, 0.65, 32),
      new THREE.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.6 }),
    );
    plaza.position.y = 0.32;
    plaza.receiveShadow = true;
    r.add(plaza);
    [GDG.blue, GDG.red, GDG.yellow, GDG.green].forEach((c, idx) => {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(4.2, 0.34, 12, 32, Math.PI * 0.43),
        new THREE.MeshPhysicalMaterial({
          color: c,
          roughness: 0.2,
          clearcoat: 0.8,
          emissive: c,
          emissiveIntensity: 0.55,
        }),
      );
      arc.rotation.x = Math.PI / 2;
      arc.rotation.z = idx * (Math.PI / 2) + 0.1;
      arc.position.y = 0.92;
      r.add(arc);
    });
    this.routerHub = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.45, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.1,
        clearcoat: 1,
        emissive: GDG.sky,
        emissiveIntensity: 0.6,
      }),
    );
    this.routerHub.position.y = 2.6;
    r.add(this.routerHub);
    r.position.set(SITE.uskudarPlaza[0], terrainHeight(...SITE.uskudarPlaza), SITE.uskudarPlaza[1]);
    this.roundaboutGroup = r;
    this.scene.add(r);
  }

  /* ---------- 15 July Martyrs Bridge: two portal towers, deck, catenary main cables, vertical hangers ---------- */
  buildBosphorusBridge() {
    const B = B15;
    const b = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 0.35, roughness: 0.45 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x6a707a, roughness: 0.7 });
    const concrete = new THREE.MeshStandardMaterial({ color: 0xc9c4ba, map: this.textures.stone, roughness: 0.85 });
    const cableMat = new THREE.MeshStandardMaterial({
      color: 0xe8edf3,
      emissive: GDG.sky,
      emissiveIntensity: 0.2,
      metalness: 0.3,
      roughness: 0.4,
    });
    this.litMaterials.push(cableMat);
    const ledMat = new THREE.MeshStandardMaterial({ color: 0xb8d8ff, emissive: GDG.blue, emissiveIntensity: 0.2 });
    this.litMaterials.push(ledMat);
    const add = (geo, mat, x, y, z, cast = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      b.add(m);
      return m;
    };
    const L = 2 * (B.half + B.side) + 6;
    add(new THREE.BoxGeometry(L, 0.8, 5.0), deckMat, 0, B.deckY - 0.4, 0);
    add(new THREE.BoxGeometry(L, 0.14, 5.1), ledMat, 0, B.deckY - 0.75, 0, false);
    [-2.45, 2.45].forEach((z) => add(new THREE.BoxGeometry(L, 0.4, 0.08), steelMat, 0, B.deckY + 0.2, z, false));

    const topY = B.towerH + 0.3;
    [-B.half, B.half].forEach((tx) => {
      add(new THREE.BoxGeometry(4.5, 2.6, 8), concrete, tx, 0.2, 0);
      [-2.7, 2.7].forEach((tz) => {
        const leg = add(new THREE.BoxGeometry(1.1, B.towerH, 1.0), steelMat, tx, B.towerH / 2, tz);
        leg.scale.x = 1;
      });
      [B.deckY - 1.0, B.towerH * 0.62, B.towerH - 0.5].forEach((by) =>
        add(new THREE.BoxGeometry(1.0, 0.8, 6.4), steelMat, tx, by, 0),
      );
      [-2.7, 2.7].forEach((tz) => add(new THREE.BoxGeometry(1.5, 0.6, 1.4), steelMat, tx, topY, tz));
    });

    const sagY = B.deckY + 1.0;
    const cableY = (x) => sagY + (topY - sagY) * (x / B.half) ** 2;
    const sideCableY = (t) => topY + (B.deckY + 0.8 - topY) * t - 1.1 * Math.sin(Math.PI * t);
    const hangers = [];
    [-2.7, 2.7].forEach((cz) => {
      const main = [];
      for (let i = 0; i <= 40; i += 1) {
        const x = -B.half + (2 * B.half * i) / 40;
        main.push(new THREE.Vector3(x, cableY(x), cz));
      }
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(main), 80, 0.17, 6, false), cableMat, 0, 0, 0, false);
      [-1, 1].forEach((s) => {
        const pts = [];
        for (let i = 0; i <= 16; i += 1) {
          const t = i / 16;
          pts.push(new THREE.Vector3(s * (B.half + B.side * t), sideCableY(t), cz));
        }
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.15, 6, false), cableMat, 0, 0, 0, false);
        for (let x = 2.4; x < B.side - 1; x += 2.4) {
          const h = sideCableY(x / B.side) - B.deckY;
          if (h > 0.4) hangers.push([s * (B.half + x), h, cz]);
        }
      });
      for (let x = -B.half + 2.4; x < B.half - 1; x += 2.4) {
        const h = cableY(x) - B.deckY;
        if (h > 0.3) hangers.push([x, h, cz]);
      }
    });
    const hangerMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1, 4).translate(0, 0.5, 0),
      steelMat,
      hangers.length,
    );
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scl = new THREE.Vector3();
    hangers.forEach(([x, h, z], i) => {
      hangerMesh.setMatrixAt(i, m4.compose(pos.set(x, B.deckY, z), q, scl.set(1, h, 1)));
    });
    b.add(hangerMesh);

    // Anchorages and approach piers on land
    [-1, 1].forEach((s) => {
      const ax = s * (B.half + B.side);
      const ground = terrainHeight(B.cx + ax, B.z);
      add(new THREE.BoxGeometry(4.2, B.deckY + 1.2 - ground + 2, 7), concrete, ax, (B.deckY + 1.2 + ground - 2) / 2, 0);
      for (let x = B.half + 8; x < B.half + B.side - 3; x += 8) {
        const g = terrainHeight(B.cx + s * x, B.z);
        if (g > B.deckY - 1.5) continue;
        add(new THREE.CylinderGeometry(0.6, 0.7, B.deckY - g + 1, 10), concrete, s * x, (B.deckY + g - 1) / 2, 0);
      }
    });

    [
      { color: GDG.green, z: -1.8, duration: 850 },
      { color: GDG.sky, z: -0.9, duration: 1450 },
      { color: GDG.yellow, z: 0.0, duration: 1850 },
      { color: GDG.red, z: 0.9, duration: 2450 },
      { color: GDG.blue, z: 1.8, duration: 1180 },
    ].forEach((p) => {
      const pod = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.4, 2.0, 6, 12),
        new THREE.MeshPhysicalMaterial({
          color: p.color,
          roughness: 0.18,
          clearcoat: 1,
          emissive: p.color,
          emissiveIntensity: 0.85,
        }),
      );
      pod.rotation.z = Math.PI / 2;
      pod.position.set(RACE_X0, B.deckY + 0.46, p.z);
      b.add(pod);
      this.racePods.push({ mesh: pod, duration: p.duration });
    });

    b.position.set(B.cx, 0, B.z);
    this.scene.add(b);
  }

  /* ---------- Levent: a cluster of varied glass towers and the DevFest pavilion in front ---------- */
  buildLeventSkylineAndDevFestConfPoint() {
    const towers = [
      { x: -132, z: -264, shape: "box", w: 7, d: 7, h: 34, color: 0x8fb0cf },
      { x: -116, z: -270, shape: "cyl", r: 4.0, h: 42, color: 0xa9bfd3 },
      { x: -92, z: -262, shape: "slant", w: 6.5, d: 6.5, h: 32, color: 0x6f93b6 },
      { x: -80, z: -280, shape: "taper", r: 5, h: 38, color: 0x8fb3ad },
      { x: -146, z: -282, shape: "stepped", w: 8, d: 7, h: 28, color: 0xb4c1cf },
      { x: -124, z: -292, shape: "box", w: 9, d: 6, h: 24, color: 0x7d9ec0 },
      { x: -102, z: -292, shape: "cyl", r: 3.2, h: 30, color: 0x86a8c6 },
      { x: -72, z: -258, shape: "box", w: 5.5, d: 5.5, h: 20, color: 0xa3b6c8 },
      { x: -152, z: -256, shape: "slant", w: 5.5, d: 6.5, h: 19, color: 0x93abc2 },
      { x: -104, z: -250, shape: "venue", w: 8.5, d: 6, h: 26, color: 0x7b9cc0 },
    ];
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf5, metalness: 0.5, roughness: 0.3 });
    const add = (geo, mat, x, y, z) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.scene.add(m);
      return m;
    };
    towers.forEach((tw) => {
      const ground = terrainHeight(tw.x, tw.z) - 1.5;
      const width = tw.w ?? tw.r * 2;
      const map = this.textures.glassTower.clone();
      map.needsUpdate = true;
      const glow = this.textures.glassGlow.clone();
      glow.needsUpdate = true;
      const around = tw.r ? Math.PI * tw.r * 2 : width;
      map.repeat.set(Math.max(1, Math.round(around / 2.5)), Math.round(tw.h / 2.5));
      glow.repeat.copy(map.repeat);
      const mat = this.addNightMaterial(
        new THREE.MeshPhysicalMaterial({
          color: tw.color,
          map,
          emissive: 0xffd59a,
          emissiveMap: glow,
          emissiveIntensity: 0,
          roughness: 0.18,
          metalness: 0.35,
          clearcoat: 0.8,
        }),
        1.0,
      );
      if (tw.shape === "cyl") {
        add(new THREE.CylinderGeometry(tw.r, tw.r, tw.h, 24), mat, tw.x, ground + tw.h / 2, tw.z);
        add(new THREE.CylinderGeometry(tw.r * 0.7, tw.r, 2.2, 24), trimMat, tw.x, ground + tw.h + 1.1, tw.z);
        add(new THREE.CylinderGeometry(0.08, 0.16, 7, 6), trimMat, tw.x, ground + tw.h + 5.5, tw.z);
      } else if (tw.shape === "taper") {
        const m = add(new THREE.CylinderGeometry(tw.r * 0.55, tw.r, tw.h, 6), mat, tw.x, ground + tw.h / 2, tw.z);
        m.rotation.y = 0.3;
      } else if (tw.shape === "stepped") {
        add(new THREE.BoxGeometry(tw.w, tw.h * 0.55, tw.d), mat, tw.x, ground + tw.h * 0.275, tw.z);
        add(new THREE.BoxGeometry(tw.w * 0.78, tw.h * 0.3, tw.d * 0.78), mat, tw.x, ground + tw.h * 0.7, tw.z);
        add(new THREE.BoxGeometry(tw.w * 0.56, tw.h * 0.15, tw.d * 0.56), mat, tw.x, ground + tw.h * 0.925, tw.z);
      } else if (tw.shape === "slant") {
        const geo = new THREE.BoxGeometry(tw.w, tw.h, tw.d);
        const p = geo.attributes.position;
        for (let i = 0; i < p.count; i += 1) {
          if (p.getY(i) > 0) p.setY(i, p.getY(i) - (p.getX(i) / tw.w + 0.5) * tw.h * 0.18);
        }
        geo.computeVertexNormals();
        add(geo, mat, tw.x, ground + tw.h / 2, tw.z);
      } else {
        add(new THREE.BoxGeometry(tw.w, tw.h, tw.d), mat, tw.x, ground + tw.h / 2, tw.z);
        add(new THREE.BoxGeometry(tw.w + 0.3, 0.5, tw.d + 0.3), trimMat, tw.x, ground + tw.h + 0.25, tw.z);
      }
      if (tw.shape === "venue") {
        // Wyndham Grand Levent: red crown band and a beacon spire marking the conference point
        add(
          new THREE.BoxGeometry(tw.w + 0.2, 1.0, tw.d + 0.2),
          new THREE.MeshStandardMaterial({ color: GDG.red, emissive: GDG.red, emissiveIntensity: 0.5 }),
          tw.x,
          ground + tw.h - 1.2,
          tw.z,
        );
        add(
          new THREE.CylinderGeometry(0.12, 0.22, 6.5, 10),
          new THREE.MeshStandardMaterial({ color: GDG.red, emissive: GDG.red, emissiveIntensity: 0.85 }),
          tw.x,
          ground + tw.h + 3.5,
          tw.z,
        );
        add(
          new THREE.SphereGeometry(0.65, 16, 14),
          new THREE.MeshBasicMaterial({ color: GDG.yellow }),
          tw.x,
          ground + tw.h + 6.9,
          tw.z,
        );
      }
    });

    // DevFest pavilion on the plaza in front of the towers
    const p = new THREE.Group();
    const marbleTex = this.textures.cobble.clone();
    marbleTex.needsUpdate = true;
    marbleTex.repeat.set(6, 6);
    const marbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xf7f5f0, roughness: 0.55 });
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12.4, 2.4, 42), marbleMat);
    deck.position.y = 0.0;
    deck.receiveShadow = true;
    p.add(deck);
    [GDG.blue, GDG.red, GDG.yellow, GDG.green].forEach((c, i) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(5.0 + i * 0.95, 0.34, 14, 48, Math.PI),
        new THREE.MeshPhysicalMaterial({
          color: c,
          roughness: 0.2,
          clearcoat: 0.85,
          emissive: c,
          emissiveIntensity: 0.2,
        }),
      );
      arch.position.set(0, 1.2, -1.8 + i * 1.2);
      arch.castShadow = true;
      p.add(arch);
    });
    this.devfestGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.8, 0),
      new THREE.MeshPhysicalMaterial({
        color: GDG.sky,
        roughness: 0.08,
        metalness: 0.15,
        clearcoat: 1.0,
        emissive: GDG.blue,
        emissiveIntensity: 0.45,
      }),
    );
    this.devfestGem.position.set(0, 5.6, 0);
    p.add(this.devfestGem);
    const metro = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 2.2, 2.4),
      new THREE.MeshPhysicalMaterial({ color: GDG.green, roughness: 0.25, clearcoat: 0.7 }),
    );
    metro.position.set(-9.0, 2.3, 5.5);
    metro.castShadow = true;
    p.add(metro);
    const mSign = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 1.0, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.3 }),
    );
    mSign.position.set(-9.0, 4.0, 6.75);
    p.add(mSign);
    p.position.set(SITE.pavilion[0], PAVILION_Y, SITE.pavilion[1]);
    p.rotation.y = 0.25;
    this.scene.add(p);
  }

  buildCloudsAndGulls() {
    const rand = mulberry32(5);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      transparent: true,
      opacity: 0.92,
    });
    for (let i = 0; i < 22; i += 1) {
      const c = new THREE.Group();
      for (let j = 0; j < 4; j += 1) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(3.2 + (j === 1 ? 1.4 : 0), 12, 10), cloudMat);
        puff.position.set((j - 1.5) * 2.8, j === 1 ? 0.8 : 0, (j % 2) * 0.9);
        puff.scale.set(1.3, 0.6, 1.0);
        c.add(puff);
      }
      c.position.set(-240 + rand() * 480, 62 + rand() * 22, -380 + rand() * 520);
      this.scene.add(c);
      this.clouds.push(c);
    }

    const gullMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    for (let i = 0; i < 9; i += 1) {
      const gull = new THREE.Group();
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.24), gullMat);
      wingL.position.x = -0.42;
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.24), gullMat);
      wingR.position.x = 0.42;
      gull.add(wingL, wingR);
      this.scene.add(gull);
      this.gulls.push({
        group: gull,
        wingL,
        wingR,
        radius: 9 + i * 2.0,
        speed: 0.3 + (i % 3) * 0.1,
        y: 12.5 + (i % 4) * 2.0,
        phase: i * 1.1,
      });
    }
  }

  /* ---------- Real 253-Node Galaxy ---------- */
  loadGalaxyData(data) {
    this.galaxyNodes.forEach((n) => this.galaxyGroup.remove(n.mesh));
    this.galaxyPhotos.forEach((p) => this.galaxyGroup.remove(p.mesh));
    this.galaxyNodes = [];
    this.galaxyPhotos = [];
    this.galaxyById.clear();

    const [gx, , gz] = SITE.galaxy;
    const sphereGeo = new THREE.SphereGeometry(0.42, 16, 14);
    const photoGeo = new THREE.OctahedronGeometry(0.28, 0);

    (data.docs || []).forEach((doc) => {
      const col = CAT_COLORS[doc.category] || CAT_COLORS[doc.collection] || GDG.blue;
      const mat = new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: 0.22,
        clearcoat: 0.7,
        emissive: col,
        emissiveIntensity: 0.32,
      });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      const mapPos = new THREE.Vector3(gx + doc.map[0] * 11.5, 5.2 + doc.map[1] * 3.8, gz + doc.map[2] * 10.5);
      const semPos = new THREE.Vector3(gx + doc.sem[0] * 11.5, 11.5 + doc.sem[1] * 5.8, gz + doc.sem[2] * 10.5);
      mesh.position.copy(mapPos);
      mesh.userData = { doc };
      this.galaxyGroup.add(mesh);
      const entry = { doc, mesh, mat, baseColor: col, mapPos, semPos };
      this.galaxyNodes.push(entry);
      this.galaxyById.set(doc.id, entry);
    });

    (data.images || []).forEach((img) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: GDG.sky,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.82,
      });
      const mesh = new THREE.Mesh(photoGeo, mat);
      const mapPos = new THREE.Vector3(gx + img.map[0] * 11.5, 6.2 + img.map[1] * 3.8, gz + img.map[2] * 10.5);
      const semPos = new THREE.Vector3(gx + img.sem[0] * 11.5, 11.5 + img.sem[1] * 5.8, gz + img.sem[2] * 10.5);
      mesh.position.copy(mapPos);
      this.galaxyGroup.add(mesh);
      this.galaxyPhotos.push({ img, mesh, mapPos, semPos });
    });

    this.selectGalaxyDoc("balik-ekmek", false);
  }

  showQueryBeacon(vec3d) {
    if (!this.queryBeacon || !Array.isArray(vec3d) || vec3d.length < 3) return;
    const [gx, , gz] = SITE.galaxy;
    this.queryBeacon.position.set(gx + vec3d[0] * 11.5, 11.5 + vec3d[1] * 5.8, gz + vec3d[2] * 10.5);
    this.queryBeacon.visible = true;
  }

  setGalaxyMorph(target) {
    this.galaxyTargetMorph = target;
  }

  setGalaxyFilter(filter) {
    this.galaxyFilter = filter;
    this.galaxyNodes.forEach((n) => {
      const doc = n.doc;
      let match = true;
      if (filter === "food") match = doc.category === "food";
      else if (filter === "history") match = doc.category === "history" || doc.category === "museum";
      else if (filter === "transport") match = doc.category === "transport" || doc.category === "view";
      else if (filter === "devfest")
        match = doc.collection === "devfest" || doc.collection === "devfest2025" || doc.collection === "gemma";
      else if (filter === "bilingual") match = doc.collection === "places";

      if (filter === "bilingual") {
        const c = doc.lang === "tr" ? GDG.red : GDG.blue;
        n.mat.color.setHex(c);
        n.mat.emissive.setHex(c);
      } else {
        n.mat.color.setHex(n.baseColor);
        n.mat.emissive.setHex(n.baseColor);
      }
      n.mesh.scale.setScalar(match ? 1.0 : 0.36);
      n.mat.opacity = match ? 1.0 : 0.22;
      n.mat.transparent = !match;
    });
  }

  setGalaxyPhotos(show) {
    this.galaxyShowPhotos = show;
    this.galaxyPhotos.forEach((p) => {
      p.mesh.visible = show;
    });
  }

  selectGalaxyDoc(id, notify = true) {
    const entry = this.galaxyById.get(id);
    if (!entry) return;
    this.selectedDocId = id;
    this.galaxyNodes.forEach((n) => {
      n.mesh.scale.setScalar(n.doc.id === id ? 1.75 : 1.0);
    });
    this.rebuildGalaxyLines();
    if (notify && this.callbacks.onSelectDoc) this.callbacks.onSelectDoc(entry.doc);
  }

  rebuildGalaxyLines() {
    while (this.galaxyLines.children.length) this.galaxyLines.remove(this.galaxyLines.children[0]);
    const sel = this.galaxyById.get(this.selectedDocId);
    if (!sel) return;
    const mat = new THREE.LineBasicMaterial({ color: GDG.yellow, transparent: true, opacity: 0.95 });
    (sel.doc.neighbors || []).forEach((nb) => {
      const target = this.galaxyById.get(nb.id);
      if (!target) return;
      const geo = new THREE.BufferGeometry().setFromPoints([sel.mesh.position.clone(), target.mesh.position.clone()]);
      this.galaxyLines.add(new THREE.Line(geo, mat));
    });
  }

  goToStop(index, instant = false) {
    const stop = CAMERA_STOPS[Math.max(0, Math.min(CAMERA_STOPS.length - 1, index))];
    this.stopIndex = stop.id;
    this.targetPos.set(...stop.pos);
    this.targetLook.set(...stop.look);
    this.walkOffset.set(0, 0, 0);
    this.lookYawOffset = 0;
    this.lookPitchOffset = 0;

    this.tokenGroup.visible = stop.id === 1;
    this.promptGatesGroup.visible = stop.id === 4;
    if (this.unitSphereGroup) this.unitSphereGroup.visible = stop.id === 2;
    this.galaxyGroup.visible = stop.id === 3;
    this.remixArcGroup.visible = stop.id === 7;
    if (this.roundaboutGroup) this.roundaboutGroup.visible = stop.id >= 8 && stop.id <= 9;
    if (this.matryoshkaGroup) this.matryoshkaGroup.visible = stop.id >= 7 && stop.id <= 8;

    if (instant) {
      this.currentPos.copy(this.targetPos);
      this.currentLook.copy(this.targetLook);
      const mood = SKY_MOODS[stop.mood || "morning"];
      this.skyUniforms.topColor.value.copy(mood.top);
      this.skyUniforms.midColor.value.copy(mood.mid);
      this.skyUniforms.bottomColor.value.copy(mood.horizon);
      this.scene.fog.color.copy(mood.fog);
      this.sun.color.copy(mood.sun);
      this.sun.intensity = mood.sunInt;
      this.sunDir.set(...mood.sunPos).normalize();
      this.hemi.color.copy(mood.hemiSky);
      this.hemi.groundColor.copy(mood.hemiGround);
      this.hemi.intensity = mood.hemiInt;
      this.waterMat.color.copy(mood.water);
      this.glowLevel = mood.glow;
      this.litMaterials.forEach((m) => {
        m.emissiveIntensity = mood.glow;
      });
    }
  }

  setCosineAngle(score) {
    this.vecTargetAngle = Math.acos(Math.max(-1, Math.min(1, score))) * 1.45;
    this.spherePulse = 1.0;
    if (this.spherePulseRing) {
      this.spherePulseRing.material.color.setHex(score >= 0.75 ? GDG.green : score >= 0.67 ? GDG.yellow : GDG.red);
    }
  }

  emitFerrySoundRipple(colorHex = GDG.sky) {
    if (!this.ferry) return;
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.3, 40), mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(this.ferry.position.x, 0.3, this.ferry.position.z);
    this.scene.add(ring);
    this.soundRipples.push({ mesh: ring, mat, age: 0 });
  }

  setRemixTarget(destPos, colorHex = GDG.yellow) {
    while (this.remixArcGroup.children.length) this.remixArcGroup.remove(this.remixArcGroup.children[0]);
    const hit = REMIX_REMAP.find((r) => Math.hypot(r.from[0] - destPos[0], r.from[2] - destPos[2]) < 1.5);
    const start = new THREE.Vector3(SITE.galataTower[0], GALATA_TOP - 4.5, SITE.galataTower[1]);
    const end = new THREE.Vector3(...(hit ? hit.to : destPos));
    const mid = start.clone().lerp(end, 0.5);
    mid.y = Math.max(start.y, end.y) + 6 + start.distanceTo(end) * 0.18;
    this.remixCurve = new THREE.QuadraticBezierCurve3(start, mid, end);

    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(this.remixCurve, 48, 0.22, 10, false),
      new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.75 }),
    );
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 16, 14),
      new THREE.MeshStandardMaterial({ color: GDG.red, emissive: GDG.red, emissiveIntensity: 0.85 }),
    );
    beacon.position.copy(end);
    this.remixSpark = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: colorHex, emissiveIntensity: 1.0 }),
    );
    this.remixT = 0;
    this.remixArcGroup.add(tube, beacon, this.remixSpark);
  }

  setMatryoshkaDim(dim) {
    this.activeDim = dim;
    this.matryoshkaTowers.forEach((info, d) => {
      const active = d === dim;
      info.mat.emissiveIntensity = active ? 0.9 : 0.16;
      info.mat.opacity = active ? 0.85 : 0.36;
      info.group.scale.setScalar(active ? 1.07 : 0.96);
    });
  }

  launchRuntimeRace() {
    this.raceRunning = true;
    this.raceStartMs = performance.now();
    this.racePods.forEach((p) => {
      p.mesh.position.x = RACE_X0;
    });
  }

  // Story card and phone layout: the subject sits right of the card on desktop and above it on phones.
  layoutState() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const narrow = w < 760;
    const body = document.body;
    const hudHidden = body.classList.contains("hud-hidden");
    const now = performance.now();
    if (now - this._uiRects.at > 400) {
      const panel = document.querySelector(".story-panel");
      const r = panel && !hudHidden ? panel.getBoundingClientRect() : null;
      this._uiRects = { at: now, card: r && r.width > 0 && r.height > 0 ? r : null };
    }
    return { w, h, narrow, hudHidden, card: this._uiRects.card };
  }

  updateAnnotations(layout) {
    if (!this.showAnnotations || !this.annotationEls.size) return;
    const { w, h, narrow, card } = layout;
    const body = document.body;
    const offStage = body.classList.contains("on-cover") || body.classList.contains("on-end");
    const margin = 10;
    let minX = margin;
    let maxY = h - (narrow ? 84 : 104);
    if (card && !narrow && card.left < w * 0.5) minX = Math.max(minX, card.right + 12);
    if (card && narrow && card.top > h * 0.25) maxY = Math.min(maxY, card.top - 14);
    const minY = narrow ? 60 : 68;
    const placed = [];

    LANDMARK_ANNOTATIONS.forEach((ann) => {
      const el = this.annotationEls.get(ann.id);
      if (!el) return;
      const hide = () => {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
      };
      const wanted = narrow ? ann.primary && ann.stopId === this.stopIndex : ann.stops.includes(this.stopIndex);
      if (!wanted || offStage) {
        hide();
        return;
      }
      if (ann.dynamicFerry && this.ferry) {
        this._projVec.set(this.ferry.position.x, 6.2, this.ferry.position.z);
      } else {
        this._projVec.set(...ann.pos);
      }
      this._projVec.project(this.camera);
      if (this._projVec.z > 1 || this._projVec.z < -1) {
        hide();
        return;
      }
      const sx = (this._projVec.x * 0.5 + 0.5) * w;
      const sy = (-this._projVec.y * 0.5 + 0.5) * h;
      // The anchor itself must be on screen and not under the story card.
      if (sx < minX - 8 || sx > w - 4 || sy < minY - 10 || sy > maxY + 40) {
        hide();
        return;
      }
      let size = this._annSizes.get(ann.id);
      if (!size || !size.w) {
        size = { w: el.offsetWidth || 160, h: el.offsetHeight || 28 };
        this._annSizes.set(ann.id, size);
      }
      const bx = Math.min(Math.max(sx, minX + size.w / 2), w - margin - size.w / 2);
      let by = Math.min(Math.max(sy, minY + size.h), maxY);
      // Nudge labels upward so they never sit on top of each other.
      for (let tries = 0; tries < 4; tries += 1) {
        const hit = placed.find(
          (p) => Math.abs(p.x - bx) < (p.w + size.w) / 2 + 6 && Math.abs(p.y - by) < (p.h + size.h) / 2 + 4,
        );
        if (!hit) break;
        by = hit.y - hit.h - 6;
      }
      if (by - size.h < minY - 2) {
        hide();
        return;
      }
      placed.push({ x: bx, y: by, w: size.w, h: size.h });
      el.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0) translate(-50%, -100%)`;
      el.style.opacity = "1";
      el.style.pointerEvents = "auto";
    });
  }

  bindEvents() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this._annSizes.clear();
      this._uiRects.at = -1;
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("pointermove", (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouse.x;
      const dy = e.clientY - this.lastMouse.y;
      if (Math.hypot(dx, dy) > 3) this.dragMoved = true;
      this.lookYawOffset = Math.max(-0.85, Math.min(0.85, this.lookYawOffset - dx * 0.0032));
      this.lookPitchOffset = Math.max(-0.45, Math.min(0.45, this.lookPitchOffset - dy * 0.0024));
      this.lastMouse = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener("pointerup", (e) => {
      if (this.isDragging && !this.dragMoved) this.handleCanvasClick(e);
      this.isDragging = false;
    });

    window.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      this.keys.add(e.key.toLowerCase());
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
  }

  handleCanvasClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    if (this.galaxyGroup.visible) {
      const hits = this.raycaster.intersectObjects(
        this.galaxyNodes.map((n) => n.mesh),
        false,
      );
      if (hits.length && hits[0].object.userData.doc) {
        this.selectGalaxyDoc(hits[0].object.userData.doc.id, true);
        return;
      }
    }

    if (this.stopIndex === 8) {
      const towerMeshes = [];
      this.matryoshkaTowers.forEach((info) => towerMeshes.push(info.group.children[1]));
      const hits = this.raycaster.intersectObjects(towerMeshes, false);
      if (hits.length && hits[0].object.userData.matryoshkaDim) {
        const d = hits[0].object.userData.matryoshkaDim;
        this.setMatryoshkaDim(d);
        if (this.callbacks.onSelectDim) this.callbacks.onSelectDim(d);
      }
    }
  }

  animate(timeMs) {
    requestAnimationFrame(this.animate);
    const t = timeMs * 0.001;
    const dt = Math.min(1, Math.max(0, (timeMs - (this.lastFrameMs ?? timeMs)) / 1000));
    this.lastFrameMs = timeMs;
    // Frame-rate independent easing (same feel as the old per-frame factors at 60 fps).
    const kMove = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    const kLook = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 3.6);
    const kMood = 1 - Math.exp(-dt * 2.45);
    const layout = this.layoutState();

    // 1. Free-walk WASD
    const walkSpeed = 0.2;
    const forward = new THREE.Vector3().subVectors(this.currentLook, this.currentPos).setY(0).normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    if (this.keys.has("w")) this.walkOffset.addScaledVector(forward, walkSpeed);
    if (this.keys.has("s")) this.walkOffset.addScaledVector(forward, -walkSpeed);
    if (this.keys.has("d")) this.walkOffset.addScaledVector(right, walkSpeed);
    if (this.keys.has("a")) this.walkOffset.addScaledVector(right, -walkSpeed);
    this.walkOffset.clampLength(0, 16);

    // 2. Smooth walking camera
    const desiredPos = this.targetPos.clone().add(this.walkOffset);
    const moveDist = this.currentPos.distanceTo(desiredPos);
    this.currentPos.lerp(desiredPos, kMove);
    const bob = this.reducedMotion
      ? 0
      : moveDist > 0.3
        ? Math.sin(t * 7.2) * Math.min(0.24, moveDist * 0.015)
        : Math.sin(t * 1.4) * 0.035;
    this.camera.position.set(this.currentPos.x, this.currentPos.y + bob, this.currentPos.z);

    const desiredLook = this.targetLook.clone().add(this.walkOffset);
    this.currentLook.lerp(desiredLook, kLook);
    const dir = this.currentLook.clone().sub(this.camera.position);
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.lookYawOffset);
    const lookPoint = this.camera.position.clone().add(dir);
    lookPoint.y += this.lookPitchOffset * 12;
    this.camera.lookAt(lookPoint);

    // Lens shift: keep the subject clear of the story card (desktop: right of it, phone: above it).
    const fx = !layout.narrow && !layout.hudHidden ? 0.64 : 0.5;
    const fy = layout.narrow ? (layout.hudHidden ? 0.42 : 0.3) : 0.5;
    const ease = this.reducedMotion ? 1 : 1 - Math.exp(-dt * 5);
    this.frameX += (fx - this.frameX) * ease;
    this.frameY += (fy - this.frameY) * ease;
    const fov = layout.narrow ? 70 : 46;
    if (this.camera.fov !== fov) this.camera.fov = fov;
    this.camera.setViewOffset(
      layout.w,
      layout.h,
      (0.5 - this.frameX) * layout.w,
      (0.5 - this.frameY) * layout.h,
      layout.w,
      layout.h,
    );

    // 3. Sky Dome, Sun & Lighting
    const mood = SKY_MOODS[CAMERA_STOPS[this.stopIndex]?.mood || "morning"];
    this.skyUniforms.topColor.value.lerp(mood.top, kMood);
    this.skyUniforms.midColor.value.lerp(mood.mid, kMood);
    this.skyUniforms.bottomColor.value.lerp(mood.horizon, kMood);
    this.scene.fog.color.lerp(mood.fog, kMood);
    this.sun.color.lerp(mood.sun, kMood);
    this.sun.intensity += (mood.sunInt - this.sun.intensity) * kMood;
    this.hemi.intensity += (mood.hemiInt - this.hemi.intensity) * kMood;
    this.sunDir.lerp(new THREE.Vector3(...mood.sunPos).normalize(), kMood).normalize();
    this.sun.target.position.copy(this.currentLook);
    this.sun.position.copy(this.currentLook).addScaledVector(this.sunDir, 150);
    this.skyMesh.position.copy(this.camera.position);
    this.sunDisc.position.copy(this.camera.position).addScaledVector(this.sunDir, 360);
    this.sunDisc.material.color.lerp(mood.sun, kMood);
    this.hemi.color.lerp(mood.hemiSky, kMood);
    this.hemi.groundColor.lerp(mood.hemiGround, kMood);
    this.waterMat.color.lerp(mood.water, kMood);
    this.glowLevel += (mood.glow - this.glowLevel) * kMood;
    this.litMaterials.forEach((m) => {
      m.emissiveIntensity += (mood.glow - m.emissiveIntensity) * kMood;
    });
    const night = Math.max(0, this.glowLevel - 0.3);
    this.nightMaterials.forEach(({ mat, k }) => {
      mat.emissiveIntensity = night * k;
    });

    // Skip city chunks lost in the fog
    if (this.cityChunks) {
      const cp = this.camera.position;
      this.cityChunks.forEach((m) => {
        const c = m.boundingSphere.center;
        m.visible = Math.hypot(c.x - cp.x, c.z - cp.z) - m.boundingSphere.radius < 230;
      });
    }

    // 4. Water swell
    this.textures.waterBump.offset.set(t * 0.025, t * 0.018);
    const wPos = this.waterGeo.attributes.position;
    for (let i = 0; i < wPos.count; i += 1) {
      const wx = wPos.getX(i);
      const wz = wPos.getZ(i);
      wPos.setY(i, Math.sin(wx * 0.11 + t * 1.5) * 0.14 + Math.cos(wz * 0.09 + t * 1.1) * 0.12);
    }
    wPos.needsUpdate = true;

    // 5. Ferry, Steam Puffs, Lighthouse Beam, Tram, Clouds & Gulls
    if (this.ferry) {
      const R = this.ferryRoute;
      const a = t * 0.07;
      this.ferry.position.x = R.cx + Math.cos(a) * R.ax;
      this.ferry.position.z = R.cz + Math.sin(a) * R.az;
      this.ferry.position.y = 0.06 + Math.sin(t * 2.0) * 0.1;
      this.ferry.rotation.y = Math.atan2(-Math.sin(a) * R.ax, Math.cos(a) * R.az);
      this.ferry.rotation.z = Math.sin(t * 1.6) * 0.028;
      this.ferryPuffs.forEach((p) => {
        const cycle = (t * 0.45 + p.phase) % 1;
        p.mesh.position.set(0, 5.0 + cycle * 2.4, -1.25 - cycle * 1.8);
        p.mesh.scale.setScalar(0.6 + cycle * 1.2);
        p.mesh.material.opacity = (1 - cycle) * 0.42;
      });
    }
    if (this.lighthouseBeam) {
      this.lighthouseBeam.rotation.y = t * 0.65;
      this.lighthouseBeam.material.opacity = mood.glow > 0.5 ? 0.18 : 0.03;
    }
    if (this.tram) {
      const S = SITE.street;
      const mid = (S.z0 + S.z1) / 2;
      const z = mid + Math.sin(t * 0.18) * ((S.z1 - S.z0) / 2 - 6);
      this.tram.position.set(S.x - 0.0, streetHeight(z) + 0.12, z);
    }

    this.clouds.forEach((c, i) => {
      c.position.x += 0.014 + (i % 3) * 0.004;
      if (c.position.x > 260) c.position.x = -260;
    });
    const R = this.ferryRoute;
    this.gulls.forEach((g) => {
      const ang = t * g.speed + g.phase;
      g.group.position.set(
        R.cx + Math.cos(ang) * g.radius,
        g.y + Math.sin(t * 2 + g.phase) * 0.35,
        R.cz + Math.sin(ang) * g.radius * 0.6,
      );
      g.group.rotation.y = -ang;
      const flap = Math.sin(t * 7 + g.phase) * 0.45;
      g.wingL.rotation.z = flap;
      g.wingR.rotation.z = -flap;
    });

    // 6. Stop installations
    if (this.tokenGroup.visible) {
      this.tokenBlocks.forEach((tb) => {
        tb.mesh.position.y = tb.baseY + Math.sin(t * 2.2 + tb.idx * 0.8) * 0.28;
        tb.mesh.rotation.y = t * 0.55 + tb.idx;
      });
    }
    if (this.unitSphereGroup && this.unitSphereGroup.visible) {
      this.unitSphereGroup.rotation.y = t * 0.2;
      this.vecCurrentAngle += (this.vecTargetAngle - this.vecCurrentAngle) * (1 - Math.exp(-dt * 5));
      this.vecArrowB.rotation.z = 0.42 - this.vecCurrentAngle;
      if (this.spherePulse > 0.01) {
        this.spherePulse = Math.max(0, this.spherePulse - dt * 1.08);
        this.spherePulseRing.scale.setScalar(1 + (1 - this.spherePulse) * 0.75);
        this.spherePulseRing.material.opacity = this.spherePulse * 0.85;
      }
    }
    if (this.galaxyGroup.visible && this.galaxyNodes.length) {
      const prev = this.galaxyMorph;
      this.galaxyMorph += (this.galaxyTargetMorph - this.galaxyMorph) * (1 - Math.exp(-dt * 3.7));
      const m = this.galaxyMorph;
      this.galaxyNodes.forEach((n, idx) => {
        n.mesh.position.lerpVectors(n.mapPos, n.semPos, m);
        n.mesh.position.y += Math.sin(t * 1.8 + idx * 0.4) * 0.1;
      });
      if (this.galaxyShowPhotos) {
        this.galaxyPhotos.forEach((p, idx) => {
          p.mesh.position.lerpVectors(p.mapPos, p.semPos, m);
          p.mesh.rotation.y = t + idx;
        });
      }
      if (this.queryBeacon && this.queryBeacon.visible) {
        this.queryBeacon.rotation.y = t * 2.2;
      }
      if (Math.abs(m - prev) > 0.002) this.rebuildGalaxyLines();
    }

    for (let i = this.soundRipples.length - 1; i >= 0; i -= 1) {
      const r = this.soundRipples[i];
      r.age += Math.min(dt, 0.05);
      r.mesh.scale.setScalar(1 + r.age * 7.8);
      r.mat.opacity = Math.max(0, 0.85 * (1 - r.age));
      if (r.age >= 1) {
        this.scene.remove(r.mesh);
        r.mesh.geometry.dispose();
        r.mat.dispose();
        this.soundRipples.splice(i, 1);
      }
    }

    if (this.remixSpark && this.remixCurve && this.remixArcGroup.visible) {
      this.remixT = (this.remixT + dt * 0.48) % 1;
      this.remixCurve.getPoint(this.remixT, this.remixSpark.position);
    }
    if (this.routerHub) {
      this.routerHub.rotation.y = t * 1.05;
      this.routerHub.position.y = 2.6 + Math.sin(t * 2.2) * 0.25;
    }
    if (this.devfestGem) {
      this.devfestGem.rotation.y = t * 0.8;
      this.devfestGem.position.y = 5.6 + Math.sin(t * 2.0) * 0.35;
    }
    if (this.raceRunning) {
      const elapsed = timeMs - this.raceStartMs;
      let running = false;
      this.racePods.forEach((p) => {
        const frac = Math.min(1, elapsed / p.duration);
        const eased = 1 - Math.pow(1 - frac, 3);
        p.mesh.position.x = RACE_X0 + eased * (RACE_X1 - RACE_X0);
        if (frac < 1) running = true;
      });
      if (!running) this.raceRunning = false;
    }

    this.frameCount = (this.frameCount || 0) + 1;
    if (moveDist > 0.05 || this.frameCount % 3 === 0) this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    this.updateAnnotations(layout);
  }
}
