/* Realistic, richly textured, annotated 3D walking Istanbul world in Three.js. */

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
 * Collision-Free Realistic Istanbul Master Plan (Open Water Channel X: -18 to +18):
 *   Zone A (Z +96 to +66): Eminonu Stone Pier (X -20, Z +88), Suleymaniye Peninsula Hill (X -42, Z +64),
 *                          Two-Tier Steel Galata Bridge (Z +70, deck Y +4.5)
 *   Zone B (Z +52 to +14): Open Vapur Ferry Channel (Z +50, 20u clear of bridge!),
 *                          Maiden's Tower Rocky Islet (X +10, Z +26),
 *                          Galata Tower (X -27, Z +18), Balat/Cihangir Cumba Street & Red Tram (X -22..-40)
 *   Zone C (Z -18):        Open Bosphorus Dome for Unit Hypersphere (Stop 3) & 253-Node Galaxy (Stop 4)
 *   Zone D (Z -58):        Twilight Matryoshka Glass Sanctuary (X 0, Z -58) + Asian Shore Hybrid Roundabout (X +24, Z -38)
 *   Zone E (Z -102):       15 July Martyrs Bosphorus Suspension Bridge (twins X +-17, deck Y 10.5)
 *   Zone F (Z -148):       Levent Modern Skyscraper Skyline + Wyndham Grand Istanbul Levent (DevFest 2026 Conf Point!)
 */
export const CAMERA_STOPS = [
  { id: 0, pos: [-22.8, 5.4, 96.5], look: [-2.0, 5.2, 66.0], mood: "morning", area: "Eminönü · Fatih" },
  { id: 1, pos: [-14.0, 8.6, 83.0], look: [2.0, 6.8, 68.0], mood: "morning", area: "Galata Bridge · Golden Horn" },
  { id: 2, pos: [7.2, 12.2, -1.5], look: [-2.2, 11.0, -18.0], mood: "morning", area: "Bosphorus Unit Sphere" },
  { id: 3, pos: [2.0, 26.8, 14.5], look: [-2.0, 8.8, -18.0], mood: "daylight", area: "Aerial Bosphorus · 253 Vectors" },
  { id: 4, pos: [-21.5, 5.6, 47.0], look: [-21.5, 5.8, 26.0], mood: "daylight", area: "Karaköy Waterfront" },
  { id: 5, pos: [10.0, 5.6, 63.0], look: [-2.5, 3.8, 49.0], mood: "sunset", area: "Bosphorus Vapur Crossing" },
  { id: 6, pos: [-13.5, 6.8, 31.5], look: [-32.0, 6.8, 22.0], mood: "sunset", area: "Balat & Cihangir · Beyoğlu" },
  { id: 7, pos: [-10.8, 10.2, 31.0], look: [-26.5, 13.0, 17.5], mood: "sunset", area: "Galata Tower · Golden Horn" },
  { id: 8, pos: [14.8, 9.4, -41.0], look: [-2.0, 7.0, -58.0], mood: "twilight", area: "Bosphorus Matryoshka Island" },
  { id: 9, pos: [28.0, 11.4, -22.0], look: [24.0, 3.0, -38.0], mood: "twilight", area: "Üsküdar · Asian Shore" },
  { id: 10, pos: [21.0, 16.2, -75.5], look: [-3.5, 11.0, -102.0], mood: "twilight", area: "15 July Martyrs Bridge" },
  {
    id: 11,
    pos: [4.5, 10.4, -121.0],
    look: [-2.5, 9.2, -148.0],
    mood: "dawn",
    area: "Levent · Wyndham Grand (Conf Point)",
  },
];

export const LANDMARK_ANNOTATIONS = [
  {
    id: "eminonu",
    name: "Eminönü Pier & Simit Cart",
    sub: "Fatih · Street Food & Balık Ekmek",
    desc: "Historic Golden Horn waterfront where grilled fish sandwiches (balık ekmek) and sesame simit inspire our bilingual cross-lingual search hook.",
    talkRole: "Slide 01 · Cross-lingual query hook (TR + EN)",
    pos: [-20.0, 4.8, 88.2],
    stopId: 0,
    color: "#EA4335",
    stops: [0, 1],
  },
  {
    id: "galata-bridge",
    name: "Galata Bridge",
    sub: "Golden Horn · Two-Tier Truss & Fishermen",
    desc: "Spans the Golden Horn linking Eminönü and Karaköy with waterfront restaurants below and tram/pedestrians above.",
    talkRole: "Slide 02 · Tokens, Self-Attention & Mean Pooling",
    pos: [2.5, 6.2, 70.0],
    stopId: 1,
    color: "#4285F4",
    stops: [0, 1],
  },
  {
    id: "suleymaniye",
    name: "Süleymaniye & Historic Peninsula",
    sub: "Fatih · 16th-Century Ottoman Skyline",
    desc: "Mimar Sinan's cascading domes and four minarets crowning Istanbul's Third Hill, a top hit in our history and fasil audio clusters.",
    talkRole: "Indexed in data/istanbul.jsonl (TR + EN)",
    pos: [-40.0, 17.5, 64.0],
    stopId: 0,
    color: "#FBBC04",
    stops: [0, 1, 5, 7],
  },
  {
    id: "vapur",
    name: "Şehir Hatları Vapur Ferry",
    sub: "Bosphorus · Europe to Asia Crossing",
    desc: "Iconic white Istanbul commuter ferry with yellow funnel and tea service. Its horn and gulls are real audio presets in data/audio/.",
    talkRole: "Slide 06 · Audio Embeddings & Modality Gap",
    pos: [0.0, 6.2, 50.0],
    stopId: 5,
    color: "#63C5F2",
    dynamicFerry: true,
    stops: [0, 5, 6],
  },
  {
    id: "kiz-kulesi",
    name: "Kız Kulesi (Maiden's Tower)",
    sub: "Üsküdar · Bosphorus Islet Lighthouse",
    desc: "Medieval watchtower and lighthouse perched on a tiny rocky shoal off Salacak, scoring 0.847 cosine similarity with Galata Kulesi.",
    talkRole: "Slide 03 · Closest tower neighbor in 768d space",
    pos: [10.0, 11.4, 26.0],
    stopId: 2,
    color: "#FBBC04",
    stops: [0, 5, 6, 7],
  },
  {
    id: "galata-tower",
    name: "Galata Tower (1348)",
    sub: "Beyoğlu · Genoese Watchtower",
    desc: "63-meter stone tower with panoramic 360-degree views over the Bosphorus and Golden Horn. Used in our live photo + text remix demo.",
    talkRole: "Slide 08 · Photo + Words Vector Mixing",
    pos: [-27.0, 27.2, 18.0],
    stopId: 7,
    color: "#EA4335",
    stops: [4, 5, 6, 7],
  },
  {
    id: "balat-tram",
    name: "Balat & İstiklal Red Tram",
    sub: "Beyoğlu / Fatih · Cumba Houses & Street Vision",
    desc: "Colorful overhanging Ottoman timber bay windows (cumba) and the nostalgic red tramway along Beyoğlu.",
    talkRole: "Slide 07 · Photo Search & Region Detection (CV)",
    pos: [-28.0, 10.5, 22.0],
    stopId: 6,
    color: "#34A853",
    stops: [6, 7],
  },
  {
    id: "prompt-gates",
    name: "GDG Modality & Prompt Gates",
    sub: "270M Text · +170M Vision · +300M Audio",
    desc: "Modular EmbeddingGemma 2 encoders: load only what you need, use task prompts for text, and pass images/audio in raw.",
    talkRole: "Slide 05 · Modular Checkpoint Architecture",
    pos: [-21.5, 8.6, 33.0],
    stopId: 4,
    color: "#4285F4",
    stops: [4, 5],
  },
  {
    id: "unit-sphere",
    name: "768D Unit Hypersphere (||v|| = 1)",
    sub: "L2-Normalized Vector Geometry",
    desc: "Normalizing removes length bias so cosine similarity becomes one fast matrix dot product (a @ b).",
    talkRole: "Slide 03 · Prompts & Musical Cosine Harmony",
    pos: [0.0, 17.2, -18.0],
    stopId: 2,
    color: "#4285F4",
    stops: [2],
  },
  {
    id: "galaxy-253",
    name: "253 Real EmbeddingGemma 2 Vectors",
    sub: "147 Docs + 106 Photos · Live 3D PCA",
    desc: "Every glowing sphere is an actual document or photo vector from index.json morphing between Bosphorus lat/lon and semantic space.",
    talkRole: "Slide 04 · Real Vector Index Exploration",
    pos: [0.0, 18.5, -18.0],
    stopId: 3,
    color: "#34A853",
    stops: [3],
  },
  {
    id: "matryoshka",
    name: "Matryoshka Glass Sanctuary",
    sub: "768d · 512d · 256d (Sweet Spot) · 128d",
    desc: "Nested vector dimensions trained so slicing to 256d cuts storage 3x while preserving 0.97 recall@3 on our Istanbul benchmark.",
    talkRole: "Slide 09 · Truncate & Re-Normalize",
    pos: [0.0, 13.8, -58.0],
    stopId: 8,
    color: "#FBBC04",
    stops: [8],
  },
  {
    id: "router-hub",
    name: "Zero-Shot Hybrid Roundabout",
    sub: "Üsküdar Shore · Classification + BM25",
    desc: "Reuses EmbeddingGemma 2 with task: classification plus a tiny BM25 boost for 1 to 2 word queries, lifting precision@5 from 0.68 to 0.83.",
    talkRole: "Slide 10 · Fixing Short Queries",
    pos: [24.0, 6.2, -38.0],
    stopId: 9,
    color: "#34A853",
    stops: [9],
  },
  {
    id: "bosphorus-bridge",
    name: "15 July Martyrs Bridge",
    sub: "Beşiktaş to Üsküdar · Runtime Viaduct",
    desc: "Suspension bridge linking Europe and Asia, carrying our 5 live racing runtimes (OpenVINO 6.6 ms, LiteRT, PyTorch, Browser WebGPU).",
    talkRole: "Slide 11 · One Index, Every Runtime",
    pos: [0.0, 27.0, -102.0],
    stopId: 10,
    color: "#63C5F2",
    stops: [8, 10],
  },
  {
    id: "conf-point",
    name: "CONF POINT · Wyndham Grand Levent",
    sub: "GDG DevFest İstanbul 2026 · 19 Dec · Metro M2/M6",
    desc: "Esentepe, Büyükdere Cd. No:177, Şişli. Direct indoor access from Levent Metro (M2 and M6). Home of today's live talk and hands-on workshop!",
    talkRole: "Slide 12 · Conference Venue & Live Audience Demo",
    pos: [0.0, 14.2, -148.0],
    stopId: 11,
    color: "#EA4335",
    isConfPoint: true,
    stops: [3, 8, 10, 11],
  },
];

const SKY_MOODS = {
  morning: {
    top: new THREE.Color(0x4b9ae6),
    mid: new THREE.Color(0xc2e2fa),
    horizon: new THREE.Color(0xf5f1e6),
    fog: new THREE.Color(0xe3eff9),
    sun: new THREE.Color(0xfff4dd),
    sunInt: 2.35,
    sunPos: [58, 62, 68],
    hemiSky: new THREE.Color(0xbce2ff),
    hemiGround: new THREE.Color(0xcab693),
    hemiInt: 1.0,
    water: new THREE.Color(0x1b69be),
    glow: 0.14,
  },
  daylight: {
    top: new THREE.Color(0x3284de),
    mid: new THREE.Color(0xa6d6f9),
    horizon: new THREE.Color(0xedf5fc),
    fog: new THREE.Color(0xd9eefb),
    sun: new THREE.Color(0xffffff),
    sunInt: 2.45,
    sunPos: [38, 74, 34],
    hemiSky: new THREE.Color(0xa4daff),
    hemiGround: new THREE.Color(0xc6b79b),
    hemiInt: 1.06,
    water: new THREE.Color(0x165fb5),
    glow: 0.16,
  },
  sunset: {
    top: new THREE.Color(0x283e75),
    mid: new THREE.Color(0xe57f5d),
    horizon: new THREE.Color(0xffd08e),
    fog: new THREE.Color(0xefae84),
    sun: new THREE.Color(0xffa44b),
    sunInt: 2.65,
    sunPos: [-80, 21, 14],
    hemiSky: new THREE.Color(0xffc798),
    hemiGround: new THREE.Color(0x483f62),
    hemiInt: 0.92,
    water: new THREE.Color(0x225186),
    glow: 0.78,
  },
  twilight: {
    top: new THREE.Color(0x040e26),
    mid: new THREE.Color(0x0e2455),
    horizon: new THREE.Color(0x1b3c75),
    fog: new THREE.Color(0x0b1e48),
    sun: new THREE.Color(0x88ccff),
    sunInt: 1.28,
    sunPos: [-36, 36, -82],
    hemiSky: new THREE.Color(0x355fb2),
    hemiGround: new THREE.Color(0x0a152e),
    hemiInt: 0.85,
    water: new THREE.Color(0x0b2a57),
    glow: 1.32,
  },
  dawn: {
    top: new THREE.Color(0x448ce0),
    mid: new THREE.Color(0xc2e0fb),
    horizon: new THREE.Color(0xfff2da),
    fog: new THREE.Color(0xe8f1fa),
    sun: new THREE.Color(0xffefca),
    sunInt: 2.38,
    sunPos: [48, 50, -112],
    hemiSky: new THREE.Color(0xc4e2ff),
    hemiGround: new THREE.Color(0xdccdb3),
    hemiInt: 1.06,
    water: new THREE.Color(0x1c6ec8),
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
      ctx.fillStyle = "#d9cbb0";
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r += 1) {
        const cols = 4;
        const cw = w / cols;
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c += 1) {
          const shade = 205 + Math.floor(Math.sin(r * 13 + c * 7) * 15);
          ctx.fillStyle = `rgb(${shade}, ${shade - 14}, ${shade - 36})`;
          ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
        }
      }
      ctx.strokeStyle = "rgba(85, 70, 48, 0.28)";
      ctx.lineWidth = 2;
      for (let r = 0; r <= rows; r += 1) {
        ctx.beginPath();
        ctx.moveTo(0, r * rh);
        ctx.lineTo(w, r * rh);
        ctx.stroke();
      }
    },
    3,
    4,
  );

  const cobble = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#c4c0b6";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 24) {
          const ox = (Math.floor(y / 16) % 2) * 12;
          const v = 210 + Math.floor(Math.sin(x * 0.3 + y * 0.2) * 16);
          ctx.fillStyle = `rgb(${v}, ${v - 3}, ${v - 8})`;
          ctx.beginPath();
          ctx.roundRect(x + ox + 1.5, y + 1.5, 20, 12.5, 4);
          ctx.fill();
        }
      }
    },
    10,
    20,
  );

  const iznik = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#f4f7fb";
      ctx.fillRect(0, 0, w, h);
      const step = 64;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          ctx.strokeStyle = "#1d4ed8";
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 2, y + 2, step - 4, step - 4);
          ctx.fillStyle = "#0ea5e9";
          ctx.beginPath();
          ctx.arc(x + step / 2, y + step / 2, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#1e3a8a";
          ctx.beginPath();
          ctx.arc(x + step / 2, y + step / 2, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ea4335";
          ctx.beginPath();
          ctx.arc(x + step / 2, y + 10, 4, 0, Math.PI * 2);
          ctx.arc(x + step / 2, y + step - 10, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
    6,
    1,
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

  const roof = createCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = "#c95b38";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 16) {
          ctx.fillStyle = (x + y) % 32 === 0 ? "#da6d47" : "#b54b2c";
          ctx.beginPath();
          ctx.arc(x + 8, y + 8, 8, 0, Math.PI);
          ctx.fill();
        }
      }
    },
    3,
    3,
  );

  const glassTower = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#1c355e";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        for (let x = 0; x < w; x += 16) {
          const lit = (x * 7 + y * 13) % 5 === 0;
          ctx.fillStyle = lit ? "#ffe19c" : "#3a6ca8";
          ctx.fillRect(x + 2, y + 2, 12, 10);
        }
      }
    },
    2,
    5,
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
    18,
    24,
  );

  const facade = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = "#f2eee6";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(20, 33, 61, 0.08)";
      for (let y = 0; y < h; y += 64) ctx.fillRect(0, y, w, 4);
    },
    1,
    1,
  );

  return { stone, cobble, iznik, wood, roof, glassTower, waterBump, facade };
}

function makeStudioEnv(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x9bcaf5);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({ color: 0x354a6e, side: THREE.DoubleSide }),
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
    new THREE.MeshBasicMaterial({ color: 0xfbbc04 }),
  );
  warmPanel.position.set(-14, 6, -8);
  envScene.add(floor, sunPanel, warmPanel);
  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

export class IstanbulWorld3D {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(SKY_MOODS.morning.fog.getHex(), 0.0041);

    this.isMobile = window.innerWidth <= 760;
    this.reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.3, 460);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.isMobile, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.25 : 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isMobile;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    this.scene.environment = makeStudioEnv(this.renderer);
    this.textures = buildTextureLibrary();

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

    // Animated world objects
    this.skyUniforms = null;
    this.sunDisc = null;
    this.litMaterials = [];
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
  }

  setShowAnnotations(show) {
    this.showAnnotations = show;
    this.annotationEls.forEach((el) => {
      if (!show) el.style.opacity = "0";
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
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPosition = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = mix(bottomColor, midColor, smoothstep(-0.05, 0.25, h));
          col = mix(col, topColor, smoothstep(0.22, 0.78, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(330, 32, 20), skyMat));

    this.sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(6.0, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff4dd, fog: false }),
    );
    this.sunDisc.position.set(120, 100, 115);
    this.scene.add(this.sunDisc);

    this.hemi = new THREE.HemisphereLight(0xbce2ff, 0xcab693, 1.0);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff4dd, 2.35);
    this.sun.position.set(58, 62, 68);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 5;
    this.sun.shadow.camera.far = 290;
    const d = 105;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.sun.shadow.bias = -0.0006;
    this.scene.add(this.sun);

    this.rim = new THREE.DirectionalLight(0x63c5f2, 0.55);
    this.rim.position.set(-55, 24, -45);
    this.scene.add(this.rim);
  }

  buildWorld() {
    this.buildWater();
    this.buildRealisticShoresAndHills();
    this.buildEminonuPromenade();
    this.buildGalataBridge();
    this.buildFerry();
    this.buildMaidensTower();
    this.buildGalataTower();
    this.buildBalatCihangirDistrict();
    this.buildOttomanMosque();
    this.buildPromptGates();
    this.buildRealPhotoPostcards();
    this.buildUnitHypersphere();
    this.buildMatryoshkaSanctuary();
    this.buildHybridRoundabout();
    this.buildBosphorusBridge();
    this.buildLeventSkylineAndDevFestConfPoint();
    this.buildCloudsAndGulls();

    // Live query beacon inside Zone C galaxy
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
  }

  buildWater() {
    this.waterGeo = new THREE.PlaneGeometry(260, 380, 60, 76);
    this.waterGeo.rotateX(-Math.PI / 2);
    this.waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b69be,
      roughness: 0.18,
      metalness: 0.16,
      clearcoat: 0.72,
      clearcoatRoughness: 0.15,
      bumpMap: this.textures.waterBump,
      bumpScale: 0.13,
      envMapIntensity: 1.25,
    });
    const water = new THREE.Mesh(this.waterGeo, this.waterMat);
    water.position.set(0, 0, -30);
    water.receiveShadow = true;
    this.scene.add(water);
  }

  buildRealisticShoresAndHills() {
    const cobbleMat = new THREE.MeshStandardMaterial({
      map: this.textures.cobble,
      bumpMap: this.textures.cobble,
      bumpScale: 0.08,
      roughness: 0.85,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: this.textures.stone,
      bumpMap: this.textures.stone,
      bumpScale: 0.11,
      roughness: 0.82,
    });
    const iznikMat = new THREE.MeshStandardMaterial({ map: this.textures.iznik, roughness: 0.34, metalness: 0.08 });

    // Clean stone waterfront promenades (Channel X -18 to +18 clear!)
    const euProm = new THREE.Mesh(new THREE.BoxGeometry(22, 2.2, 270), cobbleMat);
    euProm.position.set(-29, 0.7, -25);
    euProm.receiveShadow = true;
    this.scene.add(euProm);

    const euWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.45, 270), wallMat);
    euWall.position.set(-18.5, 0.82, -25);
    euWall.receiveShadow = true;
    this.scene.add(euWall);

    const euTrim = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.56, 115), iznikMat);
    euTrim.position.set(-17.75, 1.56, 56);
    this.scene.add(euTrim);

    const asProm = new THREE.Mesh(new THREE.BoxGeometry(22, 2.2, 270), cobbleMat);
    asProm.position.set(29, 0.7, -25);
    asProm.receiveShadow = true;
    this.scene.add(asProm);

    const asWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.45, 270), wallMat);
    asWall.position.set(18.5, 0.82, -25);
    asWall.receiveShadow = true;
    this.scene.add(asWall);

    // Sculpted Rolling Istanbul Terrain Hills (displaced heightfield mesh, NOT boxy blocks!)
    const makeRollingHills = (side) => {
      const geo = new THREE.PlaneGeometry(78, 275, 28, 56);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i += 1) {
        const lx = pos.getX(i); // -39 to +39
        const lz = pos.getZ(i);
        // Rise smoothly inland away from shoreline edge
        const inland = side === -1 ? Math.max(0, (34 - lx) / 68) : Math.max(0, (lx + 34) / 68);
        const h1 = Math.sin(lz * 0.045 + side) * 3.8 + Math.cos(lz * 0.022) * 4.2;
        const h2 = Math.sin(lx * 0.08 + lz * 0.03) * 1.6;
        const height = Math.max(0, inland * (10.5 + h1 + h2));
        pos.setY(i, height);
      }
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({
        color: side === -1 ? 0x529b58 : 0x4b9452,
        roughness: 0.92,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(side * 66, 1.75, -25);
      mesh.receiveShadow = true;
      return mesh;
    };
    this.scene.add(makeRollingHills(-1));
    this.scene.add(makeRollingHills(1));

    // Distant Istanbul Hillside Apartment Silhouettes with Twilight Lit Windows
    const aptWall = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.85 });
    const cityGlow = new THREE.MeshStandardMaterial({
      color: 0xffe4a0,
      emissive: 0xffb703,
      emissiveIntensity: 0.25,
      roughness: 0.3,
    });
    this.litMaterials.push(cityGlow);

    for (let i = 0; i < 24; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 84 - i * 10.5;
      // Leave clean space around Mosque (X -40, Z 64) and Levent skyline (Z < -125)
      if (z < -118 || (side === -1 && Math.abs(z - 64) < 16)) continue;
      const w = 3.2 + (i % 3) * 1.1;
      const h = 3.6 + (i % 4) * 1.4;
      const x = side * (44 + (i % 3) * 6.5);
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.6), aptWall);
      b.position.set(x, 3.8 + h * 0.5, z);
      b.castShadow = true;
      const wStrip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h * 0.45, 2.2), cityGlow);
      wStrip.position.set(x, 4.2 + h * 0.5, z);
      this.scene.add(b, wStrip);
    }

    // Layered Mediterranean Cypress & Stone Pine Trees
    const treeCoords = [
      [-23.5, 1.8, 99],
      [-26.5, 1.8, 82],
      [-28.0, 1.8, 56],
      [-32.5, 2.2, 38],
      [-33.5, 2.2, -2],
      [-24.5, 1.8, -42],
      [23.0, 1.8, 84],
      [25.0, 1.8, 52],
      [24.0, 1.8, 18],
      [28.5, 2.2, -16],
      [24.0, 1.8, -68],
    ];
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.9 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x2f8a47, roughness: 0.82 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x3ca357, roughness: 0.82 });
    treeCoords.forEach(([tx, ty, tz], i) => {
      const t = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.4, 8), trunkMat);
      trunk.position.y = 0.7;
      trunk.castShadow = true;
      for (let tier = 0; tier < 3; tier += 1) {
        const crown = new THREE.Mesh(
          new THREE.ConeGeometry(1.25 - tier * 0.28, 2.0, 10),
          i % 2 === 0 ? leafMat1 : leafMat2,
        );
        crown.position.y = 2.0 + tier * 1.15;
        crown.castShadow = true;
        t.add(crown);
      }
      t.add(trunk);
      t.position.set(tx, ty, tz);
      this.scene.add(t);
    });
  }

  buildEminonuPromenade() {
    const lanternGlow = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb703,
      emissiveIntensity: 0.25,
      roughness: 0.2,
    });
    this.litMaterials.push(lanternGlow);

    [94, 84, 76, 62].forEach((lz) => {
      const lamp = new THREE.Group();
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.13, 3.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x1e2b45, metalness: 0.5, roughness: 0.4 }),
      );
      pole.position.y = 1.8;
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), lanternGlow);
      globe.position.y = 3.7;
      lamp.add(pole, globe);
      lamp.position.set(-19.2, 1.8, lz);
      this.scene.add(lamp);
    });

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
    cart.position.set(-20.4, 1.8, 87.8);
    cart.rotation.y = 0.42;
    this.scene.add(cart);

    // Sculpted Tuxedo Street Cat on waterfront stone edge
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
    cat.position.set(-18.6, 1.9, 89.6);
    cat.rotation.y = -0.55;
    this.scene.add(cat);
  }

  buildGalataBridge() {
    // Realistic Two-Tier Galata Bridge: lower waterfront restaurant deck + steel truss + fishermen on top rail
    const bridge = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ map: this.textures.stone, roughness: 0.8 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x33476b, metalness: 0.55, roughness: 0.4 });
    const cafeGlow = new THREE.MeshStandardMaterial({
      color: 0xffe4a0,
      emissive: 0xffb703,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    this.litMaterials.push(cafeGlow);

    // Upper roadway deck (Y = 4.6)
    const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(38, 0.6, 5.8), stoneMat);
    upperDeck.position.y = 4.6;
    upperDeck.castShadow = true;
    upperDeck.receiveShadow = true;
    bridge.add(upperDeck);

    // Lower restaurant promenade deck (Y = 2.4) with warm illuminated dining bays
    const lowerDeck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.4, 5.2), steelMat);
    lowerDeck.position.y = 2.4;
    bridge.add(lowerDeck);

    [-12, -5, 5, 12].forEach((bx) => {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.5, 4.4), cafeGlow);
      bay.position.set(bx, 3.4, 0);
      bridge.add(bay);
    });

    // Side steel railings + tiny fishermen rods along the bridge!
    [-2.75, 2.75].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(38, 0.65, 0.16), steelMat);
      rail.position.set(0, 5.25, rz);
      bridge.add(rail);
    });
    [-9, -3, 4, 10].forEach((fx) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 2.4, 6), steelMat);
      rod.position.set(fx, 6.2, 3.2);
      rod.rotation.x = 0.52;
      bridge.add(rod);
    });

    [-14, -6, 6, 14].forEach((px) => {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 4.6, 12), stoneMat);
      pier.position.set(px, 2.1, 0);
      pier.castShadow = true;
      bridge.add(pier);
    });
    bridge.position.set(0, 0, 70);
    this.scene.add(bridge);

    // Stop 2 Token Cubes + Attention Arcs above Galata Bridge
    const tokenColors = [GDG.blue, GDG.yellow, GDG.red, GDG.green, GDG.sky];
    for (let i = 0; i < 5; i += 1) {
      const mat = new THREE.MeshPhysicalMaterial({
        color: tokenColors[i],
        roughness: 0.22,
        clearcoat: 0.6,
        emissive: tokenColors[i],
        emissiveIntensity: 0.2,
      });
      const cube = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), mat);
      cube.position.set(-6 + i * 3.0, 7.6, 68.5);
      cube.castShadow = true;
      this.tokenGroup.add(cube);
      this.tokenBlocks.push({ mesh: cube, baseY: 7.6, idx: i });
    }
    [
      [-6, 0],
      [-3, 6],
      [-6, 6],
      [0, 3],
    ].forEach(([x1, x2], idx) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(x1, 8.2, 68.5),
        new THREE.Vector3((x1 + x2) * 0.5, 11.0 + (idx % 2) * 1.4, 68.5),
        new THREE.Vector3(x2, 8.2, 68.5),
      );
      this.tokenGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(curve, 28, 0.085, 8, false),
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

    // Gentle rising funnel steam puffs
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
    f.position.set(0, 0.05, 50.0);
    f.rotation.y = Math.PI / 2 - 0.15;
    this.ferry = f;
    this.scene.add(f);
  }

  buildMaidensTower() {
    const k = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ map: this.textures.stone, roughness: 0.82 });
    const roofMat = new THREE.MeshStandardMaterial({ map: this.textures.roof, roughness: 0.75 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f2, roughness: 0.65 });

    const islet = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.8, 1.5, 18), stoneMat);
    islet.position.y = 0.55;
    islet.receiveShadow = true;

    const surf = new THREE.Mesh(
      new THREE.RingGeometry(5.5, 6.2, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.36, side: THREE.DoubleSide }),
    );
    surf.rotation.x = -Math.PI / 2;
    surf.position.y = 0.07;

    const quay = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.2, 0.45, 18), whiteMat);
    quay.position.y = 1.48;

    const hall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 3.4), whiteMat);
    hall.position.y = 2.8;
    hall.castShadow = true;
    const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.3, 4), roofMat);
    hallRoof.rotation.y = Math.PI / 4;
    hallRoof.position.y = 4.65;

    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.85, 5.8, 1.85), whiteMat);
    tower.position.set(0.7, 4.6, 0);
    tower.castShadow = true;

    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.25, 0.4, 14), stoneMat);
    balcony.position.set(0.7, 7.6, 0);

    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb703,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    this.litMaterials.push(lanternMat);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.2, 14), lanternMat);
    lantern.position.set(0.7, 8.35, 0);

    // Subtle warm lighthouse beacon cone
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
    this.lighthouseBeam.position.set(0.7, 8.4, 0);

    const cupola = new THREE.Mesh(
      new THREE.ConeGeometry(0.95, 2.0, 14),
      new THREE.MeshStandardMaterial({ color: 0x3b537a, metalness: 0.35, roughness: 0.45 }),
    );
    cupola.position.set(0.7, 9.9, 0);

    k.add(islet, surf, quay, hall, hallRoof, tower, balcony, lantern, this.lighthouseBeam, cupola);
    k.position.set(9.5, 0, 26.0);
    this.scene.add(k);
  }

  buildGalataTower() {
    const g = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: this.textures.stone,
      bumpMap: this.textures.stone,
      bumpScale: 0.14,
      roughness: 0.82,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xece3d0, roughness: 0.72 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x3b4d75, roughness: 0.55, metalness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b84c, metalness: 0.78, roughness: 0.25 });

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.7, 1.8, 24), stoneMat);
    plinth.position.y = 0.9;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 3.2, 14.2, 24), stoneMat);
    shaft.position.y = 7.4;
    shaft.castShadow = true;
    shaft.receiveShadow = true;

    [4.6, 9.8, 13.8].forEach((ry) => {
      const band = new THREE.Mesh(new THREE.TorusGeometry(3.05 - ry * 0.02, 0.14, 8, 28), trimMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = ry;
      g.add(band);
    });

    const balcony = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.1, 0.95, 24), trimMat);
    balcony.position.y = 14.6;
    balcony.castShadow = true;

    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 2.5, 24), stoneMat);
    gallery.position.y = 16.2;

    const winMat = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb703,
      emissiveIntensity: 0.4,
      roughness: 0.2,
    });
    this.litMaterials.push(winMat);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      const arch = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.52, 4, 8), winMat);
      arch.position.set(Math.cos(a) * 2.52, 16.2, Math.sin(a) * 2.52);
      g.add(arch);
    }

    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.98, 6.8, 24), slateMat);
    roof.position.y = 20.8;
    roof.castShadow = true;

    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.8, 10), goldMat);
    finial.position.y = 25.3;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), goldMat);
    orb.position.y = 24.7;

    g.add(plinth, shaft, balcony, gallery, roof, finial, orb);
    g.position.set(-27.0, 2.0, 18.0);
    this.scene.add(g);
  }

  buildBalatCihangirDistrict() {
    const colors = [0xf2c14e, 0xe87a5d, 0x63c5f2, 0x56b870, 0xf2e4c9, 0x5c8de8];
    const roofMat = new THREE.MeshStandardMaterial({ map: this.textures.roof, roughness: 0.78 });
    const winMat = new THREE.MeshStandardMaterial({
      color: 0xffe6a6,
      emissive: 0xffb703,
      emissiveIntensity: 0.32,
      roughness: 0.2,
    });
    this.litMaterials.push(winMat);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xfbf9f5, roughness: 0.7 });

    for (let i = 0; i < 6; i += 1) {
      const h = 4.6 + (i % 3) * 1.4;
      const w = 3.2;
      const house = new THREE.Group();
      const wallMat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        map: this.textures.facade,
        roughness: 0.78,
      });
      const groundFloor = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.45, 3.2), wallMat);
      groundFloor.position.y = h * 0.225;
      groundFloor.castShadow = true;
      groundFloor.receiveShadow = true;

      const upperFloor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, h * 0.55, 3.65), wallMat);
      upperFloor.position.set(0.2, h * 0.72, 0);
      upperFloor.castShadow = true;

      const cornice = new THREE.Mesh(new THREE.BoxGeometry(w + 0.55, 0.22, 3.85), trimMat);
      cornice.position.set(0.2, h + 0.08, 0);

      const pitched = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.45, 4), roofMat);
      pitched.rotation.y = Math.PI / 4;
      pitched.position.set(0.2, h + 0.88, 0);
      pitched.castShadow = true;

      [-0.75, 0.75].forEach((wz) => {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.72), trimMat);
        frame.position.set(w * 0.5 + 0.36, h * 0.72, wz);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.84, 0.54), winMat);
        glass.position.set(w * 0.5 + 0.37, h * 0.72, wz);
        house.add(frame, glass);
      });

      house.add(groundFloor, upperFloor, cornice, pitched);
      house.position.set(-34.0 - (i % 2) * 4.5, 2.0 + (i % 2) * 1.6, 30 - i * 4.8);
      this.scene.add(house);
    }

    const railMat = new THREE.MeshStandardMaterial({ color: 0xc9a84a, metalness: 0.75, roughness: 0.3 });
    [-22.65, -21.75].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 34), railMat);
      rail.position.set(rx, 1.84, 19);
      this.scene.add(rail);
    });

    const tram = new THREE.Group();
    const tramRed = new THREE.MeshStandardMaterial({ color: GDG.red, roughness: 0.32, metalness: 0.12 });
    const tramCream = new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.4 });
    const tLower = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.15, 4.6), tramRed);
    tLower.position.y = 0.92;
    tLower.castShadow = true;
    const tUpper = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.92, 4.45), tramCream);
    tUpper.position.y = 1.92;
    const tWin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.62, 3.8), winMat);
    tWin.position.y = 1.92;
    const tRoof = new THREE.Mesh(new THREE.CapsuleGeometry(0.82, 3.2, 6, 12), tramCream);
    tRoof.rotation.x = Math.PI / 2;
    tRoof.scale.set(1.0, 1.0, 0.32);
    tRoof.position.y = 2.48;
    const headlight = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), winMat);
    headlight.position.set(0, 1.0, 2.34);
    const panto = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 6, 4), railMat);
    panto.position.y = 3.0;
    tram.add(tLower, tUpper, tWin, tRoof, headlight, panto);
    tram.position.set(-22.2, 1.88, 20);
    this.tram = tram;
    this.scene.add(tram);
  }

  buildOttomanMosque() {
    const m = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ map: this.textures.stone, roughness: 0.8 });
    const leadMat = new THREE.MeshStandardMaterial({ color: 0x76859c, roughness: 0.5, metalness: 0.25 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b84c, metalness: 0.8, roughness: 0.25 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(11.5, 5.4, 11.5), stoneMat);
    base.position.y = 2.7;
    base.castShadow = true;
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 1.6, 22), stoneMat);
    drum.position.y = 6.0;
    const mainDome = new THREE.Mesh(new THREE.SphereGeometry(4.68, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), leadMat);
    mainDome.position.y = 6.7;
    mainDome.castShadow = true;
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 1.8, 8), goldMat);
    finial.position.y = 12.1;

    [-4.3, 4.3].forEach((dz) => {
      const sub = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), leadMat);
      sub.position.set(0, 5.3, dz);
      m.add(sub);
    });

    [
      [-6.4, -6.4],
      [6.4, -6.4],
      [-6.4, 6.4],
      [6.4, 6.4],
    ].forEach(([mx, mz]) => {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 14.5, 12), stoneMat);
      shaft.position.set(mx, 7.25, mz);
      shaft.castShadow = true;
      const serefe = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.42, 0.45, 12), stoneMat);
      serefe.position.set(mx, 10.9, mz);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.8, 12), leadMat);
      spire.position.set(mx, 15.9, mz);
      m.add(shaft, serefe, spire);
    });

    m.add(base, drum, mainDome, finial);
    m.position.set(-40, 2.0, 64);
    this.scene.add(m);
  }

  buildPromptGates() {
    const gates = new THREE.Group();
    const makeArch = (color, z) => {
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
      a.position.set(-21.5, 1.8, z);
      return a;
    };
    gates.add(makeArch(GDG.blue, 39));
    gates.add(makeArch(GDG.green, 33));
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
    mediaRing.position.set(-21.5, 4.9, 27);
    gates.add(mediaRing);
    this.promptGatesGroup = gates;
    this.scene.add(gates);
  }

  buildRealPhotoPostcards() {
    // Architectural framed real Wikimedia Commons Istanbul postcards placed cleanly at key stops
    const loader = new THREE.TextureLoader();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x14213d, roughness: 0.45, metalness: 0.2 });
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.5 });

    const cards = [
      { file: "balik-ekmek.jpg", pos: [-16.2, 4.1, 84.5], rotY: -0.45, w: 4.4, h: 3.0 },
      { file: "galata-kulesi.jpg", pos: [-21.5, 5.2, 14.5], rotY: 0.65, w: 3.2, h: 4.4 },
      { file: "balat.jpg", pos: [-27.5, 5.2, 23.0], rotY: 1.15, w: 4.4, h: 3.1 },
      { file: "kiz-kulesi.jpg", pos: [14.5, 4.6, 26.0], rotY: -0.95, w: 4.2, h: 2.9 },
      { file: "bogazici-koprusu.jpg", pos: [20.5, 5.0, -90.0], rotY: -0.55, w: 4.8, h: 3.1 },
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
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, c.h * 0.65, 8), frameMat);
      leg.position.y = -c.h * 0.72;

      grp.add(border, matBoard, photo, photoBack, leg);
      grp.position.set(...c.pos);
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
    grp.position.set(0, 11.0, -18.0);
    this.unitSphereGroup = grp;
    this.scene.add(grp);
  }

  buildMatryoshkaSanctuary() {
    const island = new THREE.Mesh(
      new THREE.CylinderGeometry(10.5, 11.4, 1.2, 36),
      new THREE.MeshStandardMaterial({ map: this.textures.stone, color: 0x3b4d70, roughness: 0.55 }),
    );
    island.position.set(0, 0.4, -58.0);
    island.receiveShadow = true;
    this.scene.add(island);

    const rimGlow = new THREE.Mesh(
      new THREE.TorusGeometry(10.4, 0.14, 10, 48),
      new THREE.MeshStandardMaterial({ color: GDG.sky, emissive: GDG.sky, emissiveIntensity: 0.85 }),
    );
    rimGlow.rotation.x = Math.PI / 2;
    rimGlow.position.set(0, 1.05, -58.0);
    this.scene.add(rimGlow);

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
      grp.position.set(s.x, 1.0, -58.0);
      this.scene.add(grp);
      this.matryoshkaTowers.set(s.dim, { group: grp, mat: glassMat });
    });
  }

  buildHybridRoundabout() {
    const r = new THREE.Group();
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(6.4, 6.8, 0.65, 32),
      new THREE.MeshStandardMaterial({ color: 0x182b52, roughness: 0.6 }),
    );
    plaza.position.y = 0.32;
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
    r.position.set(24.0, 1.8, -38.0);
    this.scene.add(r);
  }

  buildBosphorusBridge() {
    const b = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xdce4f0, metalness: 0.45, roughness: 0.38 });
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x2a3b5c, roughness: 0.65 });
    const cableMat = new THREE.MeshStandardMaterial({ color: GDG.sky, emissive: GDG.sky, emissiveIntensity: 0.75 });
    this.litMaterials.push(cableMat);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(76, 1.0, 5.4), deckMat);
    deck.position.y = 10.5;
    deck.castShadow = true;
    b.add(deck);

    [-17, 17].forEach((tx) => {
      const caisson = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 2.2, 7.2),
        new THREE.MeshStandardMaterial({ map: this.textures.stone }),
      );
      caisson.position.set(tx, 1.1, 0);
      b.add(caisson);
      [-2.4, 2.4].forEach((tz) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1.15, 25.0, 1.1), steelMat);
        leg.position.set(tx, 13.5, tz);
        leg.castShadow = true;
        b.add(leg);
      });
      [15.0, 20.5, 25.2].forEach((by) => {
        const cross = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.9, 5.8), steelMat);
        cross.position.set(tx, by, 0);
        b.add(cross);
      });
    });

    const hangerMat = new THREE.MeshStandardMaterial({ color: 0x9ec5f0, metalness: 0.5, roughness: 0.35 });
    [-2.4, 2.4].forEach((cz) => {
      const centerCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-17, 25.6, cz),
        new THREE.Vector3(0, 10.6, cz),
        new THREE.Vector3(17, 25.6, cz),
      );
      b.add(new THREE.Mesh(new THREE.TubeGeometry(centerCurve, 40, 0.19, 8, false), cableMat));
      for (let i = 1; i <= 11; i += 1) {
        const pt = centerCurve.getPoint(i / 12);
        const h = Math.max(0.4, pt.y - 10.9);
        const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, h, 6), hangerMat);
        hanger.position.set(pt.x, 10.9 + h * 0.5, cz);
        b.add(hanger);
      }
      const leftCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-37, 10.7, cz),
        new THREE.Vector3(-27, 15.2, cz),
        new THREE.Vector3(-17, 25.6, cz),
      );
      b.add(new THREE.Mesh(new THREE.TubeGeometry(leftCurve, 22, 0.16, 8, false), cableMat));
      const rightCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(17, 25.6, cz),
        new THREE.Vector3(27, 15.2, cz),
        new THREE.Vector3(37, 10.7, cz),
      );
      b.add(new THREE.Mesh(new THREE.TubeGeometry(rightCurve, 22, 0.16, 8, false), cableMat));
    });

    [
      { color: GDG.green, z: -1.8, duration: 850 },
      { color: GDG.sky, z: -0.9, duration: 1450 },
      { color: GDG.yellow, z: 0.0, duration: 1850 },
      { color: GDG.red, z: 0.9, duration: 2450 },
      { color: GDG.blue, z: 1.8, duration: 1180 },
    ].forEach((p) => {
      const pod = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.32, 1.8, 6, 12),
        new THREE.MeshPhysicalMaterial({
          color: p.color,
          roughness: 0.18,
          clearcoat: 1,
          emissive: p.color,
          emissiveIntensity: 0.85,
        }),
      );
      pod.rotation.z = Math.PI / 2;
      pod.position.set(-32, 11.4, p.z);
      b.add(pod);
      this.racePods.push({ mesh: pod, duration: p.duration });
    });

    b.position.set(0, 0, -102);
    this.scene.add(b);
  }

  buildLeventSkylineAndDevFestConfPoint() {
    // Zone F (Z = -148): Recognizable Levent Glass Skyscraper District + Wyndham Grand Istanbul Levent (Conf Point!)
    const p = new THREE.Group();
    const marbleMat = new THREE.MeshStandardMaterial({ map: this.textures.cobble, color: 0xf7f5f0, roughness: 0.55 });
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 17.8, 1.5, 42), marbleMat);
    deck.position.y = 0.75;
    deck.receiveShadow = true;
    p.add(deck);

    // 4 Sweeping GDG Conference Pavilion Arches
    [GDG.blue, GDG.red, GDG.yellow, GDG.green].forEach((c, i) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(6.8 + i * 1.25, 0.4, 14, 48, Math.PI),
        new THREE.MeshPhysicalMaterial({
          color: c,
          roughness: 0.2,
          clearcoat: 0.85,
          emissive: c,
          emissiveIntensity: 0.2,
        }),
      );
      arch.position.set(0, 1.5, -2.5 + i * 1.45);
      arch.castShadow = true;
      p.add(arch);
    });

    // Floating EmbeddingGemma 2 Crystal Emblem + Rotating Conference Point Ring
    this.devfestGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(2.1, 0),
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

    // Recognizable Levent Business District Glass Skyscrapers behind the pavilion (Wyndham Grand Levent!)
    const glassMat = new THREE.MeshPhysicalMaterial({
      map: this.textures.glassTower,
      roughness: 0.14,
      metalness: 0.35,
      clearcoat: 1.0,
      emissive: 0x1b3a6b,
      emissiveIntensity: 0.28,
    });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf5, metalness: 0.5, roughness: 0.3 });
    const towers = [
      { x: -16, z: -14, w: 6.2, h: 24, d: 6.2 },
      { x: -6.5, z: -17, w: 7.4, h: 31, d: 6.8, isVenue: true }, // Wyndham Grand Istanbul Levent!
      { x: 6.5, z: -16, w: 6.5, h: 26, d: 6.2 },
      { x: 16.5, z: -13, w: 5.8, h: 21, d: 5.8 },
    ];
    towers.forEach((tw) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(tw.w, tw.h, tw.d), glassMat);
      b.position.set(tw.x, tw.h * 0.5 + 1.0, tw.z);
      b.castShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(tw.w + 0.35, 0.5, tw.d + 0.35), trimMat);
      cap.position.set(tw.x, tw.h + 1.2, tw.z);
      p.add(b, cap);
      if (tw.isVenue) {
        // Illuminated Conference Point spire beacon atop Wyndham Grand Levent!
        const spire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.12, 0.22, 6.5, 10),
          new THREE.MeshStandardMaterial({ color: GDG.red, emissive: GDG.red, emissiveIntensity: 0.85 }),
        );
        spire.position.set(tw.x, tw.h + 4.4, tw.z);
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.65, 16, 14),
          new THREE.MeshBasicMaterial({ color: GDG.yellow }),
        );
        beacon.position.set(tw.x, tw.h + 7.6, tw.z);
        p.add(spire, beacon);
      }
    });

    // Crisp M2 / M6 Levent Metro Entrance Canopy on the right edge of the plaza
    const metro = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 2.4, 2.8),
      new THREE.MeshPhysicalMaterial({ color: GDG.green, roughness: 0.25, clearcoat: 0.7 }),
    );
    metro.position.set(11.5, 2.7, 3.2);
    p.add(metro);

    p.position.set(0, 0, -148);
    this.scene.add(p);
  }

  buildCloudsAndGulls() {
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    for (let i = 0; i < 14; i += 1) {
      const c = new THREE.Group();
      for (let j = 0; j < 4; j += 1) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.1 + (j === 1 ? 0.9 : 0), 12, 10), cloudMat);
        puff.position.set((j - 1.5) * 1.8, j === 1 ? 0.55 : 0, (j % 2) * 0.6);
        puff.scale.set(1.2, 0.65, 1.0);
        c.add(puff);
      }
      c.position.set(-75 + i * 12, 36 + (i % 3) * 5, 78 - i * 19);
      this.scene.add(c);
      this.clouds.push(c);
    }

    const gullMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    for (let i = 0; i < 8; i += 1) {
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
        radius: 9 + i * 2.2,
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
      const mapPos = new THREE.Vector3(doc.map[0] * 11.5, 5.2 + doc.map[1] * 3.8, -18.0 + doc.map[2] * 10.5);
      const semPos = new THREE.Vector3(doc.sem[0] * 11.5, 11.5 + doc.sem[1] * 5.8, -18.0 + doc.sem[2] * 10.5);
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
      const mapPos = new THREE.Vector3(img.map[0] * 11.5, 6.2 + img.map[1] * 3.8, -18.0 + img.map[2] * 10.5);
      const semPos = new THREE.Vector3(img.sem[0] * 11.5, 11.5 + img.sem[1] * 5.8, -18.0 + img.sem[2] * 10.5);
      mesh.position.copy(mapPos);
      this.galaxyGroup.add(mesh);
      this.galaxyPhotos.push({ img, mesh, mapPos, semPos });
    });

    this.selectGalaxyDoc("balik-ekmek", false);
  }

  showQueryBeacon(vec3d) {
    if (!this.queryBeacon || !Array.isArray(vec3d) || vec3d.length < 3) return;
    this.queryBeacon.position.set(vec3d[0] * 11.5, 11.5 + vec3d[1] * 5.8, -18.0 + vec3d[2] * 10.5);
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
      this.sun.position.set(...mood.sunPos);
      this.hemi.color.copy(mood.hemiSky);
      this.hemi.groundColor.copy(mood.hemiGround);
      this.waterMat.color.copy(mood.water);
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
    const start = new THREE.Vector3(-14.0, 5.2, 28.0);
    const end = new THREE.Vector3(...destPos);
    const mid = start.clone().lerp(end, 0.5);
    mid.y += 9.5;
    this.remixCurve = new THREE.QuadraticBezierCurve3(start, mid, end);

    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(this.remixCurve, 36, 0.14, 10, false),
      new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.75 }),
    );
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 16, 14),
      new THREE.MeshStandardMaterial({ color: GDG.red, emissive: GDG.red, emissiveIntensity: 0.85 }),
    );
    beacon.position.copy(end);
    this.remixSpark = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 14, 12),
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
      p.mesh.position.x = -32;
    });
  }

  updateAnnotations() {
    if (!this.showAnnotations || !this.annotationEls.size) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isNarrow = w <= 760;
    const cardLeftGuard = isNarrow || document.body.classList.contains("hud-hidden") ? 24 : Math.min(565, w * 0.46);
    const bottomGuard = isNarrow ? h * 0.45 : 106;

    LANDMARK_ANNOTATIONS.forEach((ann) => {
      const el = this.annotationEls.get(ann.id);
      if (!el) return;
      const visibleForStop = ann.stops.includes(this.stopIndex);
      if (!visibleForStop) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }

      if (ann.dynamicFerry && this.ferry) {
        this._projVec.set(this.ferry.position.x, 6.2, this.ferry.position.z);
      } else {
        this._projVec.set(...ann.pos);
      }

      this._projVec.project(this.camera);
      const inFront = this._projVec.z < 1 && this._projVec.z > -1;
      const sx = (this._projVec.x * 0.5 + 0.5) * w;
      const sy = (-this._projVec.y * 0.5 + 0.5) * h;

      const onScreen = inFront && sx > cardLeftGuard && sx < w - 36 && sy > 96 && sy < h - bottomGuard;
      if (!onScreen) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        return;
      }

      el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -100%)`;
      el.style.opacity = "1";
      el.style.pointerEvents = "auto";
    });
  }

  bindEvents() {
    window.addEventListener("resize", () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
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
    this.currentPos.lerp(desiredPos, this.reducedMotion ? 1.0 : 0.052);
    const bob = this.reducedMotion
      ? 0
      : moveDist > 0.3
        ? Math.sin(t * 7.2) * Math.min(0.24, moveDist * 0.015)
        : Math.sin(t * 1.4) * 0.035;
    this.camera.position.set(this.currentPos.x, this.currentPos.y + bob, this.currentPos.z);

    const desiredLook = this.targetLook.clone().add(this.walkOffset);
    this.currentLook.lerp(desiredLook, this.reducedMotion ? 1.0 : 0.058);
    const dir = this.currentLook.clone().sub(this.camera.position);
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.lookYawOffset);
    const lookPoint = this.camera.position.clone().add(dir);
    lookPoint.y += this.lookPitchOffset * 12;
    this.camera.lookAt(lookPoint);

    // 3. Sky Dome, Sun & Lighting
    const mood = SKY_MOODS[CAMERA_STOPS[this.stopIndex]?.mood || "morning"];
    this.skyUniforms.topColor.value.lerp(mood.top, 0.04);
    this.skyUniforms.midColor.value.lerp(mood.mid, 0.04);
    this.skyUniforms.bottomColor.value.lerp(mood.horizon, 0.04);
    this.scene.fog.color.lerp(mood.fog, 0.04);
    this.sun.color.lerp(mood.sun, 0.04);
    this.sun.intensity += (mood.sunInt - this.sun.intensity) * 0.04;
    this.sun.position.lerp(new THREE.Vector3(...mood.sunPos), 0.04);
    this.sunDisc.position.copy(this.sun.position).multiplyScalar(2.1);
    this.sunDisc.material.color.lerp(mood.sun, 0.05);
    this.hemi.color.lerp(mood.hemiSky, 0.04);
    this.hemi.groundColor.lerp(mood.hemiGround, 0.04);
    this.waterMat.color.lerp(mood.water, 0.04);
    this.litMaterials.forEach((m) => {
      m.emissiveIntensity += (mood.glow - m.emissiveIntensity) * 0.04;
    });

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
      this.ferry.position.x = Math.sin(t * 0.22) * 7.2;
      this.ferry.position.y = 0.06 + Math.sin(t * 2.0) * 0.1;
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
    if (this.tram) this.tram.position.z = 19 + Math.sin(t * 0.34) * 9.5;

    this.clouds.forEach((c, i) => {
      c.position.x += 0.014 + (i % 3) * 0.004;
      if (c.position.x > 85) c.position.x = -85;
    });
    this.gulls.forEach((g) => {
      const ang = t * g.speed + g.phase;
      g.group.position.set(
        Math.cos(ang) * g.radius,
        g.y + Math.sin(t * 2 + g.phase) * 0.35,
        52 + Math.sin(ang) * g.radius,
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
      this.vecCurrentAngle += (this.vecTargetAngle - this.vecCurrentAngle) * 0.08;
      this.vecArrowB.rotation.z = 0.42 - this.vecCurrentAngle;
      if (this.spherePulse > 0.01) {
        this.spherePulse = Math.max(0, this.spherePulse - 0.018);
        this.spherePulseRing.scale.setScalar(1 + (1 - this.spherePulse) * 0.75);
        this.spherePulseRing.material.opacity = this.spherePulse * 0.85;
      }
    }
    if (this.galaxyGroup.visible && this.galaxyNodes.length) {
      const prev = this.galaxyMorph;
      this.galaxyMorph += (this.galaxyTargetMorph - this.galaxyMorph) * 0.06;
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
      r.age += 0.016;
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
      this.remixT = (this.remixT + 0.012) % 1;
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
        p.mesh.position.x = -32 + eased * 64;
        if (frac < 1) running = true;
      });
      if (!running) this.raceRunning = false;
    }

    this.renderer.render(this.scene, this.camera);
    this.updateAnnotations();
  }
}
