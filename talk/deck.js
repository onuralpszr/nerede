/* 12-stop EmbeddingGemma 2 + Nerede talk deck: cover, 12 stops, closing. Numbers come from live.json or the live API. */

import { CAMERA_STOPS, IstanbulWorld3D, LANDMARK_ANNOTATIONS } from "./world3d.js";

/* Istanbul photos used on the slides. Author and license copied from data/images.jsonl. */
const PHOTOS = {
  "yeni-cami": { title: "Yeni Cami", author: "Jorge Franganillo", license: "CC BY 2.0", pos: "50% 55%" },
  "galata-koprusu": { title: "Galata Köprüsü", author: "Rrburke", license: "CC BY-SA 3.0", pos: "50% 45%" },
  "kiz-kulesi": { title: "Kız Kulesi", author: "Jorge Franganillo", license: "CC BY 2.0", pos: "50% 55%" },
  camlica: { title: "Çamlıca Hill", author: "POLISEO", license: "CC BY-SA 2.0", pos: "50% 45%" },
  karakoy: { title: "Karaköy", author: "A.Savin", license: "FAL", pos: "50% 45%" },
  "bogaz-turu": { title: "Boğaz vapur turu", author: "Ail Subway", license: "CC BY 3.0", pos: "50% 60%" },
  balat: { title: "Fener-Balat", author: "Antoloji", license: "CC BY-SA 4.0", pos: "50% 40%" },
  "galata-kulesi": { title: "Galata Kulesi", author: "A.Savin", license: "FAL", pos: "50% 28%" },
  ortakoy: { title: "Ortaköy", author: "flowcomm", license: "CC BY 2.0", pos: "50% 62%" },
  kuzguncuk: { title: "Kuzguncuk", author: "Esin Üstün from Istanbul, Turkey", license: "CC BY 2.0", pos: "50% 35%" },
  "bogazici-koprusu": {
    title: "Bosphorus Bridge (15 July Martyrs Bridge)",
    author: "Huseyinakbas63",
    license: "CC BY 4.0",
    pos: "50% 55%",
  },
  levent: { title: "Levent", author: "Ben Morlok", license: "CC BY-SA 2.0", pos: "50% 60%" },
  ayasofya: { title: "Ayasofya", author: "Adli Wahid", license: "CC BY-SA 3.0", pos: "50% 50%" },
};

const COVER_PHOTOS = ["yeni-cami", "galata-kulesi", "kiz-kulesi", "bogazici-koprusu"];
const END_PHOTOS = ["bogaz-turu", "balat", "levent"];

const AUDIO_META = {
  fasil: {
    label: "Saz semaisi (kemençe & oud, before 1939)",
    short: "Saz semaisi",
    sub: "Public domain · Gallica",
    color: 0xfbbc04,
  },
  tea: { label: "Tea pour", short: "Tea pour", sub: "Public domain · chocoholic", color: 0x34a853 },
  tram: { label: "Tram bell (Sydney)", short: "Tram bell", sub: "CC BY-SA 4.0 · Andy Mabbett", color: 0xea4335 },
  vapur: { label: "Ship horn", short: "Ship horn", sub: "CC0 1.0 · Tvabutzku1234", color: 0x4285f4 },
  rain: { label: "Rain", short: "Rain", sub: "CC BY-SA 3.0 · Nicholas Gemini", color: 0x63c5f2 },
  marti: { label: "Gulls", short: "Gulls", sub: "CC BY-SA 4.0 · Cedric Mroczko", color: 0x4285f4 },
};

const VISION_PRESET_LIST = [
  { id: "kediler", label: "Cat", file: "kediler.jpg", credit: "Wikimedia Commons · query_images/kediler.jpg" },
  { id: "kunefe", label: "Künefe", file: "kunefe.jpg", credit: "Wikimedia Commons · query_images/kunefe.jpg" },
  {
    id: "turk-kahvesi",
    label: "Coffee",
    file: "turk-kahvesi.jpg",
    credit: "Wikimedia Commons · query_images/turk-kahvesi.jpg",
  },
  { id: "doner", label: "Döner", file: "doner.jpg", credit: "Wikimedia Commons · query_images/doner.jpg" },
  { id: "simit", label: "Simit", file: "simit.jpg", credit: "Wikimedia Commons · query_images/simit.jpg" },
];

const REMIX_STOPS = [
  {
    key: "galata+cami",
    label: 'Galata + "cami"',
    req: { base_place_id: "galata-kulesi", add_text: "cami", add_weight: 1.0 },
    dest: [-40.0, 14.0, 64.0],
    color: 0x4285f4,
  },
  {
    key: "ferry+tren",
    label: 'Ferry + "tren"',
    req: { base_place_id: "bogaz-turu", add_text: "tren", add_weight: 1.0 },
    dest: [-22.0, 5.5, 20.0],
    color: 0xea4335,
  },
  {
    key: "balik+tatli",
    label: 'Balık ekmek + "tatlı"',
    req: { base_place_id: "balik-ekmek", add_text: "tatlı", add_weight: 1.0 },
    dest: [-20.0, 4.5, 88.0],
    color: 0xfbbc04,
  },
  {
    key: "bazaar+tatli",
    label: 'Kapalıçarşı + "tatlı"',
    req: { base_place_id: "kapalicarsi", add_text: "tatlı", add_weight: 1.0 },
    dest: [-34.0, 7.5, 26.0],
    color: 0x34a853,
  },
];

const ROUTER_KEYS = [
  { id: "manzara", label: "manzara" },
  { id: "tatli", label: "tatlı" },
  { id: "muze", label: "müze" },
  { id: "vapur", label: "vapur" },
  { id: "vapur-turu", label: "vapur turu" },
  { id: "bilet", label: "bilet" },
];

const STOPS = [
  {
    time: "00:00",
    place: "Eminönü Waterfront",
    photo: "yeni-cami",
    title: "Nerede? Semantic search for Istanbul",
    points: [
      "Turkish and English search over <strong>147 docs and 106 photos</strong> with EmbeddingGemma 2.",
      "The two questions below share <strong>0 words</strong>, yet both find the same place first.",
    ],
    code: {
      file: "workshop/01_hello_embeddings.py",
      src: `model = SentenceTransformer(
    "google/embeddinggemma-2",
    device=pick_torch_device(),
    config_kwargs={"vision_config": None, "audio_config": None},
)
doc_emb = model.encode(documents, prompt_name="Document")
query_emb = model.encode(queries, prompt_name="SearchQuery")
scores = model.similarity(query_emb, doc_emb)`,
    },
    notes:
      "Welcome to DevFest Istanbul 2026! Click Music: On for soft ambient Bosphorus chords. Start with our real recorded hook from live.json: 'nerede balik ekmek yenir?' and 'best fish sandwich near the bridge' share zero words, yet cosine similarity is 0.745 and both find Balik ekmek first (0.827 and 0.760)!",
  },
  {
    time: "02:30",
    place: "Galata Bridge",
    photo: "galata-koprusu",
    title: "How EmbeddingGemma 2 turns text into vectors",
    points: [
      "A <strong>270M</strong> text encoder reads 100+ languages in an <strong>8,192 token</strong> window.",
      "Attention blends context, then pooling and L2 normalization give one <strong>768d</strong> unit vector.",
    ],
    code: {
      file: "nerede/embedders.py",
      src: `def _normalize(v: np.ndarray) -> np.ndarray:
    v = np.asarray(v, dtype=np.float32)
    return v / np.linalg.norm(v, axis=-1, keepdims=True)

# Setting an encoder config to None skips loading it: text-only is 270M params, not 740M.
config_kwargs = {}
if "image" not in modalities:
    config_kwargs["vision_config"] = None
if "audio" not in modalities:
    config_kwargs["audio_config"] = None`,
    },
    notes:
      "Walk onto Galata Bridge. EmbeddingGemma 2 (270M text encoder, 8,192 tokens, 100+ languages) splits text into subword tokens, blends context across layers via self-attention, then mean-pools and L2-normalizes into 768 floats.",
  },
  {
    time: "05:30",
    place: "Unit Hypersphere",
    photo: "kiz-kulesi",
    title: "Task prompts and cosine geometry",
    points: [
      "Retrieval is asymmetric: queries and documents get different prefixes, media gets none.",
      "Unit length vectors turn cosine similarity into one dot product, <code>a @ b</code>.",
    ],
    code: {
      file: "nerede/prompts.py",
      src: `def query(text: str, task: str = "search result") -> str:
    return f"task: {task} | query: {_plain(text)}"

def document(text: str, title: str = "none") -> str:
    return f"title: {_plain(title)} | text: {_plain(text)}"`,
    },
    notes:
      "Two practical rules from nerede/prompts.py: retrieval is asymmetric (query prefix vs document prefix), and L2-normalization turns cosine similarity into one dot product (a @ b). Real 768d pairs: Galata Kulesi + Kiz Kulesi 0.847, Ayasofya + Blue Mosque 0.751, Balik ekmek + Simit 0.717, Balik ekmek + Topkapi Palace 0.611.",
  },
  {
    time: "08:30",
    place: "Bosphorus Overview",
    photo: "camlica",
    title: "Building and searching a tiny vector index",
    points: [
      "All <strong>147 docs and 106 photos</strong> live in one NumPy matrix.",
      "Morph the vectors from map coordinates into their 256d PCA neighborhoods.",
    ],
    code: {
      file: "nerede/index.py",
      src: `scores = truncate(self.vectors, dim) @ truncate(query_vector, dim)
if text is not None:
    scores = scores + self.boosts(text, intent)
scores[~keep] = -np.inf
order = np.argsort(-scores)[: min(k, int(keep.sum()))]`,
    },
    notes:
      "All 147 docs and 106 photos sit in one NumPy matrix in nerede/index.py. Click 'Morph to Meaning' to watch the 253 real EmbeddingGemma 2 vectors fly from Bosphorus geography into semantic neighborhoods!",
  },
  {
    time: "11:30",
    place: "Karaköy Modality Gates",
    photo: "karakoy",
    title: "One checkpoint, four modalities",
    points: [
      "Load only the encoders you need. Every encoder writes into the same 768d space.",
      "Images, audio and video go in raw, with no text prefix. Apache 2.0.",
    ],
    code: {
      file: "nerede/embedders.py",
      src: `config_kwargs = {}
if "image" not in modalities:
    config_kwargs["vision_config"] = None
if "audio" not in modalities:
    config_kwargs["audio_config"] = None
self.model = SentenceTransformer(MODEL_ID, device=self.device, config_kwargs=config_kwargs)`,
    },
    notes:
      "Load only the encoders you need: 270M text, +170M vision (280 tokens/img), +300M audio (16 kHz, 25 tok/s, 5.5 min), or all 740M with video. Every encoder writes to the same 768d sphere, and media takes no text prefix.",
  },
  {
    time: "14:00",
    place: "Şehir Hatları Ferry",
    photo: "bogaz-turu",
    title: "Audio embeddings and the modality gap",
    points: [
      "Real clips go in at <strong>16 kHz</strong>, encoded at <strong>25 tokens per second</strong>.",
      "Subtracting the mean clip vector (<code>center=True</code>) brings out what is unique to each sound.",
    ],
    code: {
      file: "app/talk.py",
      src: `def _centered(vector: np.ndarray, bundled: dict) -> np.ndarray:
    return vector if bundled["mean"] is None else _normalize(vector - bundled["mean"])

vector = bundled["vectors"][preset] if preset else (await run_in_threadpool(_embed_audio, [wave]))[0]
if center:
    vector = _centered(vector, bundled)
places = main.index.search(vector, k=k, dim=dim, collection="places")`,
    },
    notes:
      "Real CC0/CC-BY clips from data/audio/. Highlight the modality gap insight from app/talk.py: raw audio embeddings cluster tightly around one shared 'this is audio' direction, so subtracting the mean clip vector (center=True) surfaces what is unique to each sound. Keep focus on saz semaisi, tea pour, and tram bell!",
  },
  {
    time: "16:30",
    place: "Balat & Cihangir",
    photo: "balat",
    title: "Photo search and region vision",
    points: [
      "27 unseen Istanbul photos score <strong>0.74 top-1</strong> and <strong>0.85 top-3</strong>.",
      "COCO calls simit a donut, yet EmbeddingGemma 2 still ranks <strong>Simit</strong> first.",
    ],
    code: {
      file: "app/talk.py",
      src: `found = await run_in_threadpool(find, image, min_conf, max_boxes)
detect_ms = _ms(start)
vectors = await run_in_threadpool(model.embed_images, [image, *(crop(image, d["box"]) for d in found)])`,
    },
    notes:
      "Unseen photos from data/query_images/ (not in the index, so not circular!): on kediler.jpg the COCO detector finds cat (0.999) and EmbeddingGemma 2 finds Istanbul'un kedileri. On simit.jpg, COCO calls it a 'donut', yet EmbeddingGemma 2 still matches Simit first!",
  },
  {
    time: "19:00",
    place: "Galata Tower",
    photo: "galata-kulesi",
    title: "Photo plus words: vector algebra",
    points: [
      "Shipping in <code>app/main.py</code>: add a photo vector and a word vector, then re-normalize.",
      "Galata plus <em>cami</em> lands on Süleymaniye. Ferry plus <em>tren</em> lands on Tünel and Marmaray.",
    ],
    code: {
      file: "app/main.py",
      src: `if q and q.strip():  # photo + words: one query vector, normalize(photo + text)
    text = (await run_in_threadpool(embedder.embed, [query(q)]))[0]
    vector = (vector + text) / np.linalg.norm(vector + text)
places = index.search_by_photo(vector, k=k, dim=dim)`,
    },
    notes:
      "Shipping in app/main.py: add a photo vector and a word vector at weight 1.0, then re-normalize. Real outputs: Galata + 'cami' lands on Suleymaniye, Rustem Pasa, and Blue Mosque! Ferry + 'tren' lands on Tunel, Golden Horn Metro Bridge, and Marmaray!",
  },
  {
    time: "21:00",
    place: "Matryoshka Island",
    photo: "ortakoy",
    title: "Matryoshka truncation: 768d to 256d",
    points: [
      "Coarse meaning sits in the first dimensions. <strong>256d keeps 0.97 recall@3</strong> at a third of the size.",
      "Always re-normalize right after slicing, or ranking degrades.",
    ],
    code: {
      file: "nerede/index.py",
      src: `def truncate(vectors: np.ndarray, dim: int) -> np.ndarray:
    """Matryoshka: keep the first \`dim\` values, then re-normalize (skipping this silently hurts ranking)."""
    v = vectors[..., :dim]
    return v / np.linalg.norm(v, axis=-1, keepdims=True)`,
    },
    notes:
      "Measured on our 72 bilingual queries (docs/en/workshop/3-measure.md): 768d recall@3 is 0.97, 512d is 0.99, 256d stays 0.97 at one-third the storage (1,024 B/doc), and 128d is 0.86. Always re-normalize right after slicing!",
  },
  {
    time: "23:30",
    place: "Üsküdar Roundabout",
    photo: "kuzguncuk",
    title: "Fixing short queries with routing",
    points: [
      "One-word queries score <strong>0.68</strong> precision@5 with plain vectors.",
      "A zero-shot <code>Router</code> and a small BM25 boost lift it to <strong>0.83</strong> (0.86 with LiteRT).",
    ],
    code: {
      file: "nerede/router.py",
      src: `class Router:
    def route(self, text: str) -> tuple[str, float]:
        scores = self.vectors @ self.embedder.embed(
            [classification(text)]
        )[0]
        best = int(np.argmax(scores))
        return self.labels[best], float(scores[best])`,
    },
    notes:
      "One-word queries drop to 0.68 precision@5 with plain vectors. Zero-shot Router (task: classification) + small BM25 boost for 1 to 2 words lifts precision@5 to 0.83 with PyTorch (0.86 with LiteRT). Try 'manzara', 'bilet', or 'vapur turu'!",
  },
  {
    time: "25:30",
    place: "15 July Martyrs Bridge",
    photo: "bogazici-koprusu",
    title: "One index, every runtime",
    points: [
      "Build once with PyTorch, then query on OpenVINO, LiteRT or browser WebGPU.",
      "Cosine against PyTorch stays between <strong>0.985 and 1.00</strong> with unchanged recall.",
    ],
    code: {
      file: "Start the warmed up talk server",
      src: `scripts/demo/run.sh warm          # sets NEREDE_WARMUP=1
NEREDE_BACKEND=litert uv run uvicorn app.main:app`,
    },
    notes:
      "Build once with PyTorch; query via OpenVINO GPU (6.6 ms), LiteRT GPU (17 ms), PyTorch CPU (23 ms), Browser WebGPU fp16 (31 ms) or q4 (160 ms, $0 server), or LiteRT CPU container (40 ms, 165 MB int4, 200 MB RAM, 1.1s cold start). Cosine vs PyTorch stays 0.985 to 1.00!",
  },
  {
    time: "28:00",
    place: "Levent · Wyndham Grand",
    photo: "levent",
    title: "Live demo at DevFest İstanbul 2026",
    points: [
      "We are at Wyndham Grand İstanbul Levent, with indoor access to the M2 and M6 metro.",
      "Ask Istanbul a question in Turkish or English.",
    ],
    code: {
      file: "Build it today · Apache 2.0",
      src: `git clone https://github.com/onuralpszr/nerede && cd nerede
uv run workshop/00_setup_check.py
scripts/demo/run.sh warm`,
    },
    notes:
      "We arrive at Wyndham Grand Istanbul Levent (19 Dec 2026, direct indoor M2/M6 Levent Metro access). Test a live Turkish or English question, share the Apache 2.0 repo, and play the finale chord!",
  },
];

const COVER_NOTES =
  "Introduce yourself and the plan: a walk across Istanbul in 12 stops, each with a live demo from the Nerede repo. Press Enter to start.";
const END_NOTES = "Thank the audience, point to the repo, the docs and the app, then take questions.";

const state = {
  pos: -1, // -1 cover, 0..11 stops, 12 closing
  screen: "cover", // "cover" | "stop" | "end"
  stop: 0,
  codeTab: false,
  world: null,
  galaxyData: null,
  liveCache: null,
  serverState: "checking", // "checking" | "live" | "offline"
  backendName: "",
  apiCaps: { audio: false, cv: false },
  models: {},
  warmupS: null,
  busy: { sim: false, audio: false, vision: false, remix: false, search: false },
  statusMsg: { sim: "", audio: "", vision: "", remix: "", search: "" },
  liveOut: { sim: null, audio: null, vision: null, remix: null, search: null },
  searchQuery: "nerede devfest?",
  activeAudioEl: null,
  semanticMode: false,
  galaxyMorph: 0,
  galaxyFilter: "all",
  galaxyPhotos: true,
  selectedDoc: null,
  activeSound: "fasil",
  activeVisionPreset: "kediler",
  activeCropIdx: 0,
  showPatchGrid: false,
  activeRemix: "galata+cami",
  activeDim: 256,
  activeRoute: "manzara",
  activePairScore: 0.847,
  labelsOn: true,
  activePopPin: null,
  walked: false,
  timerSec: 30 * 60,
  timerOn: false,
  timerHandle: null,
};

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function highlightPython(code) {
  const escaped = String(code).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pattern =
    /(#[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:from|import|def|return|if|for|in|as|class|None|True|False)\b|\b\d+(?:\.\d+)?\b)/g;
  return escaped.replace(pattern, (match) => {
    if (match.startsWith("#")) return `<span class="tok-cm">${match}</span>`;
    if (match.startsWith('"') || match.startsWith("'")) return `<span class="tok-str">${match}</span>`;
    if (/^\d/.test(match)) return `<span class="tok-num">${match}</span>`;
    return `<span class="tok-kw">${match}</span>`;
  });
}

function codeBlock(filename, rawCode, id = "codeMain") {
  return `
    <div class="code-card">
      <div class="code-head">
        <span>${escapeHtml(filename)}</span>
        <button class="copy-btn" data-copy="${id}" type="button">Copy</button>
      </div>
      <pre id="${id}"><code>${highlightPython(rawCode)}</code></pre>
    </div>
  `;
}

/* Real Istanbul photo with the server path first and the repo path as fallback. */
function photoTag(id, alt = "") {
  const p = PHOTOS[id] || {};
  const file = `${id}.jpg`;
  return `<img src="/images/${file}" onerror="this.onerror=null;this.src='../data/images/${file}'" alt="${escapeHtml(alt || p.title || id)}" style="object-position:${p.pos || "50% 50%"}" loading="eager" decoding="async" />`;
}

function photoCredit(id) {
  const p = PHOTOS[id];
  return p ? `Photo: ${escapeHtml(p.author)}, ${escapeHtml(p.license)}` : "";
}

function thumb(photo, h = {}) {
  if (!photo) {
    const tag = (h.collection || h.category || h.title || "?").slice(0, 1).toUpperCase();
    return `<span class="row-thumb empty ${escapeHtml(h.collection || "")}" aria-hidden="true">${escapeHtml(tag)}</span>`;
  }
  return `<img class="row-thumb" src="/images/${escapeHtml(photo)}" onerror="this.onerror=null;this.src='../data/images/${escapeHtml(photo)}'" alt="" />`;
}

function photoForId(id) {
  const img = (state.galaxyData?.images || []).find((x) => x.id === id);
  return img ? img.file : null;
}

function hitRow(h, right) {
  const sub = [h.district, h.category].filter(Boolean).join(" · ") || h.collection || "";
  return `
    <div class="hit">
      ${thumb(typeof h.photo === "object" && h.photo ? h.photo.file : h.photo, h)}
      <span class="hit-text"><strong>${escapeHtml(h.title)}</strong><small>${escapeHtml(sub)}</small></span>
      <span class="badge score">${right}</span>
    </div>`;
}

function sourceBadge(isLive) {
  return isLive ? '<span class="badge live">Live</span>' : '<span class="badge gold">Recorded</span>';
}

function modelWarmNotice(keys) {
  if (state.serverState !== "live") return "";
  const loading = keys.filter((k) => state.models[k] === "loading" || state.models[k] === "waiting");
  if (!loading.length) return "";
  const elapsed = state.warmupS != null ? ` (${state.warmupS}s)` : "";
  return `<div class="status-banner">Warming up ${loading.join(", ")} on the server${elapsed}. Showing recorded output meanwhile.</div>`;
}

function bindCopyButtons() {
  document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", async () => {
      const pre = $(btn.dataset.copy);
      if (!pre) return;
      try {
        await navigator.clipboard.writeText(pre.textContent || "");
        btn.textContent = "Copied";
        setTimeout(() => {
          btn.textContent = "Copy";
        }, 1200);
      } catch {
        btn.textContent = "Select text";
      }
    });
  });
}

/* ---------- 3D Landmark & Conf Point Annotations ---------- */
function buildAnnotations() {
  const layer = $("annLayer");
  layer.innerHTML = "";
  const map = new Map();
  LANDMARK_ANNOTATIONS.forEach((ann) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `ann-pin${ann.isConfPoint ? " conf-pin" : ""}`;
    btn.innerHTML = `<span class="ann-dot" style="background:${ann.color}"></span><span>${ann.name}</span>`;
    btn.addEventListener("click", () => openPinPopover(ann));
    layer.appendChild(btn);
    map.set(ann.id, btn);
  });
  state.world.registerAnnotationElements(map);
}

function openPinPopover(ann) {
  state.activePopPin = ann;
  $("annPopSub").textContent = ann.sub;
  $("annPopTitle").textContent = ann.name;
  $("annPopDesc").textContent = ann.desc;
  $("annPopRole").textContent = ann.talkRole;
  $("annPopover").classList.add("open");
  window.IstanbulAudio.playPluck(ann.stopId + 2);
}

function closePinPopover() {
  $("annPopover").classList.remove("open");
}

function buildMetroRail() {
  const rail = $("metroRail");
  rail.innerHTML = "";
  const cap = (pos, label, title) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "station-cap";
    b.dataset.pos = String(pos);
    b.textContent = label;
    b.title = title;
    b.addEventListener("click", () => goToStop(pos));
    return b;
  };
  rail.appendChild(cap(-1, "Start", "Cover"));
  STOPS.forEach((s, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "station-dot";
    dot.dataset.pos = String(i);
    dot.textContent = String(i + 1);
    dot.title = `${i + 1}. ${s.place}: ${s.title} (${s.time})`;
    dot.addEventListener("click", () => goToStop(i));
    rail.appendChild(dot);
  });
  rail.appendChild(cap(STOPS.length, "End", "Thank you"));
}

function goToStop(idx, instant = false) {
  const pos = Math.max(-1, Math.min(STOPS.length, idx));
  const prevStop = state.screen === "stop" ? state.stop : null;
  state.pos = pos;
  state.screen = pos < 0 ? "cover" : pos >= STOPS.length ? "end" : "stop";
  const camIdx = Math.max(0, Math.min(STOPS.length - 1, pos));
  state.stop = camIdx;
  if (prevStop !== camIdx || state.screen !== "stop") state.codeTab = false;
  closePinPopover();
  if (state.world) state.world.goToStop(camIdx, instant);

  const camStop = CAMERA_STOPS[camIdx];
  $("areaPill").textContent = camStop?.area || "Istanbul";
  window.IstanbulAudio.setMood(camStop?.mood || "morning");

  document.body.classList.toggle("on-cover", state.screen === "cover");
  document.body.classList.toggle("on-end", state.screen === "end");
  document.body.classList.toggle("on-stop", state.screen === "stop");

  if ($("mobileCounter")) {
    $("mobileCounter").textContent =
      state.screen === "cover"
        ? "Start"
        : state.screen === "end"
          ? "End"
          : `${String(camIdx + 1).padStart(2, "0")} / ${STOPS.length}`;
  }
  $("btnPrev").disabled = pos <= -1;
  $("btnNext").disabled = pos >= STOPS.length;
  $("nextLabel").textContent = state.screen === "cover" ? "Start" : pos === STOPS.length - 1 ? "Finish" : "Next";

  document.querySelectorAll("#metroRail [data-pos]").forEach((el) => {
    const p = Number(el.dataset.pos);
    el.classList.toggle("active", p === pos);
    el.classList.toggle("visited", p < pos);
  });

  if (state.screen === "stop") {
    const stop = STOPS[camIdx];
    $("notesTitle").textContent = `Slide ${camIdx + 1} · ${stop.time} · ${stop.place}`;
    $("notesText").textContent = stop.notes;
    $("storyCard").dataset.stop = "";
    renderStopCard(camIdx);
  } else {
    $("notesTitle").textContent = state.screen === "cover" ? "Cover" : "Closing";
    $("notesText").textContent = state.screen === "cover" ? COVER_NOTES : END_NOTES;
    renderScreen(state.screen);
  }
  const hash = state.screen === "cover" ? "#start" : state.screen === "end" ? "#end" : `#${camIdx + 1}`;
  window.history.replaceState(null, "", hash);

  if (state.screen === "stop" && camIdx === 10 && state.world) {
    setTimeout(() => state.world.launchRuntimeRace(), 650);
  }
}

/* ---------- Cover and Closing Screens ---------- */
function photoStrip(ids) {
  return `
    <div class="screen-strip">
      ${ids.map((id) => `<figure>${photoTag(id)}<figcaption>${escapeHtml(PHOTOS[id].title)}</figcaption></figure>`).join("")}
    </div>`;
}

function stripCredits(ids) {
  return `Photos (Wikimedia Commons): ${ids.map((id) => `${escapeHtml(PHOTOS[id].title)} by ${escapeHtml(PHOTOS[id].author)}, ${escapeHtml(PHOTOS[id].license)}`).join(" · ")}`;
}

function renderScreen(kind) {
  const el = $("stageScreen");
  if (kind === "cover") {
    el.innerHTML = `
      <div class="screen-card">
        ${photoStrip(COVER_PHOTOS)}
        <div class="screen-body">
          <div class="screen-event">
            <span class="gdg-dots" aria-hidden="true"><span style="background:#4285f4"></span><span style="background:#ea4335"></span><span style="background:#fbbc04"></span><span style="background:#34a853"></span></span>
            GDG DevFest İstanbul 2026
          </div>
          <h1 class="cover-title"><span class="brace">{</span> Nerede<span class="qmark">?</span> <span class="brace">}</span></h1>
          <p class="cover-sub">Semantic search for Istanbul with EmbeddingGemma 2</p>
          <div class="cover-meta">
            <div class="speaker">Onuralp SEZER</div>
            <div class="when">19 December 2026 · Wyndham Grand İstanbul Levent</div>
          </div>
          <div class="cover-actions">
            <button class="btn blue lg" id="btnCoverStart" type="button">Start the walk</button>
            <span class="key-hint">or press <kbd>Enter</kbd></span>
          </div>
          <div class="credit-line">${stripCredits(COVER_PHOTOS)}</div>
        </div>
      </div>`;
    $("btnCoverStart").addEventListener("click", () => goToStop(0));
  } else {
    el.innerHTML = `
      <div class="screen-card">
        ${photoStrip(END_PHOTOS)}
        <div class="screen-body">
          <div class="screen-event">Thank you · Teşekkürler</div>
          <h1 class="end-title">Go build your own Nerede?</h1>
          <ul class="learned">
            <li>One 768d space holds Turkish, English, photos and sound.</li>
            <li>Queries and documents use different prompts. Normalize, then cosine is a dot product.</li>
            <li>Matryoshka: 256d keeps 0.97 recall@3 at a third of the size. Re-normalize after slicing.</li>
            <li>Short queries need help: a zero-shot router plus a small BM25 boost.</li>
            <li>Build the index once and query it on any runtime, even the browser.</li>
          </ul>
          <div class="link-grid">
            <a class="link-tile" href="https://github.com/onuralpszr/nerede" target="_blank" rel="noopener"><small>Code · Apache 2.0</small><strong>github.com/<wbr />onuralpszr/nerede</strong></a>
            <a class="link-tile" href="https://onuralpszr.github.io/nerede/en/" target="_blank" rel="noopener"><small>Docs and workshop</small><strong>onuralpszr.github.io/<wbr />nerede</strong></a>
            <a class="link-tile" href="/" target="_blank" rel="noopener"><small>Try the app</small><strong>Open / on this server</strong></a>
          </div>
          <div class="cover-actions">
            <button class="btn yellow" id="btnEndFinale" type="button">Play the finale</button>
            <button class="btn" id="btnEndBack" type="button">Back to slide 12</button>
          </div>
          <div class="credit-line">${stripCredits(END_PHOTOS)}</div>
        </div>
      </div>`;
    $("btnEndFinale").addEventListener("click", () => window.IstanbulAudio.playFinale());
    $("btnEndBack").addEventListener("click", () => goToStop(STOPS.length - 1));
  }
}

/* ---------- Slide Shell: photo header, kicker, title, bullets, demo and code tabs ---------- */
function buildShell(i) {
  const s = STOPS[i];
  const card = $("storyCard");
  card.dataset.stop = String(i);
  card.innerHTML = `
    <button class="sheet-handle" id="sheetHandle" type="button" aria-label="Show or hide the demo"><span></span></button>
    <figure class="slide-photo">
      ${photoTag(s.photo, s.place)}
      <figcaption class="kicker">
        <span class="kicker-n">${String(i + 1).padStart(2, "0")} / ${STOPS.length}</span>
        <span class="kicker-place">${escapeHtml(s.place)}</span>
      </figcaption>
      <span class="photo-credit">${photoCredit(s.photo)}</span>
    </figure>
    <div class="slide-body">
      <div class="kicker-inline">
        <span class="kicker-n">${String(i + 1).padStart(2, "0")} / ${STOPS.length}</span>
        <span class="kicker-text">${escapeHtml(s.place)}</span>
        <button class="btn sheet-toggle" id="sheetToggle" type="button"><span class="when-closed">Demo</span><span class="when-open">Close</span></button>
      </div>
      <h1>${s.title}</h1>
      <ul class="slide-points">${s.points.map((p) => `<li>${p}</li>`).join("")}</ul>
      <section class="demo" aria-label="Live demo">
        <div class="demo-tabs" role="tablist">
          <button class="tab" id="tabDemo" role="tab" type="button">Demo</button>
          <button class="tab" id="tabCode" role="tab" type="button" title="Show the code (C)">Code</button>
          <span class="demo-src" id="demoSrc"></span>
        </div>
        <div class="demo-pane" id="demoPane"></div>
      </section>
    </div>
  `;
  $("tabDemo").addEventListener("click", () => setCodeTab(false));
  $("tabCode").addEventListener("click", () => setCodeTab(true));
  const handle = $("sheetHandle");
  handle.addEventListener("click", () => document.body.classList.toggle("sheet-open"));
  $("sheetToggle").addEventListener("click", () => document.body.classList.toggle("sheet-open"));
  let startY = null;
  handle.addEventListener("pointerdown", (e) => {
    startY = e.clientY;
  });
  handle.addEventListener("pointerup", (e) => {
    if (startY == null) return;
    const dy = e.clientY - startY;
    startY = null;
    if (Math.abs(dy) < 24) return;
    e.preventDefault();
    document.body.classList.toggle("sheet-open", dy < 0);
  });
}

function setCodeTab(open) {
  state.codeTab = open;
  renderStopCard(state.stop);
}

function renderStopCard(i) {
  if (state.screen !== "stop" || i !== state.stop) return;
  const card = $("storyCard");
  if (card.dataset.stop !== String(i)) buildShell(i);
  const pane = $("demoPane");
  const kept = {};
  pane.querySelectorAll("input[type=text]").forEach((inp) => {
    kept[inp.id] = inp.value;
  });

  $("tabDemo").classList.toggle("active", !state.codeTab);
  $("tabCode").classList.toggle("active", state.codeTab);
  $("tabDemo").setAttribute("aria-selected", String(!state.codeTab));
  $("tabCode").setAttribute("aria-selected", String(state.codeTab));

  const demo = DEMOS[i]();
  if (state.codeTab) {
    const s = STOPS[i];
    pane.innerHTML = codeBlock(s.code.file, s.code.src);
    $("demoSrc").innerHTML = "";
  } else {
    pane.innerHTML = demo.html;
    $("demoSrc").innerHTML =
      (demo.status
        ? `<span class="demo-status" title="${escapeHtml(demo.status)}">${escapeHtml(demo.status)}</span>`
        : "") + (demo.source == null ? "" : sourceBadge(demo.source));
    Object.entries(kept).forEach(([id, v]) => {
      if ($(id)) $(id).value = v;
    });
    demo.bind?.();
  }
  bindCopyButtons();
}

/* ---------- Per-stop demos ---------- */
const DEMOS = [
  // 1. Cross-lingual hook
  () => {
    const hook = state.liveCache?.hook;
    const simScore = hook?.similarity ? hook.similarity.toFixed(3) : "0.745";
    const trTop = hook?.search?.["nerede balık ekmek yenir?"]?.[0];
    const enTop = hook?.search?.["best fish sandwich near the bridge"]?.[0];
    const result = state.semanticMode
      ? `<div class="big-stat green"><strong>cos ${simScore}</strong><span>Same meaning, different words</span></div>
         <div class="hits two">
           ${hitRow({ title: trTop?.title || "Balık ekmek", district: "TR #1", photo: trTop?.photo || "balik-ekmek.jpg" }, trTop?.score?.toFixed(3) || "0.827")}
           ${hitRow({ title: enTop?.title || "Balık ekmek", district: "EN #1", photo: enTop?.photo || "balik-ekmek.jpg" }, enTop?.score?.toFixed(3) || "0.760")}
         </div>`
      : `<div class="big-stat red"><strong>0 shared words</strong><span>Keyword search fails across languages without hand-built synonym tables.</span></div>`;
    return {
      source: false,
      html: `
        <div class="query-pair">
          <div class="query-bubble tr"><span class="badge tr">TR</span>nerede balık ekmek yenir?</div>
          <div class="query-bubble en"><span class="badge en">EN</span>best fish sandwich near the bridge</div>
        </div>
        <div class="seg">
          <button class="btn ${!state.semanticMode ? "red" : ""}" id="s1Key" type="button">Keyword search</button>
          <button class="btn ${state.semanticMode ? "green" : ""}" id="s1Sem" type="button">EmbeddingGemma 2</button>
          <button class="btn ghost push" id="btnOverture" type="button">Play overture</button>
        </div>
        ${result}`,
      bind: () => {
        $("s1Key").addEventListener("click", () => {
          state.semanticMode = false;
          window.IstanbulAudio.playFlip(false);
          renderStopCard(0);
        });
        $("s1Sem").addEventListener("click", () => {
          state.semanticMode = true;
          window.IstanbulAudio.playFlip(true);
          renderStopCard(0);
        });
        $("btnOverture").addEventListener("click", () => window.IstanbulAudio.playOverture());
      },
    };
  },
  // 2. Text to vector pipeline
  () => ({
    source: null,
    html: `
      <div class="pipeline">
        <div class="step blue"><span class="step-n">1</span><strong>Tokenize</strong><span>Subword tokens, 100+ languages, up to 8,192 tokens.</span>
          <div class="tok-row"><span>nerede</span><span>balık</span><span>ekmek</span><span>yenir</span><span>?</span></div></div>
        <div class="step yellow"><span class="step-n">2</span><strong>Self-attention</strong><span>Each token reads its neighbors. "fish" next to "bridge" moves toward Eminönü.</span></div>
        <div class="step green"><span class="step-n">3</span><strong>Pool and normalize</strong><span>Mean pooling, then L2 normalization.</span>
          <div class="vec-pill">768 floats · length 1</div></div>
      </div>`,
  }),
  // 3. Cosine pairs
  () => {
    const pairs = (state.liveCache?.similarity || []).slice(0, 4);
    const live = state.liveOut.sim;
    return {
      source: Boolean(live),
      status: state.statusMsg.sim,
      html: `
        <div class="pair-grid" id="pairRows">
          ${pairs
            .map(
              (p, idx) => `
            <button class="pair ${Math.abs(p.score - state.activePairScore) < 0.002 ? "active" : ""}" data-pair="${idx}" type="button">
              <span class="pair-names">${escapeHtml(p.a)} + ${escapeHtml(p.b)}</span>
              <span class="pair-score ${p.score >= 0.74 ? "hi" : p.score >= 0.66 ? "mid" : "lo"}">${p.score.toFixed(3)}</span>
              <span class="pair-angle">${p.angle_deg} deg</span>
            </button>`,
            )
            .join("")}
        </div>
        ${
          state.serverState === "live"
            ? `<div class="search-bar">
            <input id="simA" type="text" placeholder="Text A" value="balık ekmek" aria-label="Text A" />
            <input id="simB" type="text" placeholder="Text B" value="fish sandwich" aria-label="Text B" />
            <button class="btn blue" id="btnRunSim" type="button" ${state.busy.sim ? "disabled" : ""}>${state.busy.sim ? "Working" : "Compare"}</button>
          </div>`
            : ""
        }
        
        ${
          live
            ? `<div class="formula-pill"><strong>${escapeHtml(live.a)} + ${escapeHtml(live.b)}</strong> · cos ${live.score} · ${live.angle_deg} deg · ${live.ms} ms</div>`
            : ""
        }`,
      bind: () => {
        document.querySelectorAll("#pairRows .pair").forEach((btn) => {
          btn.addEventListener("click", () => {
            const pair = pairs[Number(btn.dataset.pair)];
            state.activePairScore = pair.score;
            state.world?.setCosineAngle(pair.score);
            window.IstanbulAudio.playCosineHarmony(pair.score);
            renderStopCard(2);
          });
        });
        $("btnRunSim")?.addEventListener("click", runLiveSimilarity);
      },
    };
  },
  // 4. Galaxy morph
  () => {
    const doc = state.selectedDoc || state.galaxyData?.docs?.[0];
    return {
      source: false,
      html: `
        <div class="seg">
          <button class="btn ${state.galaxyMorph === 0 ? "blue" : ""}" id="gMap" type="button">Map lat/lon</button>
          <button class="btn ${state.galaxyMorph === 1 ? "yellow" : ""}" id="gSem" type="button">Morph to meaning</button>
          <button class="btn ghost push" id="gPhotos" type="button">Photos: ${state.galaxyPhotos ? "On" : "Off"}</button>
        </div>
        <div class="seg small">
          ${["all", "food", "history", "bilingual"]
            .map(
              (f) =>
                `<button class="btn ${state.galaxyFilter === f ? "sky" : ""}" data-gf="${f}" type="button">${f === "bilingual" ? "TR vs EN" : f === "all" ? "All" : f[0].toUpperCase() + f.slice(1)}</button>`,
            )
            .join("")}
        </div>
        ${
          doc
            ? `<div class="sub-head"><span>Neighbors of <strong>${escapeHtml(doc.title)}</strong></span>
                 <span class="badge ${doc.lang === "tr" ? "tr" : "en"}">${(doc.lang || "en").toUpperCase()} · ${escapeHtml(doc.district || doc.collection || "")}</span></div>
               <div class="hits">
                 ${(doc.neighbors || [])
                   .map(
                     (nb) =>
                       `<button class="hit hit-btn" data-nb="${escapeHtml(nb.id)}" type="button">${thumb(photoForId(nb.id))}<span class="hit-text"><strong>${escapeHtml(nb.title)}</strong><small>Click to fly there</small></span><span class="badge score">${nb.score.toFixed(2)}</span></button>`,
                   )
                   .join("")}
               </div>`
            : ""
        }`,
      bind: () => {
        $("gMap").addEventListener("click", () => {
          state.galaxyMorph = 0;
          state.world?.setGalaxyMorph(0);
          window.IstanbulAudio.playPluck(1);
          renderStopCard(3);
        });
        $("gSem").addEventListener("click", () => {
          state.galaxyMorph = 1;
          state.world?.setGalaxyMorph(1);
          window.IstanbulAudio.playCosineHarmony(0.84);
          renderStopCard(3);
        });
        $("gPhotos").addEventListener("click", () => {
          state.galaxyPhotos = !state.galaxyPhotos;
          state.world?.setGalaxyPhotos(state.galaxyPhotos);
          renderStopCard(3);
        });
        document.querySelectorAll("[data-gf]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.galaxyFilter = btn.dataset.gf;
            state.world?.setGalaxyFilter(state.galaxyFilter);
            renderStopCard(3);
          });
        });
        document.querySelectorAll("[data-nb]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.world?.selectGalaxyDoc(btn.dataset.nb, true);
            window.IstanbulAudio.playPluck(btn.dataset.nb.length);
          });
        });
      },
    };
  },
  // 5. Modalities
  () => ({
    source: null,
    html: `
      <div class="tile-grid">
        <div class="tile blue"><strong>Text and code</strong><span>270M · 8K context</span><em>MTEB Code 78.7</em></div>
        <div class="tile yellow"><strong>+ Vision</strong><span>+170M · 280 tokens per image</span><em>MIEB 64.6</em></div>
        <div class="tile red"><strong>+ Audio</strong><span>+300M · 16 kHz · up to 5.5 min</span><em>MSEB 69.5</em></div>
        <div class="tile green"><strong>Full + video</strong><span>740M · 1 fps</span><em>MMEB 50.7</em></div>
      </div>
      <div class="formula-pill">Every encoder writes into one 768d space. Media takes no text prefix.</div>`,
  }),
  // 6. Audio soundboard
  () => {
    const liveAudio = state.liveOut.audio?.clip === state.activeSound ? state.liveOut.audio : null;
    const recAudio = state.liveCache?.audio?.[state.activeSound];
    const meta = AUDIO_META[state.activeSound] || AUDIO_META.fasil;
    const hits = (liveAudio?.results || recAudio?.results || []).slice(0, 3);
    const credit = recAudio ? `Audio: ${recAudio.label} · ${recAudio.author} (${recAudio.license})` : meta.sub;
    return {
      source: Boolean(liveAudio),
      status: state.statusMsg.audio,
      html: `
        ${modelWarmNotice(["audio", "clips"])}
        <div class="pad-grid" id="soundPads">
          ${Object.entries(AUDIO_META)
            .map(
              ([id, info]) => `
            <button class="pad ${id === state.activeSound ? "active" : ""}" data-snd="${id}" type="button" title="${escapeHtml(info.label)} · ${escapeHtml(info.sub)}" ${state.busy.audio ? "disabled" : ""}>
              <strong>${escapeHtml(info.short)}</strong>
            </button>`,
            )
            .join("")}
        </div>
        
        <div class="sub-head"><span>Top matches for <strong>${escapeHtml(meta.label)}</strong></span></div>
        <div class="hits">
          ${hits.length ? hits.map((m, idx) => hitRow(m, `#${idx + 1}`)).join("") : '<div class="muted">No matches recorded.</div>'}
        </div>
        <div class="credit-line">${escapeHtml(credit)}</div>`,
      bind: () => {
        document.querySelectorAll("#soundPads .pad").forEach((btn) => {
          btn.addEventListener("click", () => triggerSoundPad(btn.dataset.snd));
        });
      },
    };
  },
  // 7. Vision
  () => {
    const presetObj = VISION_PRESET_LIST.find((p) => p.id === state.activeVisionPreset) || VISION_PRESET_LIST[0];
    const isLiveVis = Boolean(state.liveOut.vision);
    const vData = state.liveOut.vision || state.liveCache?.vision?.[state.activeVisionPreset];
    const detections = (vData?.detections || []).slice(0, 3);
    const activeDet = detections[state.activeCropIdx] || detections[0];
    const hits = (activeDet?.matches || vData?.scene || []).slice(0, 3);
    const cells = Array.from({ length: 70 }, () => "<div></div>").join("");
    const imgSrc = state.liveOut.vision?.previewUrl || `/query_images/${presetObj.file}`;
    const fallbackSrc = `../data/query_images/${presetObj.file}`;
    return {
      source: isLiveVis,
      status: state.statusMsg.vision,
      html: `
        ${modelWarmNotice(["vision", "detector"])}
        <div class="seg small">
          ${VISION_PRESET_LIST.map(
            (p) =>
              `<button class="btn ${p.id === state.activeVisionPreset && (!isLiveVis || !state.liveOut.vision.previewUrl) ? "blue" : ""}" data-vp="${p.id}" type="button" ${state.busy.vision ? "disabled" : ""}>${p.label}</button>`,
          ).join("")}
        </div>
        <div class="vision-grid">
          <div class="photo-cv-frame">
            <img id="realCvImg" src="${imgSrc}" onerror="this.onerror=null;this.src='${fallbackSrc}'" alt="${escapeHtml(presetObj.label)}" />
            <div class="patch-grid ${state.showPatchGrid ? "show" : ""}">${cells}</div>
            ${detections
              .map((d, idx) => {
                const [x1, y1, x2, y2] = d.box;
                const style = `left:${(x1 * 100).toFixed(1)}%; top:${(y1 * 100).toFixed(1)}%; width:${((x2 - x1) * 100).toFixed(1)}%; height:${((y2 - y1) * 100).toFixed(1)}%; --crop-color:${d.color || "#4285F4"};`;
                return `<div class="cv-crop-box ${idx === state.activeCropIdx ? "active" : ""}" data-crop="${idx}" style="${style}">
                  <span class="cv-crop-label">${escapeHtml(d.label_tr || d.label)} ${Number(d.confidence).toFixed(2)}</span>
                </div>`;
              })
              .join("")}
          </div>
          <div class="vision-side">
            <div class="sub-head"><span>${activeDet ? `Box: <strong>${escapeHtml(activeDet.label)}</strong> (${escapeHtml(activeDet.label_tr)})` : "<strong>Whole scene</strong>"}</span></div>
            <div class="hits compact">
              ${hits.map((h) => hitRow(h, Number(h.score).toFixed(3))).join("")}
            </div>
            <div class="seg small">
              <button class="btn ${state.showPatchGrid ? "yellow" : ""}" id="btnPatchGrid" type="button">Token grid</button>
              <label class="btn sky" id="lblUpload">
                ${state.busy.vision ? "Working" : "Upload"}
                <input id="cvUpload" type="file" accept="image/*" hidden ${state.busy.vision ? "disabled" : ""} />
              </label>
            </div>
          </div>
        </div>
        
        <div class="credit-line">${escapeHtml(isLiveVis && state.liveOut.vision.previewUrl ? "Uploaded local photo" : `${presetObj.credit} (see data/query_images/ATTRIBUTION.md)`)}</div>`,
      bind: () => {
        document.querySelectorAll("[data-vp]").forEach((btn) => {
          btn.addEventListener("click", () => selectVisionPreset(btn.dataset.vp));
        });
        $("btnPatchGrid").addEventListener("click", () => {
          state.showPatchGrid = !state.showPatchGrid;
          renderStopCard(6);
        });
        document.querySelectorAll("[data-crop]").forEach((box) => {
          box.addEventListener("click", () => {
            state.activeCropIdx = Number(box.dataset.crop);
            window.IstanbulAudio.playPluck(state.activeCropIdx + 4);
            renderStopCard(6);
          });
        });
        $("cvUpload").addEventListener("change", (e) => handlePhotoUpload(e.target.files?.[0]));
      },
    };
  },
  // 8. Remix
  () => {
    const activeObj = REMIX_STOPS.find((r) => r.key === state.activeRemix) || REMIX_STOPS[0];
    const isLiveRx = Boolean(state.liveOut.remix);
    const remixData = state.liveOut.remix || state.liveCache?.remix?.[state.activeRemix];
    const results = (remixData?.results || []).slice(0, 3);
    return {
      source: isLiveRx,
      status: state.statusMsg.remix,
      html: `
        <div class="seg small">
          ${REMIX_STOPS.map(
            (r) =>
              `<button class="btn ${r.key === state.activeRemix && (!isLiveRx || state.liveOut.remix.presetKey === r.key) ? "yellow" : ""}" data-rx="${r.key}" type="button" ${state.busy.remix ? "disabled" : ""}>${escapeHtml(r.label)}</button>`,
          ).join("")}
        </div>
        ${
          state.serverState === "live"
            ? `<div class="search-bar">
            <input id="rxText" type="text" placeholder="Add a word to Galata, e.g. yağmur" aria-label="Word to add to Galata" />
            <button class="btn blue" id="btnLiveRemix" type="button" ${state.busy.remix ? "disabled" : ""}>${state.busy.remix ? "Working" : "Mix"}</button>
          </div>`
            : ""
        }
        
        <div class="formula-pill">${escapeHtml(remixData?.formula || activeObj.label)}</div>
        <div class="hits">
          ${results.map((r) => hitRow(r, Number(r.score).toFixed(3))).join("")}
        </div>`,
      bind: () => {
        document.querySelectorAll("[data-rx]").forEach((btn) => {
          btn.addEventListener("click", () => triggerRemixPreset(btn.dataset.rx));
        });
        $("btnLiveRemix")?.addEventListener("click", triggerCustomRemix);
        $("rxText")?.addEventListener("keydown", (e) => {
          if (e.key === "Enter") triggerCustomRemix();
        });
      },
    };
  },
  // 9. Matryoshka
  () => {
    const recMap = state.liveCache?.measured?.["docs/en/workshop/3-measure.md"]?.recall || {
      768: { "recall@1": 0.83, "recall@3": 0.97, mrr: 0.902, bytes_per_vec: 3072 },
      512: { "recall@1": 0.81, "recall@3": 0.99, mrr: 0.885, bytes_per_vec: 2048 },
      256: { "recall@1": 0.78, "recall@3": 0.97, mrr: 0.872, bytes_per_vec: 1024 },
      128: { "recall@1": 0.72, "recall@3": 0.86, mrr: 0.803, bytes_per_vec: 512 },
    };
    const m = recMap[String(state.activeDim)];
    const sizePct = Math.round((m.bytes_per_vec / 3072) * 100);
    return {
      source: false,
      html: `
        <div class="seg">
          ${[768, 512, 256, 128]
            .map(
              (d) =>
                `<button class="btn ${d === state.activeDim ? "yellow" : ""}" data-mdim="${d}" type="button">${d}d</button>`,
            )
            .join("")}
          <button class="btn sky push" id="btnHearMat" type="button">Hear ${state.activeDim}d</button>
        </div>
        <div class="metric">
          <div class="metric-head"><span>Recall@3</span><strong>${m["recall@3"]}</strong></div>
          <div class="meter"><div class="meter-fill" style="width:${Math.round(m["recall@3"] * 100)}%; background:var(--g-green)"></div></div>
        </div>
        <div class="metric">
          <div class="metric-head"><span>Storage per doc</span><strong>${m.bytes_per_vec} B (${sizePct}%)</strong></div>
          <div class="meter"><div class="meter-fill" style="width:${sizePct}%; background:var(--g-blue)"></div></div>
        </div>
        <div class="metric-row"><span>Recall@1 <strong>${m["recall@1"]}</strong></span><span>MRR <strong>${m.mrr}</strong></span></div>
        <div class="credit-line">Source: docs/en/workshop/3-measure.md (72 bilingual queries)</div>`,
      bind: () => {
        document.querySelectorAll("[data-mdim]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const d = Number(btn.dataset.mdim);
            state.activeDim = d;
            state.world?.setMatryoshkaDim(d);
            window.IstanbulAudio.playMatryoshka(d);
            renderStopCard(8);
          });
        });
        $("btnHearMat").addEventListener("click", () => window.IstanbulAudio.playMatryoshka(state.activeDim));
      },
    };
  },
  // 10. Router
  () => {
    const rData = state.liveCache?.router?.[state.activeRoute];
    const hybridTop = (rData?.hybrid || []).slice(0, 3);
    const vecTop = (rData?.vector || []).slice(0, 2);
    return {
      source: false,
      html: `
        <div class="seg small">
          ${ROUTER_KEYS.map(
            (k) =>
              `<button class="btn ${k.id === state.activeRoute ? "blue" : ""}" data-rt="${k.id}" type="button">${escapeHtml(k.label)}</button>`,
          ).join("")}
        </div>
        <div class="sub-head"><span>Hybrid top hits</span><span class="badge en">Intent: ${escapeHtml(rData?.intent || "view")}</span></div>
        <div class="hits">
          ${hybridTop.map((h) => hitRow(h, h.score.toFixed(2))).join("")}
        </div>
        <div class="muted">Plain vector #1 and #2: ${vecTop.map((h) => escapeHtml(h.title)).join(", ")}</div>`,
      bind: () => {
        document.querySelectorAll("[data-rt]").forEach((btn) => {
          btn.addEventListener("click", () => {
            state.activeRoute = btn.dataset.rt;
            window.IstanbulAudio.playPluck(state.activeRoute.length * 2);
            renderStopCard(9);
          });
        });
      },
    };
  },
  // 11. Runtimes
  () => ({
    source: null,
    html: `
      <div class="runtime-table">
        <div class="rt-row"><span><strong>OpenVINO GPU</strong><small>Arc B390</small></span><span class="badge score">6.6 ms</span></div>
        <div class="rt-row"><span><strong>LiteRT GPU</strong><small>int4 · cos 0.985</small></span><span class="badge en">17 ms</span></div>
        <div class="rt-row"><span><strong>PyTorch CPU</strong><small>bf16</small></span><span class="badge gold">23 ms</span></div>
        <div class="rt-row"><span><strong>Browser WebGPU</strong><small>fp16 / q4 · $0 server</small></span><span class="badge score">31 / 160 ms</span></div>
        <div class="rt-row"><span><strong>LiteRT container</strong><small>165 MB int4 · 200 MB RAM · 1.1s start</small></span><span class="badge tr">40 ms</span></div>
      </div>
      <div class="seg">
        <button class="btn yellow" id="btnBridgeRace" type="button">Launch the bridge race</button>
        <span class="credit-line push">Source: docs/en/benchmarks.md (Core Ultra X7 358H, Arc B390)</span>
      </div>`,
    bind: () => {
      $("btnBridgeRace").addEventListener("click", () => {
        state.world?.launchRuntimeRace();
        [0, 1, 2, 3, 4].forEach((k) => setTimeout(() => window.IstanbulAudio.playPluck(k + 2), k * 140));
      });
    },
  }),
  // 12. Live search
  () => ({
    source: state.liveOut.search ? state.liveOut.search.live : null,
    status: state.statusMsg.search,
    html: `
      <div class="search-bar">
        <input id="liveQuery" type="text" value="${escapeHtml(state.searchQuery)}" placeholder="Ask Istanbul in TR or EN" aria-label="Search query" />
        <button class="btn blue" id="btnAskLive" type="button" ${state.busy.search ? "disabled" : ""}>${state.busy.search ? "Working" : "Ask"}</button>
      </div>
      <div class="seg small">
        <button class="btn" data-cq="nerede devfest?" type="button">nerede devfest?</button>
        <button class="btn" data-cq="how do I get to DevFest by metro?" type="button">DevFest by metro</button>
        <button class="btn" data-cq="nerede gün batımı izlenir?" type="button">gün batımı</button>
        <button class="btn yellow push" id="btnFinale" type="button">Finale</button>
      </div>
      
      <div class="hits" id="liveHits">${state.liveOut.search?.html || ""}</div>`,
    bind: () => {
      $("btnAskLive").addEventListener("click", () => runLiveSearch($("liveQuery").value));
      $("liveQuery").addEventListener("keydown", (e) => {
        if (e.key === "Enter") runLiveSearch($("liveQuery").value);
      });
      document.querySelectorAll("[data-cq]").forEach((btn) => {
        btn.addEventListener("click", () => {
          $("liveQuery").value = btn.dataset.cq;
          runLiveSearch(btn.dataset.cq);
        });
      });
      $("btnFinale").addEventListener("click", () => window.IstanbulAudio.playFinale());
      if (!state.liveOut.search) runLiveSearch($("liveQuery").value);
    },
  }),
];

/* ---------- Live API Actions with Loading, Elapsed Timer, 503 & Error Handling ---------- */
async function runLiveSimilarity() {
  const a = $("simA")?.value.trim();
  const b = $("simB")?.value.trim();
  if (!a || !b || state.busy.sim) return;
  state.busy.sim = true;
  state.statusMsg.sim = "Comparing on the server...";
  renderStopCard(2);
  try {
    const res = await fetch("/api/similarity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ a, b, dim: 768 }),
    });
    if (res.status === 503) {
      state.statusMsg.sim = "Text model is warming up, try again in a few seconds.";
    } else if (!res.ok) {
      state.statusMsg.sim = `Server returned ${res.status}.`;
    } else {
      const d = await res.json();
      state.liveOut.sim = d;
      state.activePairScore = d.score;
      state.statusMsg.sim = "";
      state.world?.setCosineAngle(d.score);
      window.IstanbulAudio.playCosineHarmony(d.score);
    }
  } catch {
    state.statusMsg.sim = "Server unreachable, showing recorded pairs.";
  } finally {
    state.busy.sim = false;
    renderStopCard(2);
  }
}

async function triggerSoundPad(id) {
  if (state.busy.audio) return;
  state.activeSound = id;
  const meta = AUDIO_META[id] || AUDIO_META.fasil;

  if (state.serverState === "live" && state.apiCaps.audio && !window.IstanbulAudio.muted) {
    try {
      if (state.activeAudioEl) state.activeAudioEl.pause();
      state.activeAudioEl = new Audio(`/audio/${id}.wav`);
      state.activeAudioEl.volume = 0.65;
      state.activeAudioEl.play().catch(() => window.IstanbulAudio.playIstanbulSound(id === "marti" ? "vapur" : id));
    } catch {
      window.IstanbulAudio.playIstanbulSound(id === "marti" ? "vapur" : id);
    }
  } else {
    window.IstanbulAudio.playIstanbulSound(id === "marti" ? "vapur" : id);
  }

  state.world?.emitFerrySoundRipple(meta.color);
  setTimeout(() => state.world?.emitFerrySoundRipple(meta.color), 320);

  if (state.serverState !== "live" || !state.apiCaps.audio) {
    state.statusMsg.audio = "";
    renderStopCard(5);
    return;
  }

  state.busy.audio = true;
  state.statusMsg.audio = "Searching with audio...";
  renderStopCard(5);
  try {
    const res = await fetch(`/api/search/audio?preset=${encodeURIComponent(id)}&k=3`, { method: "POST" });
    if (res.status === 503) {
      state.statusMsg.audio = "Audio model is warming up, try again in a few seconds (showing recorded hits).";
    } else if (!res.ok) {
      state.statusMsg.audio = `Audio search returned ${res.status} (showing recorded hits).`;
    } else {
      const data = await res.json();
      state.liveOut.audio = data;
      state.statusMsg.audio = `${data.ms} ms · ${data.backend}`;
      if (data.query_vector_3d) state.world?.showQueryBeacon(data.query_vector_3d);
    }
  } catch {
    state.statusMsg.audio = "Could not reach server, showing recorded hits.";
  } finally {
    state.busy.audio = false;
    renderStopCard(5);
  }
}

async function selectVisionPreset(id) {
  if (state.busy.vision) return;
  state.activeVisionPreset = id;
  state.activeCropIdx = 0;
  state.liveOut.vision = null;
  state.statusMsg.vision = "";
  window.IstanbulAudio.playPluck(id.length);
  renderStopCard(6);

  if (
    state.serverState === "live" &&
    state.apiCaps.cv &&
    state.models.detector === "ready" &&
    state.models.vision === "ready"
  ) {
    await callVisionApi(`/api/vision/analyze?preset=${encodeURIComponent(id)}&k=3&max_boxes=3`, null, null);
  }
}

async function handlePhotoUpload(file) {
  if (!file || state.busy.vision) return;
  if (file.size > 10 * 1024 * 1024) {
    state.statusMsg.vision = "Photo is larger than 10 MB. Choose a smaller image.";
    renderStopCard(6);
    return;
  }
  const previewUrl = URL.createObjectURL(file);
  if (state.serverState !== "live") {
    state.liveOut.vision = { previewUrl, scene: [], detections: [] };
    state.statusMsg.vision = "Preview loaded locally. Start the FastAPI server for live detection.";
    renderStopCard(6);
    return;
  }
  const url = state.apiCaps.cv ? "/api/vision/analyze?k=3&max_boxes=3" : "/api/search/image?k=3";
  await callVisionApi(url, file, previewUrl);
}

async function callVisionApi(url, body, previewUrl) {
  state.busy.vision = true;
  const started = performance.now();
  state.statusMsg.vision = "Detecting and embedding...";
  renderStopCard(6);
  const ticker = setInterval(() => {
    const sec = ((performance.now() - started) / 1000).toFixed(1);
    const el = document.querySelector("#demoSrc .demo-status");
    if (el && state.busy.vision) el.textContent = `Detecting and embedding... ${sec}s`;
  }, 300);

  try {
    const res = await fetch(url, { method: "POST", body });
    if (res.status === 503) {
      state.statusMsg.vision = "Vision or detector model is warming up, try again in a few seconds.";
    } else if (!res.ok) {
      state.statusMsg.vision = `Vision request returned ${res.status}. Check the file format (JPEG, PNG or WebP).`;
    } else {
      const data = await res.json();
      state.liveOut.vision = {
        previewUrl,
        scene: data.scene_results || data.results || [],
        detections: data.detections || [],
      };
      state.activeCropIdx = 0;
      state.statusMsg.vision = `${data.ms} ms · ${data.detections?.length || 0} boxes`;
    }
  } catch {
    state.statusMsg.vision = "Server unreachable, showing recorded detection boxes.";
  } finally {
    clearInterval(ticker);
    state.busy.vision = false;
    renderStopCard(6);
  }
}

async function triggerRemixPreset(key) {
  if (state.busy.remix) return;
  state.activeRemix = key;
  state.liveOut.remix = null;
  state.statusMsg.remix = "";
  const chosen = REMIX_STOPS.find((r) => r.key === key) || REMIX_STOPS[0];
  state.world?.setRemixTarget(chosen.dest, chosen.color);
  window.IstanbulAudio.playPluck(key.length);
  renderStopCard(7);

  if (state.serverState === "live") {
    await callRemixApi({ ...chosen.req, k: 3 }, key);
  }
}

async function triggerCustomRemix() {
  const word = $("rxText")?.value.trim();
  if (!word || state.busy.remix) return;
  await callRemixApi({ base_place_id: "galata-kulesi", add_text: word, add_weight: 1.0, k: 3 });
}

async function callRemixApi(payload, presetKey = null) {
  state.busy.remix = true;
  state.statusMsg.remix = "Mixing on the server...";
  renderStopCard(7);
  try {
    const res = await fetch("/api/remix", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.status === 503) {
      state.statusMsg.remix = "Model warming up, try again in a few seconds.";
    } else if (!res.ok) {
      state.statusMsg.remix = `Remix returned ${res.status}.`;
    } else {
      const data = await res.json();
      state.liveOut.remix = { ...data, presetKey };
      state.statusMsg.remix = `${data.ms} ms`;
      if (data.query_vector_3d) state.world?.showQueryBeacon(data.query_vector_3d);
    }
  } catch {
    state.statusMsg.remix = "Server unreachable, showing recorded remix.";
  } finally {
    state.busy.remix = false;
    renderStopCard(7);
  }
}

async function runLiveSearch(q) {
  const queryText = (q || "").trim();
  if (!queryText || state.busy.search) return;
  state.searchQuery = queryText;

  if (state.serverState === "live") {
    state.busy.search = true;
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(queryText)}&k=3&dim=256&point=true`);
      if (res.status === 503) {
        state.statusMsg.search = "Text model warming up, try again in a few seconds.";
      } else if (res.ok) {
        const data = await res.json();
        if (data.query_vector_3d) state.world?.showQueryBeacon(data.query_vector_3d);
        state.statusMsg.search = "";
        state.liveOut.search = {
          live: true,
          html:
            (data.results || []).map((h) => hitRow(h, Number(h.score).toFixed(3))).join("") +
            `<div class="credit-line align-right">Live · ${data.ms} ms · ${escapeHtml(data.backend)}</div>`,
        };
        state.busy.search = false;
        renderStopCard(11);
        return;
      }
    } catch {
      state.statusMsg.search = "Server unreachable, using the local 147 doc preview.";
    }
    state.busy.search = false;
  }

  const docs = state.galaxyData?.docs || [];
  const lower = queryText.toLowerCase();
  const aliases = [
    ["gün batımı", ["salacak", "kız kulesi", "galata", "pierre loti", "view"]],
    ["sunset", ["salacak", "kız kulesi", "galata", "pierre loti", "view"]],
    ["fish", ["balık ekmek", "eminönü", "simit"]],
    ["devfest", ["devfest", "wyndham", "levent", "metro"]],
  ];
  const terms = [lower];
  aliases.forEach(([k, vals]) => {
    if (lower.includes(k)) terms.push(...vals);
  });

  const hits = docs
    .map((d) => {
      const hay = `${d.title} ${d.district} ${d.category} ${d.snippet}`.toLowerCase();
      let score = 0;
      terms.forEach((t) => {
        t.split(/\s+/).forEach((tok) => {
          if (tok.length > 2 && hay.includes(tok)) score += 1;
        });
      });
      return { ...d, rankScore: score };
    })
    .filter((d) => d.rankScore > 0)
    .sort((a, b) => b.rankScore - a.rankScore)
    .slice(0, 3);

  state.liveOut.search = {
    live: false,
    html: hits.length
      ? hits.map((h, idx) => hitRow({ ...h, district: h.district || h.collection }, `Preview #${idx + 1}`)).join("")
      : '<div class="muted">No local preview match. Start FastAPI for full semantic search.</div>',
  };
  renderStopCard(11);
}

/* ---------- /api/health Polling Every 2s Until All Models Ready or Off ---------- */
async function pollHealth() {
  try {
    const res = await fetch("/api/health", { signal: AbortSignal.timeout(1500) });
    if (!res.ok) throw new Error("not ok");
    const data = await res.json();
    if (data && data.ok) {
      const wasLive = state.serverState === "live";
      state.serverState = "live";
      state.backendName = data.backend || "live";
      state.apiCaps.audio = Boolean(data.audio);
      state.apiCaps.cv = Boolean(data.cv);
      state.models = data.models || {};
      state.warmupS = data.warmup_s ?? null;

      const states = Object.values(state.models);
      const stillWarming = states.some((v) => v === "loading" || v === "waiting");
      $("apiChip").classList.add("live");
      $("apiText").innerHTML = stillWarming
        ? `Live <span class="api-detail">(warming)</span>`
        : `Live <span class="api-detail">(${escapeHtml(state.backendName)})</span>`;

      if (!wasLive && state.liveOut.search && !state.liveOut.search.live) state.liveOut.search = null;
      renderStopCard(state.stop);
      if (stillWarming) setTimeout(pollHealth, 2000);
      return;
    }
  } catch {
    state.serverState = "offline";
    $("apiChip").classList.remove("live");
    $("apiText").textContent = "Recorded";
  }
}

function toggleTimer() {
  const btn = $("btnTimer");
  if (!btn) return;
  if (state.timerOn) {
    clearInterval(state.timerHandle);
    state.timerOn = false;
    btn.classList.remove("yellow");
    return;
  }
  state.timerOn = true;
  btn.classList.add("yellow");
  state.timerHandle = setInterval(() => {
    if (state.timerSec > 0) state.timerSec -= 1;
    const m = Math.floor(state.timerSec / 60);
    const s = state.timerSec % 60;
    btn.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }, 1000);
}

/* The walk hint shows only while the card is hidden and nobody has touched the 3D view yet. */
function markWalked() {
  if (state.walked) return;
  state.walked = true;
  document.body.classList.add("walked");
}

async function init() {
  buildMetroRail();

  state.world = new IstanbulWorld3D($("worldCanvas"), {
    onSelectDoc: (doc) => {
      state.selectedDoc = doc;
      window.IstanbulAudio.playPluck(doc.title.length);
      renderStopCard(3);
    },
    onSelectDim: (dim) => {
      state.activeDim = dim;
      window.IstanbulAudio.playMatryoshka(dim);
      renderStopCard(8);
    },
  });

  buildAnnotations();

  const [gRes, lRes] = await Promise.allSettled([fetch("data/galaxy_3d.json"), fetch("data/live.json")]);
  if (gRes.status === "fulfilled" && gRes.value.ok) {
    state.galaxyData = await gRes.value.json();
    state.selectedDoc = state.galaxyData.docs.find((d) => d.id === "balik-ekmek") || state.galaxyData.docs[0];
    state.world.loadGalaxyData(state.galaxyData);
  }
  if (lRes.status === "fulfilled" && lRes.value.ok) {
    state.liveCache = await lRes.value.json();
  }

  $("btnPrev").addEventListener("click", () => goToStop(state.pos - 1));
  $("btnNext").addEventListener("click", () => goToStop(state.pos + 1));
  $("btnConfPoint").addEventListener("click", () => goToStop(11));
  $("btnClosePop").addEventListener("click", closePinPopover);
  $("btnWalkToPin").addEventListener("click", () => {
    if (state.activePopPin) goToStop(state.activePopPin.stopId);
  });
  $("btnLabels")?.addEventListener("click", (e) => {
    state.labelsOn = !state.labelsOn;
    state.world.setShowAnnotations(state.labelsOn);
    e.currentTarget.textContent = state.labelsOn ? "Labels: On" : "Labels: Off";
  });
  $("btnTimer")?.addEventListener("click", toggleTimer);
  $("btnAmbient")?.addEventListener("click", (e) => {
    const on = window.IstanbulAudio.toggleAmbient();
    e.currentTarget.textContent = on ? "Music: On" : "Music: Off";
    e.currentTarget.classList.toggle("green", on);
  });
  $("btnSound").addEventListener("click", (e) => {
    const muted = window.IstanbulAudio.toggleMute();
    e.currentTarget.textContent = muted ? "SFX: Off" : "SFX: On";
    e.currentTarget.classList.toggle("sky", !muted);
    if (muted && $("btnAmbient")) {
      $("btnAmbient").textContent = "Music: Off";
      $("btnAmbient").classList.remove("green");
    }
  });
  $("btnNotes").addEventListener("click", (e) => {
    const open = $("notesCard").classList.toggle("open");
    e.currentTarget.classList.toggle("yellow", open);
  });
  $("btnToggleHud").addEventListener("click", (e) => {
    const hidden = document.body.classList.toggle("hud-hidden");
    e.currentTarget.classList.toggle("yellow", hidden);
  });
  $("btnFull")?.addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });
  $("worldCanvas").addEventListener("pointerdown", markWalked);

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    const k = e.key;
    if (k === "ArrowRight" || k === "PageDown" || k === " " || (k === "Enter" && state.screen === "cover")) {
      if (k === "Enter" && e.target.tagName === "BUTTON" && e.target.id !== "btnCoverStart") return;
      e.preventDefault();
      goToStop(state.pos + 1);
    } else if (k === "ArrowLeft" || k === "PageUp") {
      e.preventDefault();
      goToStop(state.pos - 1);
    } else if (k === "Home") {
      goToStop(-1);
    } else if (k === "End") {
      goToStop(STOPS.length);
    } else if (k === "l" || k === "L") {
      $("btnLabels")?.click();
    } else if (k === "b" || k === "B") {
      $("btnAmbient")?.click();
    } else if (k === "h" || k === "H") {
      $("btnToggleHud").click();
    } else if (k === "n" || k === "N") {
      $("btnNotes").click();
    } else if (k === "m" || k === "M") {
      $("btnSound").click();
    } else if (k === "f" || k === "F") {
      $("btnFull")?.click();
    } else if ((k === "c" || k === "C") && state.screen === "stop") {
      setCodeTab(!state.codeTab);
    } else if ("wasdWASD".includes(k) && k.length === 1) {
      markWalked();
    } else if (k === "Escape") {
      closePinPopover();
      document.body.classList.remove("sheet-open");
    }
  });

  const hash = window.location.hash.replace("#", "");
  const hashStop = Number(hash);
  if (hash === "end") goToStop(STOPS.length, true);
  else if (hash && hashStop >= 1 && hashStop <= STOPS.length) goToStop(hashStop - 1, true);
  else goToStop(-1, true);
  pollHealth();
}

init();
