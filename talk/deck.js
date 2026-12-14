/* On-track 12-stop EmbeddingGemma 2 + Nerede presentation aligned with live.json and app/talk.py. */

import { CAMERA_STOPS, IstanbulWorld3D, LANDMARK_ANNOTATIONS } from "./world3d.js";

const AUDIO_META = {
  fasil: { label: "Saz semaisi (kemençe & oud, before 1939)", sub: "Public domain · Gallica", color: 0xfbbc04 },
  tea: { label: "Tea pour", sub: "Public domain · chocoholic", color: 0x34a853 },
  tram: { label: "Tram bell (Sydney)", sub: "CC BY-SA 4.0 · Andy Mabbett", color: 0xea4335 },
  vapur: { label: "Ship horn", sub: "CC0 1.0 · Tvabutzku1234", color: 0x4285f4 },
  rain: { label: "Rain", sub: "CC BY-SA 3.0 · Nicholas Gemini", color: 0x63c5f2 },
  marti: { label: "Gulls", sub: "CC BY-SA 4.0 · Cedric Mroczko", color: 0x4285f4 },
};

const VISION_PRESET_LIST = [
  {
    id: "kediler",
    label: "Cat (kediler)",
    file: "kediler.jpg",
    credit: "Wikimedia Commons · query_images/kediler.jpg",
  },
  { id: "kunefe", label: "Künefe", file: "kunefe.jpg", credit: "Wikimedia Commons · query_images/kunefe.jpg" },
  {
    id: "turk-kahvesi",
    label: "Turkish coffee",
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
  { id: "manzara", label: '"manzara"' },
  { id: "tatli", label: '"tatlı"' },
  { id: "muze", label: '"müze"' },
  { id: "vapur", label: '"vapur" (edge case)' },
  { id: "vapur-turu", label: '"vapur turu"' },
  { id: "bilet", label: '"bilet"' },
];

const STOPS = [
  {
    time: "00:00",
    landmark: "1. Eminönü Waterfront",
    title: "Nerede? Semantic Search for Istanbul",
    notes:
      "Welcome to DevFest Istanbul 2026! Click Music: On for soft ambient Bosphorus chords. Start with our real recorded hook from live.json: 'nerede balik ekmek yenir?' and 'best fish sandwich near the bridge' share zero words, yet cosine similarity is 0.745 and both find Balik ekmek first (0.827 and 0.760)!",
  },
  {
    time: "02:30",
    landmark: "2. Galata Bridge",
    title: "How EmbeddingGemma 2 Turns Text into Vectors",
    notes:
      "Walk onto Galata Bridge. EmbeddingGemma 2 (270M text encoder, 8,192 tokens, 100+ languages) splits text into subword tokens, blends context across layers via self-attention, then mean-pools and L2-normalizes into 768 floats.",
  },
  {
    time: "05:30",
    landmark: "3. Unit Hypersphere",
    title: "Task Prompts & Cosine Geometry",
    notes:
      "Two practical rules from nerede/prompts.py: retrieval is asymmetric (query prefix vs document prefix), and L2-normalization turns cosine similarity into one dot product (a @ b). Real 768d pairs: Galata Kulesi + Kiz Kulesi 0.847, Ayasofya + Blue Mosque 0.751, Balik ekmek + Simit 0.717, Balik ekmek + Topkapi Palace 0.611.",
  },
  {
    time: "08:30",
    landmark: "4. Bosphorus Overview",
    title: "Building & Searching a Tiny Vector Index",
    notes:
      "All 147 docs and 106 photos sit in one NumPy matrix in nerede/index.py. Click 'Morph to Meaning' to watch the 253 real EmbeddingGemma 2 vectors fly from Bosphorus geography into semantic neighborhoods!",
  },
  {
    time: "11:30",
    landmark: "5. Karaköy Modality Gates",
    title: "One Checkpoint, Four Modalities (Apache 2.0)",
    notes:
      "Load only the encoders you need: 270M text, +170M vision (280 tokens/img), +300M audio (16 kHz, 25 tok/s, 5.5 min), or all 740M with video. Every encoder writes to the same 768d sphere, and media takes no text prefix.",
  },
  {
    time: "14:00",
    landmark: "6. Şehir Hatları Vapur Ferry",
    title: "Audio Embeddings & the Modality Gap",
    notes:
      "Real CC0/CC-BY clips from data/audio/. Highlight the modality gap insight from app/talk.py: raw audio embeddings cluster tightly around one shared 'this is audio' direction, so subtracting the mean clip vector (center=True) surfaces what is unique to each sound. Keep focus on saz semaisi, tea pour, and tram bell!",
  },
  {
    time: "16:30",
    landmark: "7. Balat & Cihangir",
    title: "Photo Search & Region Computer Vision",
    notes:
      "Unseen photos from data/query_images/ (not in the index, so not circular!): on kediler.jpg the COCO detector finds cat (0.999) and EmbeddingGemma 2 finds Istanbul'un kedileri. On simit.jpg, COCO calls it a 'donut', yet EmbeddingGemma 2 still matches Simit first!",
  },
  {
    time: "19:00",
    landmark: "8. Galata Tower Sunset",
    title: "Photo + Words: Multimodal Vector Algebra",
    notes:
      "Shipping in app/main.py: add a photo vector and a word vector at weight 1.0, then re-normalize. Real outputs: Galata + 'cami' lands on Suleymaniye, Rustem Pasa, and Blue Mosque! Ferry + 'tren' lands on Tunel, Golden Horn Metro Bridge, and Marmaray!",
  },
  {
    time: "21:00",
    landmark: "9. Matryoshka Sanctuary",
    title: "Matryoshka Truncation: 768d to 256d",
    notes:
      "Measured on our 72 bilingual queries (docs/en/workshop/3-measure.md): 768d recall@3 is 0.97, 512d is 0.99, 256d stays 0.97 at one-third the storage (1,024 B/doc), and 128d is 0.86. Always re-normalize right after slicing!",
  },
  {
    time: "23:30",
    landmark: "10. Üsküdar Hybrid Roundabout",
    title: "Fixing Short Queries with Zero-Shot Routing",
    notes:
      "One-word queries drop to 0.68 precision@5 with plain vectors. Zero-shot Router (task: classification) + small BM25 boost for 1 to 2 words lifts precision@5 to 0.83 with PyTorch (0.86 with LiteRT). Try 'manzara', 'bilet', or 'vapur turu'!",
  },
  {
    time: "25:30",
    landmark: "11. 15 July Martyrs Bridge",
    title: "One Index, Every Runtime + Browser",
    notes:
      "Build once with PyTorch; query via OpenVINO GPU (6.6 ms), LiteRT GPU (17 ms), PyTorch CPU (23 ms), Browser WebGPU fp16 (31 ms) or q4 (160 ms, $0 server), or LiteRT CPU container (40 ms, 165 MB int4, 200 MB RAM, 1.1s cold start). Cosine vs PyTorch stays 0.985 to 1.00!",
  },
  {
    time: "28:00",
    landmark: "12. Conf Point · Wyndham Grand Levent",
    title: "Live Demo at DevFest İstanbul 2026",
    notes:
      "We arrive at Wyndham Grand Istanbul Levent (19 Dec 2026, direct indoor M2/M6 Levent Metro access). Test a live Turkish or English question, share the Apache 2.0 repo, and play the finale chord!",
  },
];

const state = {
  stop: 0,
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
  timerSec: 30 * 60,
  timerOn: false,
  timerHandle: null,
};

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightPython(code) {
  const escaped = escapeHtml(code);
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
        <span>${filename}</span>
        <button class="copy-btn" data-copy="${id}" type="button">Copy</button>
      </div>
      <pre id="${id}"><code>${highlightPython(rawCode)}</code></pre>
    </div>
  `;
}

function sourceBadge(isLive) {
  return isLive ? '<span class="badge score">Live</span>' : '<span class="badge gold">Recorded</span>';
}

function modelWarmNotice(keys) {
  if (state.serverState !== "live") return "";
  const loading = keys.filter((k) => state.models[k] === "loading" || state.models[k] === "waiting");
  if (!loading.length) return "";
  const elapsed = state.warmupS != null ? ` (${state.warmupS}s)` : "";
  return `<div class="status-banner">Warming up ${loading.join(", ")} on server${elapsed}... showing recorded output meanwhile.</div>`;
}

function bindCopyButtons() {
  document.querySelectorAll(".copy-btn[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pre = $(btn.dataset.copy);
      if (!pre) return;
      try {
        await navigator.clipboard.writeText(pre.textContent || "");
        btn.textContent = "Copied!";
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
  STOPS.forEach((s, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "station-dot";
    dot.textContent = String(i + 1);
    dot.title = `${i + 1}. ${s.title} (${s.time})`;
    dot.addEventListener("click", () => goToStop(i));
    rail.appendChild(dot);
  });
}

function goToStop(idx, instant = false) {
  const clamped = Math.max(0, Math.min(STOPS.length - 1, idx));
  state.stop = clamped;
  closePinPopover();
  if (state.world) state.world.goToStop(clamped, instant);

  const camStop = CAMERA_STOPS[clamped];
  $("areaPill").textContent = camStop?.area || "Istanbul";
  if ($("mobileCounter")) {
    $("mobileCounter").textContent = `${String(clamped + 1).padStart(2, "0")} / ${STOPS.length}`;
  }
  window.IstanbulAudio.setMood(camStop?.mood || "morning");

  document.querySelectorAll(".station-dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === clamped);
    dot.classList.toggle("visited", i < clamped);
  });

  const stop = STOPS[clamped];
  $("notesTitle").textContent = `Slide ${clamped + 1} · ${stop.time} · ${stop.landmark}`;
  $("notesText").textContent = stop.notes;

  renderStopCard(clamped);
  bindCopyButtons();
  window.history.replaceState(null, "", `#${clamped + 1}`);

  if (clamped === 10 && state.world) {
    setTimeout(() => state.world.launchRuntimeRace(), 650);
  }
}

/* ---------- Real Measured Slide Renderer ---------- */
function renderStopCard(i) {
  const s = STOPS[i];
  const card = $("storyCard");
  const live = state.liveCache;
  const header = `
    <div class="story-meta">
      <span class="stop-tag">SLIDE ${String(i + 1).padStart(2, "0")} / 12 · ${s.time}</span>
      <span class="landmark-tag">${s.landmark}</span>
    </div>
    <h1>${s.title}</h1>
  `;

  if (i === 0) {
    const hook = live?.hook;
    const simScore = hook?.similarity ? hook.similarity.toFixed(3) : "0.745";
    const trTop = hook?.search?.["nerede balık ekmek yenir?"]?.[0];
    const enTop = hook?.search?.["best fish sandwich near the bridge"]?.[0];
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Goal:</strong> Turkish + English multimodal search over <strong>147 docs and 106 photos</strong> with EmbeddingGemma 2.</li>
        <li><strong>Hook:</strong> <em>"nerede balık ekmek yenir?"</em> and <em>"best fish sandwich near the bridge"</em> share <strong>0 words</strong>, yet both find the same place first.</li>
      </ul>
      <div class="depth-box">
        <div style="display:flex; justify-content:space-between; align-items:center">
          <span class="depth-label">Cross-Lingual Query Match</span>
          ${sourceBadge(false)}
        </div>
        <div class="btn-row">
          <button class="btn sm ${!state.semanticMode ? "red" : ""}" id="s1Key" type="button">Keyword (0 shared)</button>
          <button class="btn sm ${state.semanticMode ? "green" : ""}" id="s1Sem" type="button">EmbeddingGemma 2 (cos ${simScore})</button>
        </div>
        <div style="font-size: 0.84rem; line-height: 1.44">
          ${
            state.semanticMode
              ? `<strong>TR #1:</strong> ${trTop?.title || "Balık ekmek"} (${trTop?.score?.toFixed(3) || "0.827"}) · <strong>EN #1:</strong> ${enTop?.title || "Balık ekmek"} (${enTop?.score?.toFixed(3) || "0.760"})`
              : "<strong>0 matching tokens.</strong> Keyword search fails across languages without hand-built synonym tables."
          }
        </div>
      </div>
      ${codeBlock(
        "workshop/01_hello_embeddings.py",
        `model = SentenceTransformer(
    "google/embeddinggemma-2",
    device=pick_torch_device(),
    config_kwargs={"vision_config": None, "audio_config": None},
)
doc_emb = model.encode(documents, prompt_name="Document")
query_emb = model.encode(queries, prompt_name="SearchQuery")
scores = model.similarity(query_emb, doc_emb)`,
      )}
      <div class="btn-row">
        <button class="btn yellow" id="btnOverture" type="button">Play Overture</button>
        <button class="btn blue" id="btnStartWalk" type="button">Walk to Slide 2</button>
      </div>
    `;
    $("s1Key").addEventListener("click", () => {
      state.semanticMode = false;
      window.IstanbulAudio.playFlip(false);
      renderStopCard(0);
      bindCopyButtons();
    });
    $("s1Sem").addEventListener("click", () => {
      state.semanticMode = true;
      window.IstanbulAudio.playFlip(true);
      renderStopCard(0);
      bindCopyButtons();
    });
    $("btnOverture").addEventListener("click", () => window.IstanbulAudio.playOverture());
    $("btnStartWalk").addEventListener("click", () => goToStop(1));
  } else if (i === 1) {
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>1. Tokenize:</strong> 100+ languages inside an <strong>8,192-token</strong> window.</li>
        <li><strong>2. Self-Attention:</strong> Context blends across neighbors (<em>"fish" + "bridge"</em> moves toward Eminönü).</li>
        <li><strong>3. Pool & L2-Normalize:</strong> Compresses the sentence into one unit-length <strong>768d vector</strong>.</li>
      </ul>
      ${codeBlock(
        "nerede/embedders.py",
        `def _normalize(v: np.ndarray) -> np.ndarray:
    v = np.asarray(v, dtype=np.float32)
    return v / np.linalg.norm(v, axis=-1, keepdims=True)

# Setting an encoder config to None skips loading it: text-only is 270M params, not 740M.
config_kwargs = {}
if "image" not in modalities:
    config_kwargs["vision_config"] = None
if "audio" not in modalities:
    config_kwargs["audio_config"] = None`,
      )}
    `;
  } else if (i === 2) {
    const pairs = (live?.similarity || []).slice(0, 4);
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Asymmetric prompts:</strong> Queries and documents use distinct prefixes; media takes none.</li>
        <li><strong>Unit sphere:</strong> Because <code>||a|| = ||b|| = 1</code>, cosine similarity equals <code>a @ b</code>.</li>
      </ul>
      ${codeBlock(
        "nerede/prompts.py",
        `def query(text: str, task: str = "search result") -> str:
    return f"task: {task} | query: {_plain(text)}"

def document(text: str, title: str = "none") -> str:
    return f"title: {_plain(title)} | text: {_plain(text)}"`,
      )}
      <div class="item-list" id="pairRows">
        ${pairs
          .map(
            (p, idx) => `
          <button class="item-row ${Math.abs(p.score - state.activePairScore) < 0.002 ? "active" : ""}" data-pair="${idx}" type="button">
            <span><strong>${p.a} + ${p.b}</strong> <small style="color:var(--muted)">(${p.angle_deg} deg)</small></span>
            <span class="badge ${p.score >= 0.74 ? "score" : p.score >= 0.66 ? "gold" : "tr"}">${p.score.toFixed(3)}</span>
          </button>`,
          )
          .join("")}
      </div>
      ${
        state.serverState === "live"
          ? `<div class="search-bar">
          <input id="simA" type="text" placeholder="Text A" value="balık ekmek" />
          <input id="simB" type="text" placeholder="Text B" value="fish sandwich" />
          <button class="btn sm blue" id="btnRunSim" type="button" ${state.busy.sim ? "disabled" : ""}>${state.busy.sim ? "..." : "Live"}</button>
        </div>`
          : ""
      }
      ${state.statusMsg.sim ? `<div class="status-banner">${escapeHtml(state.statusMsg.sim)}</div>` : ""}
      ${
        state.liveOut.sim
          ? `<div class="depth-box">
          <div style="display:flex; justify-content:space-between; align-items:center">
            <strong>${escapeHtml(state.liveOut.sim.a)} + ${escapeHtml(state.liveOut.sim.b)}</strong>
            ${sourceBadge(true)}
          </div>
          <div class="formula-pill">cos = ${state.liveOut.sim.score} · ${state.liveOut.sim.angle_deg} deg · ${state.liveOut.sim.ms} ms</div>
        </div>`
          : ""
      }
    `;
    document.querySelectorAll("#pairRows .item-row").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pair = pairs[Number(btn.dataset.pair)];
        state.activePairScore = pair.score;
        state.world?.setCosineAngle(pair.score);
        window.IstanbulAudio.playCosineHarmony(pair.score);
        renderStopCard(2);
        bindCopyButtons();
      });
    });
    if ($("btnRunSim")) $("btnRunSim").addEventListener("click", runLiveSimilarity);
  } else if (i === 3) {
    const doc = state.selectedDoc || state.galaxyData?.docs?.[0];
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li>All <strong>147 docs + 106 photos</strong> live in one NumPy matrix.</li>
        <li>Click <strong>Morph to Meaning</strong> to fly from Bosphorus coordinates into real 256d PCA clusters.</li>
      </ul>
      <div class="btn-row">
        <button class="btn sm ${state.galaxyMorph === 0 ? "blue" : ""}" id="gMap" type="button">1. Map Lat/Lon</button>
        <button class="btn sm ${state.galaxyMorph === 1 ? "yellow" : ""}" id="gSem" type="button">2. Morph to Meaning</button>
        <button class="btn sm" id="gPhotos" type="button">Photos: ${state.galaxyPhotos ? "On" : "Off"}</button>
        ${["all", "food", "history", "bilingual"]
          .map(
            (f) =>
              `<button class="btn sm ${state.galaxyFilter === f ? "sky" : ""}" data-gf="${f}" type="button">${f === "bilingual" ? "TR vs EN" : f}</button>`,
          )
          .join("")}
      </div>
      ${codeBlock(
        "nerede/index.py",
        `scores = truncate(self.vectors, dim) @ truncate(query_vector, dim)
if text is not None:
    scores = scores + self.boosts(text, intent)
scores[~keep] = -np.inf
order = np.argsort(-scores)[: min(k, int(keep.sum()))]`,
      )}
      ${
        doc
          ? `<div class="depth-box">
          <div style="display:flex; justify-content:space-between; align-items:center">
            <strong>${doc.title}</strong>
            <span class="badge ${doc.lang === "tr" ? "tr" : "en"}">${(doc.lang || "en").toUpperCase()} · ${doc.district || doc.collection}</span>
          </div>
          <div class="item-list">
            ${(doc.neighbors || [])
              .map(
                (nb) => `
              <button class="item-row" data-nb="${nb.id}" type="button">
                <span>${nb.title}</span>
                <span class="badge score">${nb.score.toFixed(2)}</span>
              </button>`,
              )
              .join("")}
          </div>
        </div>`
          : ""
      }
    `;
    $("gMap").addEventListener("click", () => {
      state.galaxyMorph = 0;
      state.world?.setGalaxyMorph(0);
      window.IstanbulAudio.playPluck(1);
      renderStopCard(3);
      bindCopyButtons();
    });
    $("gSem").addEventListener("click", () => {
      state.galaxyMorph = 1;
      state.world?.setGalaxyMorph(1);
      window.IstanbulAudio.playCosineHarmony(0.84);
      renderStopCard(3);
      bindCopyButtons();
    });
    $("gPhotos").addEventListener("click", () => {
      state.galaxyPhotos = !state.galaxyPhotos;
      state.world?.setGalaxyPhotos(state.galaxyPhotos);
      renderStopCard(3);
      bindCopyButtons();
    });
    document.querySelectorAll("[data-gf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.galaxyFilter = btn.dataset.gf;
        state.world?.setGalaxyFilter(state.galaxyFilter);
        renderStopCard(3);
        bindCopyButtons();
      });
    });
    document.querySelectorAll("[data-nb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.world?.selectGalaxyDoc(btn.dataset.nb, true);
        window.IstanbulAudio.playPluck(btn.dataset.nb.length);
      });
    });
  } else if (i === 4) {
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Modular checkpoint:</strong> Load only the encoders you need; every encoder writes into one 768d space.</li>
        <li><strong>Media bypass:</strong> Images, audio, and video pass in raw with zero text prefix.</li>
      </ul>
      <div class="depth-box">
        <div class="item-list">
          <div class="item-row"><span><strong>Text & Code</strong> (270M, 8K ctx)</span><span class="badge en">MTEB Code 78.7</span></div>
          <div class="item-row"><span><strong>+ Vision</strong> (+170M, 280 tok/img)</span><span class="badge gold">MIEB 64.6</span></div>
          <div class="item-row"><span><strong>+ Audio</strong> (+300M, 16 kHz, 5.5m)</span><span class="badge tr">MSEB 69.5</span></div>
          <div class="item-row"><span><strong>Full + Video</strong> (740M, 1 fps)</span><span class="badge score">MMEB 50.7</span></div>
        </div>
      </div>
      ${codeBlock(
        "nerede/embedders.py",
        `config_kwargs = {}
if "image" not in modalities:
    config_kwargs["vision_config"] = None
if "audio" not in modalities:
    config_kwargs["audio_config"] = None
self.model = SentenceTransformer(MODEL_ID, device=self.device, config_kwargs=config_kwargs)`,
      )}
    `;
  } else if (i === 5) {
    const liveAudio = state.liveOut.audio?.clip === state.activeSound ? state.liveOut.audio : null;
    const recAudio = live?.audio?.[state.activeSound];
    const meta = AUDIO_META[state.activeSound] || AUDIO_META.fasil;
    const hits = (liveAudio?.results || recAudio?.results || []).slice(0, 3);
    const credit = recAudio ? `Audio: ${recAudio.label} · ${recAudio.author} (${recAudio.license})` : meta.sub;

    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Real clips (16 kHz, 25 tok/s):</strong> Best stage clips are <strong>Saz semaisi</strong>, <strong>Tea pour</strong>, and <strong>Tram bell</strong>.</li>
        <li><strong>Modality gap fix:</strong> Subtracting the mean clip vector (<code>center=True</code>) separates each sound's meaning.</li>
      </ul>
      ${modelWarmNotice(["audio", "clips"])}
      <div class="pad-grid" id="soundPads">
        ${Object.entries(AUDIO_META)
          .map(
            ([id, info]) => `
          <button class="pad ${id === state.activeSound ? "active" : ""}" data-snd="${id}" type="button" ${state.busy.audio ? "disabled" : ""}>
            <strong>${info.label}</strong>
            <span>${info.sub}</span>
          </button>`,
          )
          .join("")}
      </div>
      ${state.statusMsg.audio ? `<div class="status-banner">${escapeHtml(state.statusMsg.audio)}</div>` : ""}
      ${codeBlock(
        "app/talk.py (modality gap centering)",
        `def _centered(vector: np.ndarray, bundled: dict) -> np.ndarray:
    return vector if bundled["mean"] is None else _normalize(vector - bundled["mean"])

vector = bundled["vectors"][preset] if preset else (await run_in_threadpool(_embed_audio, [wave]))[0]
if center:
    vector = _centered(vector, bundled)
places = main.index.search(vector, k=k, dim=dim, collection="places")`,
      )}
      <div class="depth-box">
        <div style="display:flex; justify-content:space-between; align-items:center">
          <span class="depth-label">Top Matches · ${meta.label}</span>
          ${sourceBadge(Boolean(liveAudio))}
        </div>
        <div class="item-list">
          ${
            hits.length
              ? hits
                  .map(
                    (m, idx) => `
              <div class="item-row">
                <span><strong>${m.title}</strong> · <small>${m.district || ""} · ${m.category || ""}</small></span>
                <span class="badge score">#${idx + 1}</span>
              </div>`,
                  )
                  .join("")
              : '<div style="font-size:0.84rem; color:var(--muted)">No matches recorded.</div>'
          }
        </div>
        <div class="credit-line">${escapeHtml(credit)}</div>
      </div>
    `;
    document.querySelectorAll("#soundPads .pad").forEach((btn) => {
      btn.addEventListener("click", () => triggerSoundPad(btn.dataset.snd));
    });
  } else if (i === 6) {
    const presetObj = VISION_PRESET_LIST.find((p) => p.id === state.activeVisionPreset) || VISION_PRESET_LIST[0];
    const isLiveVis = Boolean(state.liveOut.vision);
    const vData = state.liveOut.vision || live?.vision?.[state.activeVisionPreset];
    const detections = (vData?.detections || []).slice(0, 3);
    const activeDet = detections[state.activeCropIdx] || detections[0];
    const hits = (activeDet?.matches || vData?.scene || []).slice(0, 3);
    const cells = Array.from({ length: 70 }, () => "<div></div>").join("");
    const imgSrc = state.liveOut.vision?.previewUrl || `/query_images/${presetObj.file}`;
    const fallbackSrc = `../data/query_images/${presetObj.file}`;

    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Unseen test photos:</strong> 27 new Istanbul photos score <strong>0.74 top-1</strong> / <strong>0.85 top-3</strong>.</li>
        <li><strong>Detect + Embed:</strong> COCO calls <em>simit</em> a <em>"donut"</em>, yet EmbeddingGemma 2 still ranks <strong>Simit #1</strong>!</li>
      </ul>
      ${modelWarmNotice(["vision", "detector"])}
      <div class="btn-row">
        ${VISION_PRESET_LIST.map(
          (p) =>
            `<button class="btn sm ${p.id === state.activeVisionPreset && !isLiveVis ? "blue" : ""}" data-vp="${p.id}" type="button" ${state.busy.vision ? "disabled" : ""}>${p.label}</button>`,
        ).join("")}
        <button class="btn sm ${state.showPatchGrid ? "yellow" : ""}" id="btnPatchGrid" type="button">280-Token Grid</button>
      </div>
      <div class="photo-cv-frame">
        <img id="realCvImg" src="${imgSrc}" onerror="this.src='${fallbackSrc}'" alt="${presetObj.label}" />
        <div class="patch-grid ${state.showPatchGrid ? "show" : ""}">${cells}</div>
        ${detections
          .map((d, idx) => {
            const [x1, y1, x2, y2] = d.box;
            const style = `left:${(x1 * 100).toFixed(1)}%; top:${(y1 * 100).toFixed(1)}%; width:${((x2 - x1) * 100).toFixed(1)}%; height:${((y2 - y1) * 100).toFixed(1)}%; --crop-color:${d.color || "#4285F4"};`;
            return `<div class="cv-crop-box ${idx === state.activeCropIdx ? "active" : ""}" data-crop="${idx}" style="${style}">
              <span class="cv-crop-label">${d.label_tr || d.label} · ${Number(d.confidence).toFixed(2)}</span>
            </div>`;
          })
          .join("")}
      </div>
      ${state.statusMsg.vision ? `<div class="status-banner">${escapeHtml(state.statusMsg.vision)}</div>` : ""}
      ${codeBlock(
        "app/talk.py (batch full photo + crops)",
        `found = await run_in_threadpool(find, image, min_conf, max_boxes)
detect_ms = _ms(start)
vectors = await run_in_threadpool(model.embed_images, [image, *(crop(image, d["box"]) for d in found)])`,
      )}
      <div class="depth-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px">
          <strong style="font-size:0.84rem">${activeDet ? `Box: ${activeDet.label} (${activeDet.label_tr})` : "Whole Scene"}</strong>
          <div style="display:flex; gap:6px; align-items:center">
            ${sourceBadge(isLiveVis)}
            <label class="btn sm sky" style="cursor:pointer">
              ${state.busy.vision ? "Working..." : "Upload"}
              <input id="cvUpload" type="file" accept="image/*" style="display:none" ${state.busy.vision ? "disabled" : ""} />
            </label>
          </div>
        </div>
        <div class="item-list">
          ${hits
            .map(
              (h) =>
                `<div class="item-row"><span><strong>${h.title}</strong> · <small>${h.district || ""}</small></span><span class="badge score">${Number(h.score).toFixed(3)}</span></div>`,
            )
            .join("")}
        </div>
        <div class="credit-line">${escapeHtml(isLiveVis ? "Uploaded local photo" : presetObj.credit + " (see data/query_images/ATTRIBUTION.md)")}</div>
      </div>
    `;
    document.querySelectorAll("[data-vp]").forEach((btn) => {
      btn.addEventListener("click", () => selectVisionPreset(btn.dataset.vp));
    });
    $("btnPatchGrid").addEventListener("click", () => {
      state.showPatchGrid = !state.showPatchGrid;
      renderStopCard(6);
      bindCopyButtons();
    });
    document.querySelectorAll("[data-crop]").forEach((box) => {
      box.addEventListener("click", () => {
        state.activeCropIdx = Number(box.dataset.crop);
        window.IstanbulAudio.playPluck(state.activeCropIdx + 4);
        renderStopCard(6);
        bindCopyButtons();
      });
    });
    $("cvUpload").addEventListener("change", (e) => handlePhotoUpload(e.target.files?.[0]));
  } else if (i === 7) {
    const activeObj = REMIX_STOPS.find((r) => r.key === state.activeRemix) || REMIX_STOPS[0];
    const isLiveRx = Boolean(state.liveOut.remix);
    const remixData = state.liveOut.remix || live?.remix?.[state.activeRemix];
    const results = (remixData?.results || []).slice(0, 3);
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Already shipping in <code>app/main.py</code>:</strong> Add a photo vector and a word vector at weight <code>1.0</code>, then re-normalize.</li>
        <li>Real shifts: <em>Galata + "cami"</em> lands on <strong>Süleymaniye</strong>; <em>Ferry + "tren"</em> lands on <strong>Tünel & Marmaray</strong>.</li>
      </ul>
      ${codeBlock(
        "app/main.py (search by photo)",
        `if q and q.strip():  # photo + words: one query vector, normalize(photo + text)
    text = (await run_in_threadpool(embedder.embed, [query(q)]))[0]
    vector = (vector + text) / np.linalg.norm(vector + text)
places = index.search_by_photo(vector, k=k, dim=dim)`,
      )}
      <div class="btn-row">
        ${REMIX_STOPS.map(
          (r) =>
            `<button class="btn sm ${r.key === state.activeRemix && !isLiveRx ? "yellow" : ""}" data-rx="${r.key}" type="button" ${state.busy.remix ? "disabled" : ""}>${r.label}</button>`,
        ).join("")}
      </div>
      ${
        state.serverState === "live"
          ? `<div class="search-bar">
          <input id="rxText" type="text" placeholder='Add word to Galata (e.g. "yağmur", "cami")' />
          <button class="btn sm blue" id="btnLiveRemix" type="button" ${state.busy.remix ? "disabled" : ""}>${state.busy.remix ? "..." : "Live"}</button>
        </div>`
          : ""
      }
      ${state.statusMsg.remix ? `<div class="status-banner">${escapeHtml(state.statusMsg.remix)}</div>` : ""}
      <div class="depth-box">
        <div style="display:flex; justify-content:space-between; align-items:center">
          <span class="depth-label">${escapeHtml(remixData?.formula || activeObj.label)}</span>
          ${sourceBadge(isLiveRx)}
        </div>
        <div class="item-list">
          ${results
            .map(
              (r) =>
                `<div class="item-row"><span><strong>${r.title}</strong> · <small>${r.district || ""}</small></span><span class="badge score">${Number(r.score).toFixed(3)}</span></div>`,
            )
            .join("")}
        </div>
      </div>
    `;
    document.querySelectorAll("[data-rx]").forEach((btn) => {
      btn.addEventListener("click", () => triggerRemixPreset(btn.dataset.rx));
    });
    if ($("btnLiveRemix")) $("btnLiveRemix").addEventListener("click", triggerCustomRemix);
  } else if (i === 8) {
    const recMap = live?.measured?.["docs/en/workshop/3-measure.md"]?.recall || {
      768: { "recall@1": 0.83, "recall@3": 0.97, mrr: 0.902, bytes_per_vec: 3072 },
      512: { "recall@1": 0.81, "recall@3": 0.99, mrr: 0.885, bytes_per_vec: 2048 },
      256: { "recall@1": 0.78, "recall@3": 0.97, mrr: 0.872, bytes_per_vec: 1024 },
      128: { "recall@1": 0.72, "recall@3": 0.86, mrr: 0.803, bytes_per_vec: 512 },
    };
    const m = recMap[String(state.activeDim)];
    const sizePct = Math.round((m.bytes_per_vec / 3072) * 100);
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Matryoshka training:</strong> Coarse meaning sits in the first dimensions; <strong>256d keeps 0.97 recall@3</strong> at 1/3 the size.</li>
        <li><strong>Key rule:</strong> Always re-normalize right after slicing, or ranking degrades.</li>
      </ul>
      <div class="btn-row">
        ${[768, 512, 256, 128]
          .map(
            (d) =>
              `<button class="btn sm ${d === state.activeDim ? "yellow" : ""}" data-mdim="${d}" type="button">${d}d</button>`,
          )
          .join("")}
        <button class="btn sm sky" id="btnHearMat" type="button">Hear ${state.activeDim}d</button>
      </div>
      ${codeBlock(
        "nerede/index.py",
        `def truncate(vectors: np.ndarray, dim: int) -> np.ndarray:
    """Matryoshka: keep the first \`dim\` values, then re-normalize (skipping this silently hurts ranking)."""
    v = vectors[..., :dim]
    return v / np.linalg.norm(v, axis=-1, keepdims=True)`,
      )}
      <div class="depth-box">
        <div style="display:flex; justify-content:space-between"><span>Recall@3 · Recall@1 · MRR</span><strong>${m["recall@3"]} · ${m["recall@1"]} · ${m.mrr}</strong></div>
        <div class="meter"><div class="meter-fill" style="width:${Math.round(m["recall@3"] * 100)}%; background:var(--g-green)"></div></div>
        <div style="display:flex; justify-content:space-between; margin-top:4px"><span>Vector Storage</span><strong>${m.bytes_per_vec} B / doc (${sizePct}%)</strong></div>
        <div class="meter"><div class="meter-fill" style="width:${sizePct}%; background:var(--g-blue)"></div></div>
        <div class="credit-line">Source: docs/en/workshop/3-measure.md (72 bilingual queries)</div>
      </div>
    `;
    document.querySelectorAll("[data-mdim]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = Number(btn.dataset.mdim);
        state.activeDim = d;
        state.world?.setMatryoshkaDim(d);
        window.IstanbulAudio.playMatryoshka(d);
        renderStopCard(8);
        bindCopyButtons();
      });
    });
    $("btnHearMat").addEventListener("click", () => window.IstanbulAudio.playMatryoshka(state.activeDim));
  } else if (i === 9) {
    const rData = live?.router?.[state.activeRoute];
    const hybridTop = (rData?.hybrid || []).slice(0, 3);
    const vecTop = (rData?.vector || []).slice(0, 2);
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Short-query challenge:</strong> 1-word queries score <strong>0.68</strong> precision@5 with plain vectors.</li>
        <li><strong>Hybrid boost:</strong> Zero-shot <code>Router</code> + small BM25 boost lifts precision@5 to <strong>0.83</strong> with PyTorch (<strong>0.86</strong> with LiteRT).</li>
      </ul>
      <div class="btn-row">
        ${ROUTER_KEYS.map(
          (k) =>
            `<button class="btn sm ${k.id === state.activeRoute ? "blue" : ""}" data-rt="${k.id}" type="button">${k.label}</button>`,
        ).join("")}
      </div>
      ${codeBlock(
        "nerede/router.py",
        `class Router:
    def route(self, text: str) -> tuple[str, float]:
        scores = self.vectors @ self.embedder.embed(
            [classification(text)]
        )[0]
        best = int(np.argmax(scores))
        return self.labels[best], float(scores[best])`,
      )}
      <div class="depth-box">
        <div style="display:flex; justify-content:space-between; align-items:center">
          <span class="depth-label">Hybrid Top Hits · Intent: ${rData?.intent || "view"}</span>
          ${sourceBadge(false)}
        </div>
        <div style="font-size:0.84rem; font-weight:700">${hybridTop.map((h) => `${h.title} (${h.score.toFixed(2)})`).join(" · ")}</div>
        <div style="font-size:0.78rem; color:var(--muted)">Plain vector #1-2: ${vecTop.map((h) => h.title).join(", ")}</div>
      </div>
    `;
    document.querySelectorAll("[data-rt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeRoute = btn.dataset.rt;
        window.IstanbulAudio.playPluck(state.activeRoute.length * 2);
        renderStopCard(9);
        bindCopyButtons();
      });
    });
  } else if (i === 10) {
    card.innerHTML = `
      ${header}
      <ul class="slide-points">
        <li><strong>Build once, run anywhere:</strong> Index with PyTorch; query on OpenVINO, LiteRT (165 MB int4, 200 MB RAM), or browser WebGPU ($0 server).</li>
        <li><strong>Vector parity:</strong> Cosine vs PyTorch stays <strong>0.985 to 1.00</strong> with unchanged recall.</li>
      </ul>
      ${codeBlock(
        "Start warmed-up talk server locally",
        `scripts/demo/run.sh warm          # sets NEREDE_WARMUP=1
NEREDE_BACKEND=litert uv run uvicorn app.main:app`,
      )}
      <div class="depth-box">
        <div class="item-list">
          <div class="item-row"><span><strong>OpenVINO GPU</strong> (Arc B390)</span><span class="badge score">6.6 ms</span></div>
          <div class="item-row"><span><strong>LiteRT GPU</strong> (int4 · cos 0.985)</span><span class="badge en">17 ms</span></div>
          <div class="item-row"><span><strong>PyTorch CPU</strong> (bf16)</span><span class="badge gold">23 ms</span></div>
          <div class="item-row"><span><strong>Browser WebGPU</strong> (fp16 / q4)</span><span class="badge score">31 / 160 ms</span></div>
          <div class="item-row"><span><strong>LiteRT Container</strong> (1.1s · 200 MB)</span><span class="badge tr">40 ms</span></div>
        </div>
        <div class="credit-line">Source: docs/en/benchmarks.md (Core Ultra X7 358H, Arc B390)</div>
      </div>
      <button class="btn yellow" id="btnBridgeRace" type="button">Launch 3D Bridge Race</button>
    `;
    $("btnBridgeRace").addEventListener("click", () => {
      state.world?.launchRuntimeRace();
      [0, 1, 2, 3, 4].forEach((k) => setTimeout(() => window.IstanbulAudio.playPluck(k + 2), k * 140));
    });
  } else if (i === 11) {
    card.innerHTML = `
      ${header}
      <div class="depth-box" style="background: var(--g-red-soft)">
        <div class="depth-label" style="color: var(--g-red)">CONF POINT · DEVFEST İSTANBUL 2026</div>
        <strong>Wyndham Grand İstanbul Levent · 19 Dec 2026</strong>
        <div style="font-size:0.82rem; color:var(--ink)">Esentepe, Büyükdere Cd. No:177, Şişli · Direct indoor Metro M2/M6 access</div>
      </div>
      <div class="search-bar">
        <input id="liveQuery" type="text" value="nerede devfest?" placeholder="Ask Istanbul in TR or EN..." />
        <button class="btn sm blue" id="btnAskLive" type="button" ${state.busy.search ? "disabled" : ""}>${state.busy.search ? "..." : "Ask"}</button>
      </div>
      <div class="btn-row">
        <button class="btn sm" data-cq="nerede devfest?" type="button">nerede devfest?</button>
        <button class="btn sm" data-cq="how do I get to DevFest by metro?" type="button">DevFest by metro</button>
        <button class="btn sm" data-cq="nerede gün batımı izlenir?" type="button">gün batımı</button>
      </div>
      ${state.statusMsg.search ? `<div class="status-banner">${escapeHtml(state.statusMsg.search)}</div>` : ""}
      <div class="item-list" id="liveHits"></div>
      ${codeBlock(
        "Build it today (Apache 2.0 · github.com/onuralpszr/nerede)",
        `git clone https://github.com/onuralpszr/nerede && cd nerede
uv run workshop/00_setup_check.py
scripts/demo/run.sh warm`,
      )}
      <button class="btn yellow" id="btnFinale" type="button">Play Istanbul Finale Chord</button>
    `;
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
    runLiveSearch($("liveQuery").value);
  }
}

/* ---------- Live API Actions with Loading, Elapsed Timer, 503 & Error Handling ---------- */
async function runLiveSimilarity() {
  const a = $("simA")?.value.trim();
  const b = $("simB")?.value.trim();
  if (!a || !b || state.busy.sim) return;
  state.busy.sim = true;
  state.statusMsg.sim = "Computing live similarity...";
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
    bindCopyButtons();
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
    bindCopyButtons();
    return;
  }

  state.busy.audio = true;
  state.statusMsg.audio = "Searching with audio encoder...";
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
      state.statusMsg.audio = `Live audio match in ${data.ms} ms (${data.backend}).`;
      if (data.query_vector_3d) state.world?.showQueryBeacon(data.query_vector_3d);
    }
  } catch {
    state.statusMsg.audio = "Could not reach server, showing recorded hits.";
  } finally {
    state.busy.audio = false;
    renderStopCard(5);
    bindCopyButtons();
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
  bindCopyButtons();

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
    bindCopyButtons();
    return;
  }
  const previewUrl = URL.createObjectURL(file);
  if (state.serverState !== "live") {
    state.liveOut.vision = { previewUrl, scene: [], detections: [] };
    state.statusMsg.vision = "Preview loaded locally. Start the FastAPI server for live detection.";
    renderStopCard(6);
    bindCopyButtons();
    return;
  }
  const url = state.apiCaps.cv ? "/api/vision/analyze?k=3&max_boxes=3" : "/api/search/image?k=3";
  await callVisionApi(url, file, previewUrl);
}

async function callVisionApi(url, body, previewUrl) {
  state.busy.vision = true;
  const started = performance.now();
  state.statusMsg.vision = "Detecting objects & embedding crops (takes 4 to 6s on CPU)...";
  renderStopCard(6);
  const ticker = setInterval(() => {
    const sec = ((performance.now() - started) / 1000).toFixed(1);
    const el = document.querySelector(".status-banner");
    if (el && state.busy.vision) el.textContent = `Detecting objects & embedding crops... ${sec}s`;
  }, 300);

  try {
    const res = await fetch(url, { method: "POST", body });
    if (res.status === 503) {
      state.statusMsg.vision = "Vision or detector model is warming up, try again in a few seconds.";
    } else if (!res.ok) {
      state.statusMsg.vision = `Vision request returned ${res.status}. Check file format (JPEG/PNG/WebP).`;
    } else {
      const data = await res.json();
      state.liveOut.vision = {
        previewUrl,
        scene: data.scene_results || data.results || [],
        detections: data.detections || [],
      };
      state.activeCropIdx = 0;
      state.statusMsg.vision = `Live vision match in ${data.ms} ms (${data.detections?.length || 0} boxes).`;
    }
  } catch {
    state.statusMsg.vision = "Server unreachable, showing recorded detection boxes.";
  } finally {
    clearInterval(ticker);
    state.busy.vision = false;
    renderStopCard(6);
    bindCopyButtons();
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
  bindCopyButtons();

  if (state.serverState === "live") {
    await callRemixApi({ ...chosen.req, k: 3 });
  }
}

async function triggerCustomRemix() {
  const word = $("rxText")?.value.trim();
  if (!word || state.busy.remix) return;
  await callRemixApi({ base_place_id: "galata-kulesi", add_text: word, add_weight: 1.0, k: 3 });
}

async function callRemixApi(payload) {
  state.busy.remix = true;
  state.statusMsg.remix = "Mixing vectors on live server...";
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
      state.liveOut.remix = data;
      state.statusMsg.remix = `Live remix in ${data.ms} ms.`;
      if (data.query_vector_3d) state.world?.showQueryBeacon(data.query_vector_3d);
    }
  } catch {
    state.statusMsg.remix = "Server unreachable, showing recorded remix.";
  } finally {
    state.busy.remix = false;
    renderStopCard(7);
    bindCopyButtons();
  }
}

async function runLiveSearch(q) {
  const queryText = (q || "").trim();
  if (!queryText) return;
  const container = $("liveHits");
  if (!container) return;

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
        container.innerHTML =
          (data.results || [])
            .map(
              (h) => `
            <div class="item-row">
              <span><strong>${h.title}</strong> · <small>${h.district || h.collection}</small></span>
              <span class="badge score">${Number(h.score).toFixed(3)}</span>
            </div>`,
            )
            .join("") +
          `<div class="credit-line" style="text-align:right">Live · ${data.ms} ms · ${data.backend}</div>`;
        state.busy.search = false;
        return;
      }
    } catch {
      state.statusMsg.search = "Server unreachable, using local 147-doc preview.";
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

  container.innerHTML = hits.length
    ? hits
        .map(
          (h, idx) => `
      <div class="item-row">
        <span><strong>${h.title}</strong> · <small>${h.district || h.collection}</small></span>
        <span class="badge gold">Preview #${idx + 1}</span>
      </div>`,
        )
        .join("")
    : '<div style="font-size:0.84rem; color:var(--muted)">No local preview match. Start FastAPI for full semantic search.</div>';
}

/* ---------- /api/health Polling Every 2s Until All Models Ready or Off ---------- */
async function pollHealth() {
  try {
    const res = await fetch("/api/health", { signal: AbortSignal.timeout(1500) });
    if (!res.ok) throw new Error("not ok");
    const data = await res.json();
    if (data && data.ok) {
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
        ? `Live <span class="api-detail">(warming...)</span>`
        : `Live <span class="api-detail">(${escapeHtml(state.backendName)})</span>`;

      renderStopCard(state.stop);
      bindCopyButtons();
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

async function init() {
  buildMetroRail();

  state.world = new IstanbulWorld3D($("worldCanvas"), {
    onSelectDoc: (doc) => {
      state.selectedDoc = doc;
      window.IstanbulAudio.playPluck(doc.title.length);
      if (state.stop === 3) {
        renderStopCard(3);
        bindCopyButtons();
      }
    },
    onSelectDim: (dim) => {
      state.activeDim = dim;
      window.IstanbulAudio.playMatryoshka(dim);
      if (state.stop === 8) {
        renderStopCard(8);
        bindCopyButtons();
      }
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

  $("btnPrev").addEventListener("click", () => goToStop(state.stop - 1));
  $("btnNext").addEventListener("click", () => goToStop(state.stop + 1));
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
  $("btnToggleHud").addEventListener("click", () => {
    document.body.classList.toggle("hud-hidden");
  });
  $("btnFull")?.addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      goToStop(state.stop + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goToStop(state.stop - 1);
    } else if (e.key === "l" || e.key === "L") {
      $("btnLabels")?.click();
    } else if (e.key === "b" || e.key === "B") {
      $("btnAmbient")?.click();
    } else if (e.key === "h" || e.key === "H") {
      $("btnToggleHud").click();
    } else if (e.key === "n" || e.key === "N") {
      $("btnNotes").click();
    } else if (e.key === "m" || e.key === "M") {
      $("btnSound").click();
    } else if (e.key === "f" || e.key === "F") {
      $("btnFull")?.click();
    } else if (e.key === "Escape") {
      closePinPopover();
    }
  });

  const hashStop = Number(window.location.hash.replace("#", ""));
  goToStop(hashStop >= 1 && hashStop <= STOPS.length ? hashStop - 1 : 0, true);
  pollHealth();
}

init();
