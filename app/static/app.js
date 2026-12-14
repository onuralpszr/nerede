// Nerede? front end. Server mode calls the FastAPI app; Browser mode runs EmbeddingGemma 2 with
// transformers.js and searches index.json locally. Without a server (static hosting) it falls back
// to Browser mode on its own.

const TRANSFORMERS = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
const MODEL = "onnx-community/embeddinggemma-2-ONNX";
// Filters can be combined: "all" turns every one on, a click on any other includes or excludes it.
const FILTERS = ["places", "photos", "devfest", "talks", "devfest2025", "gemma"];

// Download sizes in MB, from the model repo, so the page can say what it will fetch before it starts.
// The text model also needs tokenizer.json (32 MB). The vision encoder is only fetched for search by photo.
const MB = {
  text: { q4: 175, fp16: 543, q4f16: 157, q8: 314, fp32: 1085 },
  vision: { q4: 109, fp16: 336, q4f16: 98, q8: 195, fp32: 671 },
  tokenizer: 32,
};
const SUFFIX = { q4: "_q4", fp16: "_fp16", q4f16: "_q4f16", q8: "_quantized", fp32: "" };
const MAX_PHOTO = 10 * 1024 * 1024; // the server's limit

const T = {
  tr: {
    subtitle:
      "İstanbul'u, DevFest'i ve EmbeddingGemma 2'yi anlamıyla ara. Türkçe sor, İngilizce cevaplar bul; ya da tam tersi.",
    event: "DevFest İstanbul 2026 · 19 Aralık · Wyndham Grand İstanbul Levent",
    placeholder: "balık ekmek nerede yenir? · where is DevFest?",
    go: "Ara",
    server: "Sunucu",
    browser: "Tarayıcı",
    dims: "boyut",
    where: "Model nerede çalışsın",
    tabs: {
      all: "Hepsi",
      places: "İstanbul",
      photos: "Fotoğraflar",
      devfest: "DevFest 2026",
      talks: "Konuşmalar",
      devfest2025: "DevFest 2025",
      gemma: "EmbeddingGemma",
    },
    filters: "Nerede arayalım",
    took: (r) => `<b>${r.ms} ms</b> · ${r.backend} · ${r.dim} boyut`,
    intent: "niyet",
    intents: {
      food: "yemek",
      history: "tarih",
      museum: "müze",
      view: "manzara",
      nature: "doğa",
      transport: "ulaşım",
      shopping: "alışveriş",
      neighborhood: "semt",
      nightlife: "gece hayatı",
      experience: "deneyim",
      devfest: "DevFest",
      ai: "yapay zekâ",
      // collection categories that are not router intents
      community: "topluluk",
      event: "etkinlik",
      tickets: "bilet",
      model: "model",
      prompts: "istemler",
      runtime: "çalışma ortamı",
      talk: "konuşma",
    },
    // connection pill
    checking: "Sunucu aranıyor…",
    connServer: (b) => `Sunucu bağlı · ${b}`,
    connWarming: "Sunucu modeli yüklüyor…",
    connError: "Sunucuda model açılamadı",
    connNoServer: "Sunucu yok, model tarayıcıda",
    connBrowserIdle: "Model henüz inmedi",
    connBrowserReady: (d) => `Model bu cihazda · ${d}`,
    connDownloading: (p) => `Model iniyor · %${p}`,
    connPreparing: "Model kuruluyor…",
    connOffline: "Çevrimdışı",
    connOfflineLocal: "Çevrimdışı · model bu cihazda",
    // status messages
    serverReady: "Sunucu hazır. Bir şey sor ya da aşağıdaki örneklerden birine dokun.",
    warming: "Sunucu modeli yüklüyor, birkaç saniye sürer. Yüklenince burada haber vereceğiz.",
    serverModelError: (m) => `Sunucuda model açılamadı (${m}). Tarayıcı modunu deneyebilirsin.`,
    staticMode: "Sunucu yok, her şey tarayıcında çalışıyor.",
    unreachable: "Sunucuya ulaşılamadı, tarayıcı moduna geçtik. Model bu cihazda çalışacak.",
    askText: (mb) =>
      `Tarayıcı modu modeli bu cihaza indirir: <b>${mb} MB</b>. Bir kez iner, sonra önbellekten açılır. Sorun cihazından çıkmaz.`,
    askWasm: "Bu tarayıcıda WebGPU yok, bu yüzden büyük model gerekiyor. Mobil veride sunucu modu daha iyi.",
    askInsecure:
      "Sayfa https ile açılmadığı için tarayıcı GPU'yu kullanamıyor ve modeli saklayamıyor, her açılışta yeniden iner.",
    askVision: (mb) => `Fotoğrafla aramak için görsel kodlayıcı da iner: <b>${mb} MB</b>. Bir kez iner.`,
    download: (mb) => `İndir (${mb} MB)`,
    downloadVision: (mb) => `İndir ve ara (${mb} MB)`,
    stayServer: "Sunucuda kal",
    cancel: "Vazgeç",
    downloading: (a, tot, p) => `Model iniyor: <b>${a} / ${tot} MB</b> · %${p}`,
    downloadingVision: (a, tot, p) => `Görsel kodlayıcı iniyor: <b>${a} / ${tot} MB</b> · %${p}`,
    opening: "Model önbellekten açılıyor…",
    preparing: "Model kuruluyor, bu birkaç saniye sürebilir…",
    ready: (d, n, p) => `Model hazır ve bu cihazda çalışıyor (<b>${d}</b>). ${n} belge, ${p} fotoğraf.`,
    cachedNote: "Bir dahaki sefere indirmeden açılır.",
    loadFailed: (m) => `Model açılamadı: ${m}`,
    tryWasm: (mb) => `GPU'suz dene (${mb} MB)`,
    searching: "Aranıyor…",
    slow: "Hâlâ arıyor, biraz sürüyor…",
    visionServer: "Fotoğraf modeli sunucuda açılıyor, ilk fotoğraf biraz sürebilir…",
    none: "Sonuç yok. Başka kelimelerle dene ya da başka filtreler seç.",
    network: "Bağlantı koptu, sunucuya ulaşılamadı.",
    offline: "İnternet bağlantın yok. Model bu cihazdaysa tarayıcı modu çalışmaya devam eder.",
    online: "Yeniden çevrimiçisin.",
    retrying: (s) => `Sunucu modeli hâlâ yüklüyor. ${s} saniye sonra yeniden deneyeceğiz.`,
    tooBig: "Fotoğraf çok büyük (en fazla 10 MB). Daha küçük bir fotoğraf dene.",
    notImage: "Bu bir fotoğraf gibi görünmüyor. JPEG, PNG ya da WebP dene.",
    noPhotoHere: "Bu sunucuda fotoğrafla arama yok, yalnızca metin var. Tarayıcı modunda deneyebilirsin.",
    retry: "Tekrar dene",
    useBrowser: "Tarayıcı moduna geç",
    error: "Bir şeyler ters gitti",
    findNearby: "Google Maps'te bul",
    source: "Kaynak",
    photoBy: "Fotoğraf",
    noPhoto: "Fotoğraf yüklenemedi",
    byPhoto: "Fotoğrafla ara",
    takePhoto: "Fotoğraf çek",
    pickPhoto: "Galeriden seç",
    photoQuery: "senin fotoğrafın",
    dropHere: "Fotoğrafı bırak, benzerlerini bulalım",
    docs: "Belgeler",
    withPhoto: "fotoğrafa kelime ekle (isteğe bağlı) · kule, tatlı, gece",
    removePhoto: "Fotoğrafı kaldır",
    footer1: "GDG DevFest İstanbul 2026 atölye önerisi için EmbeddingGemma 2 ile yapıldı.",
    footer2:
      'Sunucu modu: FastAPI + LiteRT-LM. Tarayıcı modu: transformers.js, sorgun cihazından çıkmaz. Fotoğraflar: <a href="images/ATTRIBUTION.md">Wikimedia Commons</a>.',
    examples: {
      all: ["balık ekmek nerede yenir", "DevFest ne zaman", "model kaç dil biliyor", "gün batımı izlemek"],
      places: [
        "Bizans mozaikleri",
        "ucuz Boğaz turu",
        "çocuklarla müze",
        "yağmurlu günde ne yapılır",
        "eski kitaplar",
        "gece sokak lezzeti",
      ],
      photos: ["kubbeli cami ve minareler", "deniz kenarında kule", "köprü ve Boğaz", "saray ve bahçe"],
      devfest: ["konferans ne zaman", "metroyla nasıl gidilir", "bilet fiyatları", "konuşmacı başvurusu"],
      talks: ["ajanlar hakkında konuşmalar", "Flutter ile ses", "RAG nasıl kurulur", "TPU ile fine-tuning"],
      devfest2025: ["2025'te kaç kişi geldi", "salonların adları", "geçen yılın sponsorları", "2025 oturumları"],
      gemma: ["model kaç parametreli", "tarayıcıda çalışır mı", "vektörü küçültürsem ne olur", "arama için hangi önek"],
    },
  },
  en: {
    subtitle:
      "Search Istanbul, DevFest and EmbeddingGemma 2 by meaning. Ask in English, find Turkish answers, or the other way round.",
    event: "DevFest Istanbul 2026 · 19 December · Wyndham Grand Istanbul Levent",
    placeholder: "where to eat a fish sandwich? · DevFest ne zaman?",
    go: "Search",
    server: "Server",
    browser: "Browser",
    dims: "dims",
    where: "Where the model runs",
    tabs: {
      all: "All",
      places: "Istanbul",
      photos: "Photos",
      devfest: "DevFest 2026",
      talks: "Talks",
      devfest2025: "DevFest 2025",
      gemma: "EmbeddingGemma",
    },
    filters: "What to search",
    took: (r) => `<b>${r.ms} ms</b> · ${r.backend} · ${r.dim}d`,
    intent: "intent",
    intents: {
      food: "food",
      history: "history",
      museum: "museum",
      view: "view",
      nature: "nature",
      transport: "transport",
      shopping: "shopping",
      neighborhood: "neighborhood",
      nightlife: "nightlife",
      experience: "experience",
      devfest: "DevFest",
      ai: "AI",
      talk: "talk",
    },
    checking: "Looking for the server…",
    connServer: (b) => `Server connected · ${b}`,
    connWarming: "Server is warming up…",
    connError: "Server model failed to load",
    connNoServer: "No server, model in your browser",
    connBrowserIdle: "Model not downloaded yet",
    connBrowserReady: (d) => `Model on this device · ${d}`,
    connDownloading: (p) => `Downloading model · ${p}%`,
    connPreparing: "Setting up the model…",
    connOffline: "Offline",
    connOfflineLocal: "Offline · model on this device",
    serverReady: "The server is ready. Ask something, or tap one of the examples below.",
    warming:
      "The server is warming up the model, this takes a few seconds. This line changes as soon as it can answer.",
    serverModelError: (m) => `The server could not load the model (${m}). You can try Browser mode.`,
    staticMode: "No server found, everything runs in your browser.",
    unreachable: "Could not reach the server, so we switched to Browser mode. The model will run on this device.",
    askText: (mb) =>
      `Browser mode downloads the model to this device: <b>${mb} MB</b>. It downloads once, then opens from the cache. Your query never leaves your device.`,
    askWasm: "This browser has no WebGPU, so it needs the larger model. On mobile data, Server mode is a better fit.",
    askInsecure:
      "The page is not on https, so the browser cannot use the GPU or keep the model. It downloads again on every visit.",
    askVision: (mb) => `Search by photo also downloads the vision encoder: <b>${mb} MB</b>. It downloads once.`,
    download: (mb) => `Download (${mb} MB)`,
    downloadVision: (mb) => `Download and search (${mb} MB)`,
    stayServer: "Stay on the server",
    cancel: "Cancel",
    downloading: (a, tot, p) => `Downloading the model: <b>${a} / ${tot} MB</b> · ${p}%`,
    downloadingVision: (a, tot, p) => `Downloading the vision encoder: <b>${a} / ${tot} MB</b> · ${p}%`,
    opening: "Opening the model from the cache…",
    preparing: "Setting up the model, this can take a few seconds…",
    ready: (d, n, p) => `Model ready, running on this device (<b>${d}</b>). ${n} docs, ${p} photos.`,
    cachedNote: "Next time it opens without a download.",
    loadFailed: (m) => `Could not load the model: ${m}`,
    tryWasm: (mb) => `Try without the GPU (${mb} MB)`,
    searching: "Searching…",
    slow: "Still searching, this one takes a moment…",
    visionServer: "The server is loading the photo model, the first photo can take a while…",
    none: "No results. Try other words or turn on more filters.",
    network: "The connection dropped, the server did not answer.",
    offline: "You are offline. If the model is on this device, Browser mode keeps working.",
    online: "You are back online.",
    retrying: (s) => `The server is still loading the model. We will try again in ${s} seconds.`,
    tooBig: "That photo is too large (10 MB at most). Try a smaller one.",
    notImage: "That does not look like a photo. Try a JPEG, PNG or WebP.",
    noPhotoHere: "This server has no search by photo, only text. You can try it in Browser mode.",
    retry: "Try again",
    useBrowser: "Switch to Browser mode",
    error: "Something went wrong",
    findNearby: "Find on Google Maps",
    source: "Source",
    photoBy: "Photo",
    noPhoto: "Photo not available",
    byPhoto: "Search by photo",
    takePhoto: "Take a photo",
    pickPhoto: "Choose from gallery",
    photoQuery: "your photo",
    dropHere: "Drop a photo to find similar places",
    docs: "Docs",
    withPhoto: "add words to the photo (optional) · tower, dessert, at night",
    removePhoto: "Remove the photo",
    footer1: "Built with EmbeddingGemma 2 for a GDG DevFest Istanbul 2026 workshop proposal.",
    footer2:
      'Server mode: FastAPI + LiteRT-LM. Browser mode: transformers.js, your query never leaves your device. Photos: <a href="images/ATTRIBUTION.md">Wikimedia Commons</a>.',
    examples: {
      all: [
        "where to eat a fish sandwich",
        "when is DevFest",
        "how many languages does the model know",
        "watch the sunset",
      ],
      places: [
        "Byzantine mosaics",
        "train under the sea",
        "museum for kids",
        "what to do when it rains",
        "old books",
        "late night street food",
      ],
      photos: ["domes and minarets", "a tower by the sea", "bridge over the Bosphorus", "palace with a garden"],
      devfest: ["when is the conference", "how do I get to the venue", "Gold Pass perks", "company invoice"],
      talks: ["talks about AI agents", "Flutter and audio", "how to build RAG", "TPU fine-tuning"],
      devfest2025: ["how many people came in 2025", "room names last year", "who sponsored", "2025 sessions"],
      gemma: ["how big is the model", "does it run in the browser", "Matryoshka dimensions", "which prefix for search"],
    },
  },
};

const $ = (id) => document.getElementById(id);
const store = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* private mode */
    }
  },
};
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const params = new URLSearchParams(location.search);
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  lang: store.get("lang") || ((navigator.language || "tr").toLowerCase().startsWith("tr") ? "tr" : "en"),
  on: new Set(FILTERS), // which filters are included
  mode: "server",
  server: null, // /api/health payload, or false when there is no server
  browser: null, // lazy {model, tokenizer, index, device}
  plan: null, // what Browser mode will download: {device, dtype, mb, visionMb, cached, visionCached}
  consent: { text: false, vision: false }, // the user said yes to a download in this visit
  last: null,
  ticket: 0, // only the newest search may render
  running: false,
  abort: null, // AbortController of the server request in flight
  photo: null, // {file, url, vector} while a photo is in the search bar
};
const t = () => T[state.lang];
window.nerede = state; // poke around in DevTools: nerede.last, nerede.browser.index

// ---------- feedback: the status line and the connection pill ------------------------------------
// Messages are functions of t(), so a language switch can redraw the one on screen.
const L = (x) => (typeof x === "function" ? x() : x);

// kind: info, ok, busy, ask, warn, error, meta. progress: a number (0-100), "spin" for an indeterminate bar.
function say(kind, html = "", { actions = [], progress = null } = {}) {
  state.said = [kind, html, { actions, progress }];
  const el = $("status");
  el.dataset.kind = html ? kind : "";
  const bar =
    progress === null
      ? ""
      : progress === "spin"
        ? '<div class="progress spin" role="progressbar"><i></i></div>'
        : `<div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><i style="--p:${progress}%"></i></div>`;
  el.innerHTML = (html ? `<span class="msg">${L(html)}</span>` : "") + bar;
  actions = actions.filter(Boolean);
  if (actions.length) {
    const row = document.createElement("div");
    row.className = "actions";
    for (const a of actions) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = L(a.label);
      if (a.primary) b.className = "primary";
      b.onclick = a.run;
      row.append(b);
    }
    el.append(row);
  }
}
const resay = () => state.said && say(...state.said);

function conn(kind, text) {
  state.conn = [kind, text];
  $("conn").dataset.kind = kind;
  $("conn").querySelector("span").textContent = L(text);
}

// The pill from what we know right now (used on mode switches and when the network comes and goes).
function connNow() {
  if (!navigator.onLine)
    return conn("err", () => (state.mode === "browser" && state.browser ? t().connOfflineLocal : t().connOffline));
  if (state.mode === "server") {
    const text = state.server?.models?.text;
    if (text === "error") return conn("err", () => t().connError);
    if (text && text !== "ready") return conn("wait", () => t().connWarming);
    return conn("ok", () => t().connServer(state.server.backend));
  }
  if (state.browser) return conn("ok", () => t().connBrowserReady(state.browser.device));
  if (!state.loading) conn("idle", () => (state.server === false ? t().connNoServer : t().connBrowserIdle));
}

// Why we are in Browser mode without asking (no server, or it did not answer), said before the next message.
const note = () => (state.note ? `<small class="note">${L(state.note)}</small>` : "");

// ---------- chrome: language, theme, tabs, chips --------------------------------------------------
function applyLang() {
  document.documentElement.lang = state.lang;
  document.body.dataset.drop = t().dropHere;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t()[el.dataset.i18n];
  });
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t()[el.dataset.i18nHtml];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t()[el.dataset.i18nPlaceholder];
  });
  if (state.photo) $("q").placeholder = t().withPhoto;
  docsLink();
  document
    .querySelectorAll("[data-i18n-aria]")
    .forEach((el) => el.setAttribute("aria-label", t()[el.dataset.i18nAria]));
  document.querySelectorAll("[data-i18n-title]").forEach((el) => el.setAttribute("title", t()[el.dataset.i18nTitle]));
  document
    .querySelectorAll("[data-lang]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === state.lang));
  renderTabs();
  renderChips();
  if (state.last) renderOut(state.last);
  resay();
  if (state.conn) conn(...state.conn);
}

// The static demo sits next to the docs (site/demo, site/en, site/tr), so a relative link also works for forks.
// With a server there are no docs next to the app, so it points at the published site.
function docsLink() {
  $("docs").href = state.server === false ? `../${state.lang}/` : `https://onuralpszr.github.io/nerede/${state.lang}/`;
}

function applyTheme(theme) {
  if (theme) document.documentElement.dataset.theme = theme;
  const current =
    document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  document
    .querySelectorAll("[data-theme]")
    .forEach((b) => b.tagName === "BUTTON" && b.setAttribute("aria-pressed", b.dataset.theme === current));
}

function counts() {
  const s = state.server || {};
  const b = state.browser?.index;
  const c =
    s.collections || (b && b.docs.reduce((m, d) => ((m[d.collection] = (m[d.collection] || 0) + 1), m), {})) || {};
  const photos = s.photos ?? b?.images.length;
  return { all: Object.values(c).reduce((a, x) => a + x, 0) || undefined, ...c, photos };
}

const allOn = () => FILTERS.every((f) => state.on.has(f));
const docCollections = () => FILTERS.filter((f) => f !== "photos" && state.on.has(f));

function toggle(key) {
  if (key === "all") state.on = new Set(FILTERS);
  else if (state.on.has(key)) state.on.delete(key);
  else state.on.add(key);
  if (!state.on.size) state.on = new Set(FILTERS); // nothing left to search: back to all
}

function renderTabs() {
  const n = counts();
  const button = (k, on) => `<button type="button" data-tab="${k}" aria-pressed="${on}">
    ${esc(t().tabs[k])}${n[k] ? `<span class="n">${n[k]}</span>` : ""}</button>`;
  $("tabs").setAttribute("aria-label", t().filters);
  $("tabs").innerHTML = button("all", allOn()) + FILTERS.map((k) => button(k, state.on.has(k))).join("");
  $("tabs")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          toggle(b.dataset.tab);
          renderTabs();
          renderChips();
          if ($("q").value.trim() || state.photo) run();
        }),
    );
}

function renderChips() {
  $("chips").innerHTML = "";
  const only = state.on.size === 1 ? [...state.on][0] : "all"; // one filter: its own examples
  for (const text of t().examples[only]) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.onclick = () => {
      $("q").value = text;
      run({ user: true });
    };
    $("chips").append(b);
  }
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode));
  cancel();
  if (mode === "browser") prepareBrowser();
  else serverStatus(true);
}

// ---------- browser mode ----------------------------------------------------------------------
// What this device will download. With WebGPU that is the 4-bit model (175 MB + 32 MB tokenizer). Without it the
// WASM backend has to use fp16 (543 MB): the 4-bit and 8-bit files use a GatherBlockQuantized kernel that the WASM
// build of onnxruntime does not have. WebGPU (and the Cache API) also need a secure context: https or localhost.
// ?device=wasm and ?dtype=fp16 override the choice for testing.
async function plan() {
  if (state.plan) return state.plan;
  const forced = state.forceWasm ? "wasm" : params.get("device");
  const gpu = !forced && navigator.gpu && (await navigator.gpu.requestAdapter().catch(() => null));
  const device = forced || (gpu ? "webgpu" : "wasm");
  const dtype = params.get("dtype") || (device === "webgpu" ? "q4" : "fp16");
  const files = (name) => [`onnx/${name}${SUFFIX[dtype] ?? ""}.onnx`, `onnx/${name}${SUFFIX[dtype] ?? ""}.onnx_data`];
  state.plan = {
    device,
    dtype,
    mb: (MB.text[dtype] ?? 0) + MB.tokenizer,
    visionMb: MB.vision[dtype] ?? 0,
    cached: await cached([...files("model"), "tokenizer.json"]),
    visionCached: await cached(files("vision_encoder")),
  };
  return state.plan;
}

// transformers.js keeps every file it downloads in the Cache API under its URL, so we can ask before loading.
async function cached(files) {
  try {
    const cache = await caches.open("transformers-cache");
    const hits = await Promise.all(files.map((f) => cache.match(`https://huggingface.co/${MODEL}/resolve/main/${f}`)));
    return hits.every(Boolean);
  } catch {
    return false; // no Cache API (plain http): nothing is kept
  }
}

// Phones, tablets, metered connections and the big WASM model ask first. Desktops with WebGPU just start.
function askFirst(p) {
  const c = navigator.connection || {};
  return (
    p.device !== "webgpu" ||
    c.saveData ||
    /cellular|2g|3g/.test(`${c.type} ${c.effectiveType}`) ||
    matchMedia("(max-width: 820px), (pointer: coarse)").matches
  );
}

const needConsent = (what) => Object.assign(new Error(what), { kind: "consent", what });

function showConsent(what) {
  const p = state.plan;
  const mb = what === "text" ? p.mb : p.visionMb;
  const wasmNote = () =>
    what === "text" && p.device !== "webgpu"
      ? `<small class="note">${isSecureContext ? t().askWasm : t().askInsecure}</small>`
      : "";
  const yes = () => {
    state.consent[what] = true;
    if (what === "vision" || $("q").value.trim()) run({ user: true });
    else loadBrowser().catch(fail);
  };
  say("ask", () => (what === "text" ? note() + t().askText(mb) : t().askVision(mb)) + wasmNote(), {
    actions: [
      { label: () => (what === "text" ? t().download(mb) : t().downloadVision(mb)), primary: true, run: yes },
      what === "text" && state.server && { label: () => t().stayServer, run: () => setMode("server") },
      what === "vision" && { label: () => t().cancel, run: () => removePhoto() },
    ],
  });
  connNow();
}

async function prepareBrowser() {
  const p = await plan();
  if (state.mode !== "browser") return;
  if (state.browser) {
    connNow();
    return say("ok", () =>
      t().ready(state.browser.device, state.browser.index.docs.length, state.browser.index.images.length),
    );
  }
  if (state.loading || p.cached || state.consent.text || !askFirst(p)) loadBrowser().catch(fail);
  else showConsent("text");
}

// Download progress across all files of one load. The bar uses the larger of the bytes announced so far and the
// size we expect, so it does not jump back when the next file starts.
// `only` keeps the count to some files (the vision load also re-opens the text model from the cache).
function tracker(expectMb, line, fromCache, only = /./) {
  const files = {};
  let last = "";
  return (p) => {
    if (p.file && !only.test(p.file)) return;
    if (p.status === "progress" && p.total) files[p.file] = [p.loaded, p.total];
    else if (p.status !== "done") return;
    if (state.mode !== "browser") return;
    const [a, tot] = Object.values(files).reduce(([a, b], [x, y]) => [a + x, b + y], [0, 0]);
    const total = Math.max(tot, expectMb * 1e6);
    const pct = Math.min(100, Math.floor((100 * a) / total));
    const key = `${pct}:${Math.round(a / 1e6)}`;
    if (key === last) return;
    last = key;
    if (fromCache) {
      say("busy", () => t().opening, { progress: pct });
      conn("wait", () => t().connPreparing);
    } else if (a >= tot && tot >= expectMb * 0.9e6) {
      say("busy", () => t().preparing, { progress: "spin" });
      conn("wait", () => t().connPreparing);
    } else {
      say("busy", () => line((a / 1e6).toFixed(0), (total / 1e6).toFixed(0), pct), { progress: pct });
      conn("wait", () => t().connDownloading(pct));
    }
  };
}

async function loadBrowser() {
  if (state.browser) return state.browser;
  const p = await plan();
  if (!state.loading && !p.cached && !state.consent.text && askFirst(p)) throw needConsent("text");
  state.loading ??= (async () => {
    const progress = tracker(p.mb, (...a) => t().downloading(...a), p.cached);
    progress({ status: "done" }); // show 0% right away, the library import takes a moment
    const { AutoConfig, AutoModel, AutoTokenizer } = await import(TRANSFORMERS);
    const config = await AutoConfig.from_pretrained(MODEL);
    config.vision_config = config.audio_config = null; // text only: 270M params
    const [model, tokenizer, index] = await Promise.all([
      AutoModel.from_pretrained(MODEL, { config, device: p.device, dtype: p.dtype, progress_callback: progress }),
      AutoTokenizer.from_pretrained(MODEL, { progress_callback: progress }),
      fetch("index.json").then((r) => r.json()),
    ]);
    const wasCached = p.cached;
    p.cached = true;
    state.browser = { model, tokenizer, index, device: p.device, dtype: p.dtype, cache: {} };
    renderTabs();
    connNow();
    if (state.mode === "browser" && !state.running) {
      say("ok", () => {
        const r = t().ready(p.device, index.docs.length, index.images.length);
        return note() + (wasCached || !isSecureContext ? r : `${r} ${t().cachedNote}`);
      });
    }
    return state.browser;
  })().finally(() => (state.loading = null));
  return state.loading;
}

const normalize = (v) => {
  const n = Math.hypot(...v) || 1;
  return v.map((x) => x / n);
};

function matrix(b, key, dim) {
  const id = `${key}:${dim}`;
  b.cache[id] ??= b.index[key].map((v) => normalize(v.slice(0, dim)));
  return b.cache[id];
}

async function searchBrowser(q, k) {
  const b = await loadBrowser();
  const start = performance.now();
  const { sentence_embedding } = await b.model(await b.tokenizer([`task: search result | query: ${q}`]));
  const dim = Math.min(b.index.dim, Number($("dim").value));
  const qv = normalize(Array.from(sentence_embedding.data).slice(0, dim));
  const dot = (v) => v.reduce((s, x, j) => s + x * qv[j], 0);
  const cols = docCollections();
  const hybrid = !cols.length || VECTOR_ONLY ? { boost: null, intent: null } : await hybridBoosts(b, q);
  const byId = Object.fromEntries(b.index.images.map((i) => [i.id, i]));
  const top = (rows, n) => rows.sort((a, c) => c.score - a.score).slice(0, n);
  const results = cols.length
    ? top(
        matrix(b, "vectors", dim)
          .map((v, i) => ({ score: dot(v) + (hybrid.boost ? hybrid.boost[i] : 0), ...b.index.docs[i] }))
          .filter((r) => cols.includes(r.collection)),
        k,
      ).map((r) => ({ ...r, photo: byId[r.id] }))
    : [];
  const photos = state.on.has("photos")
    ? top(
        matrix(b, "image_vectors", dim).map((v, i) => ({ score: dot(v), ...b.index.images[i] })),
        cols.length ? 6 : 12,
      )
    : null;
  return {
    query: q,
    mode: VECTOR_ONLY ? "vector" : "hybrid",
    backend: `browser:${b.device}/${b.dtype}`,
    dim,
    intent: hybrid.intent,
    ms: (performance.now() - start).toFixed(1),
    results,
    photos,
  };
}

// The text-only model is swapped for one with the vision encoder on the first photo (about 109 MB more with q4).
// The text half comes from the browser cache, and text queries keep working with the new model.
async function loadVision() {
  const b = await loadBrowser();
  if (b.processor) return b;
  const p = state.plan;
  if (!state.visionLoading && !p.visionCached && !state.consent.vision) throw needConsent("vision");
  state.visionLoading ??= (async () => {
    const { AutoConfig, AutoModel, AutoProcessor, RawImage } = await import(TRANSFORMERS);
    const config = await AutoConfig.from_pretrained(MODEL);
    config.audio_config = null; // text + vision
    const progress = tracker(p.visionMb, (...a) => t().downloadingVision(...a), p.visionCached, /vision/);
    const [model, processor] = await Promise.all([
      AutoModel.from_pretrained(MODEL, { config, device: b.device, dtype: b.dtype, progress_callback: progress }),
      AutoProcessor.from_pretrained(MODEL),
    ]);
    const old = b.model;
    Object.assign(b, { model, processor, RawImage });
    p.visionCached = true;
    await old.dispose?.();
    return b;
  })().finally(() => (state.visionLoading = null));
  return state.visionLoading;
}

const add = (a, c) => a.map((x, j) => x + c[j]);
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;

// Same as Index.search_by_photo in Python: each place gets two votes, its photo (image to image) and its text
// (image to text). Text scores run lower, so they are shifted onto the photo scale, then the two are averaged.
function placesByPhoto(b, qv, dim, k) {
  const dot = (v) => v.reduce((s, x, j) => s + x * qv[j], 0);
  const docs = matrix(b, "vectors", dim);
  const photoScore = new Map(matrix(b, "image_vectors", dim).map((v, i) => [b.index.images[i].id, dot(v)]));
  const rows = b.index.docs.map((d, i) => [d, i]).filter(([d]) => d.collection === "places");
  const text = rows.map(([, i]) => dot(docs[i]));
  const known = rows.map(([d]) => photoScore.get(d.id)).filter((x) => x !== undefined);
  const photo = known.length ? rows.map(([d]) => photoScore.get(d.id) ?? mean(known)) : text;
  const shift = mean(photo) - mean(text);
  const byId = Object.fromEntries(b.index.images.map((i) => [i.id, i]));
  return rows
    .map(([d], j) => ({ score: (photo[j] + text[j] + shift) / 2, ...d, photo: byId[d.id] }))
    .sort((a, c) => c.score - a.score)
    .slice(0, k);
}

async function searchPhotoBrowser(q, k) {
  const b = await loadVision();
  const start = performance.now();
  // the photo is embedded once; editing the words only re-embeds the text
  if (!state.photo.vector) {
    let image;
    try {
      image = await b.RawImage.fromBlob(state.photo.file);
    } catch {
      throw Object.assign(new Error("not an image"), { status: 400 });
    }
    state.photo.vector = Array.from((await b.model(await b.processor(null, image))).sentence_embedding.data);
  }
  let v = normalize(state.photo.vector);
  if (q) {
    const { sentence_embedding } = await b.model(await b.tokenizer([`task: search result | query: ${q}`]));
    v = normalize(add(v, normalize(Array.from(sentence_embedding.data))));
  }
  const dim = Math.min(b.index.dim, Number($("dim").value));
  const qv = normalize(v.slice(0, dim));
  const dot = (x) => x.reduce((s, y, j) => s + y * qv[j], 0);
  const photos = matrix(b, "image_vectors", dim)
    .map((x, i) => ({ score: dot(x), ...b.index.images[i] }))
    .sort((a, c) => c.score - a.score)
    .slice(0, 12);
  return {
    mode: "image",
    backend: `browser:${b.device}/${b.dtype}`,
    dim,
    ms: (performance.now() - start).toFixed(1),
    results: placesByPhoto(b, qv, dim, k),
    photos,
  };
}

// ---------- hybrid boosts for short queries ----------------------------------------------------
// Same as nerede/keywords.py and Index.boosts in Python, keep them in sync. A one- or two-word query gets a small
// boost for the Router's intent (when it is confident) and for keyword (BM25) matches; longer queries stay pure vector.
// ?search=vector turns it off, to compare.
const VECTOR_ONLY = params.get("search") === "vector";
const STOPWORDS = new Set(
  `a an and are at be by can do for from how i in is it me my of on or the to what when where which who
  with you your bir bu da de en gibi hangi icin ile mi mu ne nasil nerede neden olan siz sen ve veya ya`.split(/\s+/),
);
const fold = (s) =>
  s.replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase().replace(/ı/g, "i").normalize("NFKD").replace(/[̀-ͯ]/g, "");
const tokens = (s) => (fold(s).match(/[a-z0-9]+/g) || []).filter((w) => w.length > 1 && !STOPWORDS.has(w));
const wordMatch = (q, w) => w === q || (q.length >= 4 && w.startsWith(q));

function keywordScores(b, text) {
  b.kw ??= b.index.docs.map((d) =>
    tokens([d.title || "", d.district && d.district !== "Everywhere" ? d.district : "", d.text || ""].join(" ")),
  );
  const n = b.kw.length,
    avg = b.kw.reduce((s, d) => s + d.length, 0) / Math.max(1, n);
  const out = new Array(n).fill(0);
  for (const q of new Set(tokens(text))) {
    const tf = b.kw.map((doc) => doc.filter((w) => wordMatch(q, w)).length);
    const df = tf.filter((x) => x > 0).length;
    if (!df) continue;
    const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5)); // BM25, k1 = 1.2, b = 0.75
    tf.forEach((f, i) => {
      out[i] += (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * b.kw[i].length) / avg));
    });
  }
  return out;
}

async function hybridBoosts(b, q) {
  const h = b.index.hybrid;
  if (!h || tokens(q).length > h.short_query_words) return { boost: null, intent: null };
  const { sentence_embedding } = await b.model(await b.tokenizer([`task: classification | query: ${q.trim()}`]));
  const cv = normalize(Array.from(sentence_embedding.data));
  const sims = h.label_vectors.map((v) => v.reduce((s, x, j) => s + x * cv[j], 0));
  const best = sims.indexOf(Math.max(...sims)),
    label = h.labels[best];
  const inIntent = (d) =>
    label === "ai"
      ? d.collection === "gemma"
      : label === "devfest"
        ? d.collection.startsWith("devfest") || d.collection === "talks"
        : d.collection === "places" && d.category === label;
  const kw = keywordScores(b, q),
    top = Math.max(...kw);
  const boost = b.index.docs.map(
    (d, i) =>
      (sims[best] >= h.intent_min_confidence && inIntent(d) ? h.intent_boost : 0) +
      (top > 0 ? (h.keyword_boost * kw[i]) / top : 0),
  );
  return { boost, intent: label };
}

// ---------- server mode -----------------------------------------------------------------------
// Every API error becomes an Error with .status (and .retryAfter for 503), or .kind = "network" when no answer came.
async function api(path, init = {}) {
  let r;
  try {
    r = await fetch(`api/${path}`, { signal: state.abort?.signal, ...init });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    throw Object.assign(new Error(e.message), { kind: "network" });
  }
  if (!r.ok) {
    const detail = (await r.json().catch(() => null))?.detail;
    throw Object.assign(new Error(typeof detail === "string" ? detail : `HTTP ${r.status}`), {
      status: r.status,
      retryAfter: Number(r.headers.get("Retry-After")) || 5,
    });
  }
  return r.json();
}

async function searchServer(q, k) {
  const cols = docCollections();
  const docs = new URLSearchParams({ q, k, dim: $("dim").value });
  cols.forEach((c) => docs.append("collection", c));
  if (VECTOR_ONLY) docs.set("mode", "vector");
  const [d, p] = await Promise.all([
    cols.length ? api(`search?${docs}`) : null,
    state.on.has("photos")
      ? api(`photos?${new URLSearchParams({ q, k: cols.length ? 6 : 12, dim: $("dim").value })}`)
      : null,
  ]);
  return {
    ...(d || p),
    results: d ? d.results : [],
    photos: p ? p.results : null,
    ms: d && p ? Math.max(d.ms, p.ms) : (d || p).ms,
  };
}

// Looks for the server once at startup. 404 means a static host (no API at all); no answer means it is down.
async function checkServer() {
  conn("wait", () => t().checking);
  say("busy", () => t().checking);
  let r = null;
  try {
    r = await fetch("api/health", { cache: "no-store", signal: AbortSignal.timeout?.(8000) });
  } catch {
    /* no answer */
  }
  state.server = r?.ok ? await r.json().catch(() => false) : false;
  if (state.server) {
    $("modes").hidden = false;
    renderTabs();
    setMode(params.get("mode") === "browser" ? "browser" : "server");
    return;
  }
  $("modes").hidden = true;
  docsLink();
  state.mode = "browser";
  state.note = r?.status === 404 ? () => t().staticMode : () => t().unreachable;
  say("info", state.note);
  await prepareBrowser(); // asks before a download, or shows the download progress
}

// /api/health has a `models` object when the server warms models up: off, waiting, loading, ready or error.
// Older servers do not send it; then the text model is ready by the time the server answers.
// `fresh` (a mode switch, the first check) may replace any message; a poll only replaces the warm-up one.
const WARMING = () => t().warming;
function serverStatus(fresh = false) {
  connNow();
  const mine = fresh || !state.said?.[1] || state.said[1] === WARMING;
  const text = state.server?.models?.text;
  if (!mine) return text && text !== "ready" && (state.poll = setTimeout(pollHealth, 2000));
  if (text === "error") {
    const why = state.server.model_errors?.text || "?";
    say("error", () => t().serverModelError(esc(why)), {
      actions: [{ label: () => t().useBrowser, primary: true, run: () => setMode("browser") }],
    });
  } else if (text && text !== "ready") {
    say("busy", WARMING, { progress: "spin" });
    clearTimeout(state.poll);
    state.poll = setTimeout(pollHealth, 2000);
  } else if (!state.running && !state.last) say("ok", () => t().serverReady);
}

async function pollHealth() {
  const fresh = await fetch("api/health", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  if (fresh) state.server = fresh;
  const text = state.server?.models?.text;
  if (state.mode !== "server") return text !== "ready" && (state.poll = setTimeout(pollHealth, 2000));
  if (state.running) {
    connNow();
    if (text !== "ready") state.poll = setTimeout(pollHealth, 2000);
  } else serverStatus();
}

// ---------- rendering -------------------------------------------------------------------------
const intentShown = (res) => {
  // The intent only changes the ranking of short queries, so show it only then, the same in both modes.
  const n = tokens(res.query || "").length;
  const short = state.browser?.index.hybrid?.short_query_words ?? 2;
  return res.intent && res.mode !== "vector" && n > 0 && n <= short;
};

function credit(p) {
  if (!p.author && !p.license) return "";
  const name = p.author && !/^unknown$/i.test(p.author) ? p.author : "Wikimedia Commons";
  const who = p.source ? `<a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(name)}</a>` : esc(name);
  const lic = p.license_url
    ? `<a href="${esc(p.license_url)}" target="_blank" rel="noopener">${esc(p.license)}</a>`
    : esc(p.license);
  return `${t().photoBy}: ${who}${p.license ? ` · ${lic}` : ""}`;
}

function card(r, i = 0) {
  const img = r.photo
    ? `<figure class="shot" data-missing="${esc(t().noPhoto)}"><img src="images/${esc(r.photo.file)}" alt="${esc(r.title)}" loading="lazy">
      <figcaption class="credit">${credit(r.photo)}</figcaption></figure>`
    : "";
  // a talk shows who gives it and the track where a place shows its district
  const where = r.speaker
    ? `<span class="who">${esc([r.speaker, r.company].filter(Boolean).join(" · "))}</span>${r.track ? `<span>${esc(r.track)}</span>` : ""}`
    : r.district && r.district !== "Everywhere"
      ? `<span>${esc(r.district)}</span>`
      : "";
  const link = (href, label) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const gmaps = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  // places with coordinates get a pin on both maps; dishes and tips without one get a Google Maps search
  const map =
    r.lat != null
      ? link(`https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lon}#map=16/${r.lat}/${r.lon}`, "OpenStreetMap") +
        link(gmaps(`${r.lat},${r.lon}`), "Google Maps")
      : r.collection === "places"
        ? link(gmaps(`${r.title.replace(/\s*\(.*?\)/g, "")} İstanbul`), t().findNearby)
        : "";
  const src =
    r.source && /^https?:/.test(r.source)
      ? `<a href="${esc(r.source)}" target="_blank" rel="noopener">${t().source}</a>`
      : "";
  return `<li class="card" style="--i:${i}">${img}<div class="body">
    <h2>${esc(r.title)}</h2>
    <div class="meta"><span class="lang">${esc(r.lang).toUpperCase()}</span>${where}<span class="c-${esc(r.collection)}">${esc(t().intents[r.category] || r.category)}</span></div>
    <p>${esc(r.text)}</p>
    <div class="foot"><span class="score"><i style="--w:${Math.max(0, Math.min(100, r.score * 110)).toFixed(0)}%"></i>${r.score.toFixed(3)}</span>${map}${src}</div>
  </div></li>`;
}

function photo(r, i = 0) {
  return `<figure class="photo" style="--i:${i}" data-missing="${esc(t().noPhoto)}"><a href="${esc(r.source)}" target="_blank" rel="noopener">
    <img src="images/${esc(r.file)}" alt="${esc(r.title)}" loading="lazy"></a>
    <figcaption><b>${esc(r.title)}</b><span class="score">${r.score.toFixed(3)}</span></figcaption>
    <small>${credit(r)}</small></figure>`;
}

function renderOut(res) {
  $("out").classList.remove("stale");
  const docs = res.results.length ? `<ol class="results">${res.results.map(card).join("")}</ol>` : "";
  const pics = res.photos?.length
    ? `${docs ? `<h3 class="strip">${esc(t().tabs.photos)}</h3>` : ""}
    <div class="photos">${res.photos.map(photo).join("")}</div>`
    : "";
  $("out").innerHTML = docs + pics || `<p class="empty">${t().none}</p>`;
}

function render(res) {
  busy(false);
  const words = res.queryText ? `+ <b>${esc(res.queryText)}</b> · ` : "";
  const query = res.queryImage
    ? `<img class="qthumb" src="${res.queryImage}" alt="${esc(t().photoQuery)}"> ${words}`
    : "";
  say("meta", () => {
    const intent = intentShown(res)
      ? ` · ${t().intent} <span class="badge" title="${esc(res.intent)}">${esc(t().intents[res.intent] || res.intent)}</span>`
      : "";
    return query + t().took(res) + intent;
  });
  renderOut(res);
}

// ---------- loading state ---------------------------------------------------------------------
// While a search runs: the button is disabled, old results dim (or placeholder cards show) and the status dots
// pulse. A search that takes longer than a moment also says so.
const SEARCHING = () => t().searching;
const SKELETON = `<ol class="results skeleton" aria-hidden="true">${'<li class="card"><i></i><b></b><b></b><b></b></li>'.repeat(3)}</ol>`;

function busy(on) {
  const out = $("out");
  state.running = on;
  $("go").disabled = on;
  out.classList.toggle("busy", on);
  out.setAttribute("aria-busy", on);
  $("status").classList.toggle("busy", on);
  clearTimeout(state.slow);
  if (on && !out.querySelector(".card:not(.skeleton .card), .photo")) out.innerHTML = SKELETON;
  if (!on) out.querySelector(".skeleton")?.remove();
  if (on)
    state.slow = setTimeout(() => {
      if (state.running && state.said?.[1] === SEARCHING) say("busy", () => t().slow, { progress: "spin" });
    }, 1500);
}

// Stop the search in flight (typing again, a mode switch). A model download keeps going.
function cancel() {
  state.ticket++;
  state.abort?.abort();
  clearTimeout(state.retry);
  if (state.running) {
    busy(false);
    if (state.last) render(state.last);
    else if (!state.loading) say("", "");
  }
}

function fail(e, again) {
  if (e.name === "AbortError") return;
  busy(false);
  $("out").classList.add("stale"); // the results below are for an earlier search
  const retry = again && { label: () => t().retry, primary: true, run: again };
  const toBrowser = state.server &&
    state.mode === "server" && { label: () => t().useBrowser, run: () => setMode("browser") };
  if (e.kind === "consent") return showConsent(e.what);
  if (!navigator.onLine) return say("warn", () => t().offline, { actions: [retry, toBrowser] });
  if (e.kind === "network") return say("error", () => t().network, { actions: [retry, toBrowser] });
  if (e.status === 413) return say("warn", () => t().tooBig);
  if (e.status === 400 && state.photo) return say("warn", () => t().notImage);
  if (e.status === 501) return say("warn", () => t().noPhotoHere, { actions: [toBrowser] });
  if (!e.status && state.mode === "browser" && !state.browser) {
    // the model itself failed to load (out of memory, a WebGPU problem): offer the WASM build
    const wasm = state.plan?.device === "webgpu" && {
      label: () => t().tryWasm(MB.text.fp16 + MB.tokenizer),
      run: () => {
        state.forceWasm = true;
        state.plan = null;
        state.consent.text = false;
        prepareBrowser();
      },
    };
    return say("error", () => t().loadFailed(esc(e.message)), { actions: [retry, wasm] });
  }
  say("error", () => `${t().error}: ${esc(e.message)}`, { actions: [retry, toBrowser] });
}

$("form").addEventListener("submit", () => {
  if (matchMedia("(pointer: coarse)").matches) $("q").blur(); // drop the on-screen keyboard so results show
});
// a small ring on every letter: two identical animations take turns, so each key restarts it
$("q").addEventListener("input", () => {
  const bar = $("form");
  const next = bar.classList.contains("key-a") ? "key-b" : "key-a";
  bar.classList.remove("key-a", "key-b");
  bar.classList.add(next);
  if (state.running) cancel(); // the results on the way are for the old words
});

// On a phone the results start below the fold: bring the search bar to the top so they show up under it.
function scrollToResults() {
  if (!matchMedia("(max-width: 860px)").matches) return;
  const top = $("form").getBoundingClientRect().top;
  if (top > 80 || top < 0) $("form").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
}

async function run({ user = false, attempt = 0 } = {}) {
  const q = $("q").value.trim();
  if (!q && !state.photo) return;
  state.abort?.abort();
  state.abort = new AbortController();
  clearTimeout(state.retry);
  const ticket = ++state.ticket; // searches may overlap (tab clicks, typing); only the newest renders
  const k = 6;
  busy(true);
  if (user) scrollToResults();
  if (!state.loading && !attempt) say("busy", SEARCHING);
  try {
    const res = state.photo
      ? await searchPhoto(q, k)
      : state.mode === "server"
        ? await searchServer(q, k)
        : await searchBrowser(q, k);
    if (ticket !== state.ticket) return; // a newer search started while this one ran
    state.last = res;
    render(res);
    const url = new URL(location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    url.searchParams.delete("tab");
    if (allOn()) url.searchParams.delete("only");
    else url.searchParams.set("only", [...state.on].join(","));
    history.replaceState(null, "", url);
  } catch (e) {
    if (ticket !== state.ticket) return;
    if (e.status === 503 && attempt < 6) {
      // the server is still loading a model: say so and try again on our own
      busy(false);
      say("busy", () => t().retrying(e.retryAfter), {
        progress: "spin",
        actions: [{ label: () => t().retry, run: () => run({ user }) }],
      });
      state.retry = setTimeout(() => ticket === state.ticket && run({ attempt: attempt + 1 }), e.retryAfter * 1000);
      return;
    }
    fail(e, () => run({ user }));
  }
}

// ---------- search by photo, alone or with words --------------------------------------------------
// The photo sits as a chip in the search bar until removed. With words in the box, photo and text are added into
// one query vector (normalize(photo + text)): "kule" next to a Galata photo with a ferry in front finds the tower.
function setPhoto(file) {
  if (state.photo) URL.revokeObjectURL(state.photo.url);
  state.photo = file ? { file, url: URL.createObjectURL(file), vector: null } : null;
  $("chip").hidden = !state.photo;
  if (state.photo) $("chip").querySelector("img").src = state.photo.url;
  $("q").placeholder = state.photo ? t().withPhoto : t().placeholder;
}

function removePhoto() {
  cancel();
  setPhoto(null);
  if ($("q").value.trim()) run();
  else {
    state.last = null;
    $("out").innerHTML = "";
    say("", "");
    if (state.mode === "browser") prepareBrowser();
    else serverStatus(true);
  }
}

// A phone photo is often 4000 px and 5 MB. The model sees 1024 px at most (the server shrinks it too), so shrink it
// here first: a much faster upload on conference Wi-Fi. A file the browser cannot decode gives null: the model could
// not read it either.
async function shrink(file, max = 1024) {
  try {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (s === 1 && file.size < 1.5e6) {
      bmp.close();
      return file;
    }
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * s);
    c.height = Math.round(bmp.height * s);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return null;
  }
}

async function searchPhoto(q, k) {
  const shown = { queryImage: state.photo.url, queryText: q };
  if (state.mode === "browser") return { ...(await searchPhotoBrowser(q, k)), ...shown };
  if (state.photo.file.size > MAX_PHOTO) throw Object.assign(new Error("too large"), { status: 413 });
  if (state.server.models?.vision && state.server.models.vision !== "ready")
    say("busy", () => t().visionServer, { progress: "spin" });
  const params = new URLSearchParams({ k, dim: $("dim").value });
  if (q) params.set("q", q);
  const res = await api(`search/image?${params}`, {
    method: "POST",
    body: state.photo.file,
    headers: { "Content-Type": state.photo.file.type || "application/octet-stream" },
  });
  if (state.server.models?.vision) state.server.models.vision = "ready";
  return { ...res, ...shown };
}

const isImage = (f) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(f.name);

async function usePhoto(file) {
  if (!file) return;
  cancel();
  if (!isImage(file)) return say("warn", () => t().notImage);
  if (state.mode === "server" && !state.server?.vision)
    return say("warn", () => t().noPhotoHere, {
      actions: [{ label: () => t().useBrowser, primary: true, run: () => setMode("browser") }],
    });
  const small = await shrink(file);
  if (!small) return say("warn", () => t().notImage);
  setPhoto(small);
  run({ user: true });
}

$("chip").querySelector("button").onclick = () => {
  removePhoto();
  $("q").focus();
};
// On a phone the camera button asks: take a photo now, or pick one. On a computer it opens the file picker.
$("pic").onclick = () => {
  if (!matchMedia("(pointer: coarse)").matches) return $("file").click();
  const open = $("picmenu").hidden;
  $("picmenu").hidden = !open;
  $("pic").setAttribute("aria-expanded", open);
};
$("picmenu").onclick = (e) => {
  const b = e.target.closest("[data-pick]");
  if (!b) return;
  $("picmenu").hidden = true;
  $("pic").setAttribute("aria-expanded", false);
  $(b.dataset.pick).click();
};
addEventListener("click", (e) => {
  if (!$("picmenu").hidden && !e.target.closest("#picmenu, #pic")) $("picmenu").hidden = true;
});
addEventListener("keydown", (e) => e.key === "Escape" && ($("picmenu").hidden = true));
for (const id of ["file", "cam"])
  $(id).onchange = () => {
    usePhoto($(id).files[0]);
    $(id).value = "";
  };
// drop a photo anywhere on the page, or paste one (Ctrl+V)
addEventListener("dragover", (e) => {
  if (![...e.dataTransfer.items].some((i) => i.type.startsWith("image/"))) return;
  e.preventDefault();
  document.body.classList.add("dropping");
});
addEventListener("dragleave", (e) => {
  if (!e.relatedTarget) document.body.classList.remove("dropping");
});
addEventListener("drop", (e) => {
  document.body.classList.remove("dropping");
  const file = [...(e.dataTransfer?.files || [])].find((f) => f.type.startsWith("image/"));
  if (!file) return;
  e.preventDefault();
  usePhoto(file);
});
addEventListener("paste", (e) => {
  const file = [...(e.clipboardData?.files || [])].find((f) => f.type.startsWith("image/"));
  if (!file) return;
  e.preventDefault();
  usePhoto(file);
});

// A result photo that does not load leaves a calm placeholder instead of a broken image icon.
addEventListener(
  "error",
  (e) => e.target.tagName === "IMG" && e.target.closest(".shot, .photo")?.classList.add("broken"),
  true,
);

addEventListener("offline", () => {
  connNow();
  if (!state.running) say("warn", () => t().offline);
});
addEventListener("online", () => {
  connNow();
  if (!state.running) say("ok", () => t().online);
});

// ---------- boot ------------------------------------------------------------------------------
document.querySelectorAll("[data-lang]").forEach(
  (b) =>
    (b.onclick = () => {
      state.lang = b.dataset.lang;
      store.set("lang", state.lang);
      applyLang();
    }),
);
document.querySelectorAll("button[data-theme]").forEach(
  (b) =>
    (b.onclick = () => {
      store.set("theme", b.dataset.theme);
      applyTheme(b.dataset.theme);
    }),
);
document
  .querySelectorAll("[data-mode]")
  .forEach((b) => (b.onclick = () => b.dataset.mode !== state.mode && setMode(b.dataset.mode)));
$("form").onsubmit = (e) => {
  e.preventDefault();
  run({ user: true });
};

applyTheme(store.get("theme"));
// ?only=places,photos picks filters; the older ?tab=photos still works
const only = (params.get("only") || params.get("tab") || "").split(",").filter((f) => FILTERS.includes(f));
if (only.length) state.on = new Set(only);
if (T[params.get("lang")]) state.lang = params.get("lang"); // shareable: ?lang=tr
applyLang();
if (params.get("q")) $("q").value = params.get("q");

await checkServer();
if (params.get("q") && state.said?.[0] !== "ask") run();
