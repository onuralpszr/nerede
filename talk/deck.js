/* 12-stop EmbeddingGemma 2 + Nerede talk deck: cover, 12 stops, Ask DevFest, full code, closing. Numbers come from live.json or the live API. */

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
const ABOUT_PHOTOS = ["galata-kulesi", "bogaz-turu", "levent"];
const END_PHOTOS = ["bogaz-turu", "balat", "levent"];
const GDG_MARK_IMG = '<img class="gdg-mark lg" src="gdg-mark.svg" alt="" aria-hidden="true" />';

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

/* The whole talk in one runnable file: a copy of scripts/demo/nerede_in_one_file.py. The Python has no backticks
   and no dollar braces, so String.raw keeps it byte for byte. Each stop's Code tab shows one of its blocks. */
const ONE_FILE_PATH = "scripts/demo/nerede_in_one_file.py";
const ONE_FILE_RUN = "HF_HUB_OFFLINE=1 uv run --no-sync python scripts/demo/nerede_in_one_file.py";
// one-file:start
const ONE_FILE = String.raw`"""Nerede in one file: Turkish and English semantic search for Istanbul with EmbeddingGemma 2.

The talk builds this file one block at a time. Run it from the repository root:

    HF_HUB_OFFLINE=1 uv run --no-sync python scripts/demo/nerede_in_one_file.py
    HF_HUB_OFFLINE=1 uv run --no-sync python scripts/demo/nerede_in_one_file.py --photo --audio
"""

import argparse
import re

import numpy as np
from sentence_transformers import SentenceTransformer

from nerede.audio import AUDIO, RATE, decode, load_clips
from nerede.embedders import pick_torch_device
from nerede.index import DATA, INTENT_BOOST, INTENT_MIN_CONFIDENCE, KEYWORD_BOOST, in_intent, load_corpus, load_images
from nerede.keywords import Keywords, keyword_text, tokens
from nerede.router import CATEGORIES


# Block 1: load the model. Text only is 270M parameters.
# The vision and audio encoders load only when asked for.
def load_model(photo=False, audio=False) -> SentenceTransformer:
    config_kwargs = {}
    if not photo:
        config_kwargs["vision_config"] = None
    if not audio:
        config_kwargs["audio_config"] = None
    return SentenceTransformer(
        "google/embeddinggemma-2",
        device=pick_torch_device(),
        config_kwargs=config_kwargs,
    )


# Block 2: task prompts. Queries and documents get different
# prefixes. Photos and sounds get no prompt at all.
MEDIA = re.compile(r"<\|(image|video|audio)\|>")  # defuse in text


def plain(text: str) -> str:
    return MEDIA.sub(r"<\1>", text.strip())


def query(text: str, task: str = "search result") -> str:
    return f"task: {task} | query: {plain(text)}"


def document(text: str, title: str = "none") -> str:
    return f"title: {plain(title)} | text: {plain(text)}"


# Block 3: embed and L2 normalize. For unit vectors,
# cosine similarity is a plain dot product: a @ b.
def normalize(v: np.ndarray) -> np.ndarray:
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def embed(model: SentenceTransformer, items: list) -> np.ndarray:
    return normalize(model.encode(items, convert_to_numpy=True))


# Block 4: build the index. One row per document in a NumPy matrix.
def build_index(model: SentenceTransformer):
    # data/istanbul.jsonl, devfest.jsonl and embeddinggemma.jsonl
    docs = load_corpus()
    texts = [document(d["text"], title=d["title"]) for d in docs]
    return docs, embed(model, texts)


# Block 5: search. Matryoshka: keep the first dim values,
# then normalize again, or the ranking gets worse.
def truncate(v: np.ndarray, dim: int) -> np.ndarray:
    return normalize(v[..., :dim])


def search(q, docs, vectors, k=3, dim=256, boost=0.0, places=False):
    scores = truncate(vectors, dim) @ truncate(q, dim) + boost
    if places:  # only the Istanbul guide, no DevFest or model facts
        other = [d.get("collection") != "places" for d in docs]
        scores[other] = -np.inf
    top = np.argsort(-scores)[:k]
    return [(float(scores[i]), docs[i]) for i in top]


# Block 6: search with a photo, then a photo plus a word.
def photo_demo(model, docs, vectors):
    images = load_images()  # one photo per place, in data/images
    paths = [str(DATA / "images" / i["file"]) for i in images]
    photos = embed(model, [{"image": p} for p in paths])
    kunefe = DATA / "query_images" / "kunefe.jpg"  # not in the index
    q = embed(model, [{"image": str(kunefe)}])[0]
    show("photo: query_images/kunefe.jpg", search(q, images, photos))
    galata = photos[[i["id"] for i in images].index("galata-kulesi")]
    mix = normalize(galata + embed(model, [query("cami")])[0])
    hits = search(mix, docs, vectors, k=4, places=True)
    hits = [h for h in hits if h[1]["id"] != "galata-kulesi"]
    show('photo of Galata Kulesi + "cami"', hits[:3])


# Block 7: search with a sound. All clips share one "this is
# audio" direction, so subtract the mean clip vector first.
def audio_demo(model, docs, vectors):
    clips = load_clips()  # data/audio/*.wav, read at 16 kHz mono
    waves = [decode((AUDIO / c["file"]).read_bytes()) for c in clips]
    items = [{"array": w, "sampling_rate": RATE} for w in waves]
    sounds = embed(model, items)
    centered = normalize(sounds - sounds.mean(axis=0))
    for clip, v in zip(clips, centered, strict=True):
        hits = search(v, docs, vectors, k=2, places=True)
        show(f"sound: {clip['label']}", hits)


# Block 8: short queries. For one or two words, a zero-shot
# router adds an intent boost and BM25 adds a keyword boost.
def short_boost(model, text, docs, labels, keywords):
    boost = np.zeros(len(docs), np.float32)
    if len(tokens(text)) > 2:  # longer queries keep plain vectors
        return boost
    scores = labels @ embed(model, [query(text, "classification")])[0]
    best = int(np.argmax(scores))
    if scores[best] >= INTENT_MIN_CONFIDENCE:
        hit = [in_intent(d, list(CATEGORIES)[best]) for d in docs]
        boost += INTENT_BOOST * np.array(hit, np.float32)
    bm25 = keywords.scores(text)
    if bm25.max() > 0:
        boost += KEYWORD_BOOST * bm25 / bm25.max()
    return boost


# Block 9: run it. The first two questions share no words.
QUESTIONS = [
    "nerede balık ekmek yenir?",
    "best fish sandwich near the bridge",
    "nerede devfest?",
    "tatlı",
]


def main(photo: bool, audio: bool) -> None:
    model = load_model(photo=photo, audio=audio)
    docs, vectors = build_index(model)
    topics = [query(c, "classification") for c in CATEGORIES.values()]
    labels = embed(model, topics)
    keywords = Keywords([keyword_text(d) for d in docs])
    for text in QUESTIONS:
        q = embed(model, [query(text)])[0]
        boost = short_boost(model, text, docs, labels, keywords)
        show(text, search(q, docs, vectors, boost=boost))
    if photo:
        photo_demo(model, docs, vectors)
    if audio:
        audio_demo(model, docs, vectors)


def show(title: str, hits: list) -> None:
    print(title)
    for score, d in hits:
        print(f"  {score:.3f}  {d['title']}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Nerede in one file")
    parser.add_argument("--photo", action="store_true", help="also search with a photo")
    parser.add_argument("--audio", action="store_true", help="also search with sounds")
    args = parser.parse_args()
    main(args.photo, args.audio)
`;
// one-file:end

const ONE_LINES = ONE_FILE.replace(/\n+$/, "").split("\n");
const BLOCK_COLORS = ["#4285f4", "#ea4335", "#fbbc04", "#34a853"];

/* "# Block 3: embed and L2 normalize. ..." starts block 3. A block's lines are [start, end), trailing blanks cut. */
const BLOCKS = (() => {
  const heads = [];
  ONE_LINES.forEach((line, i) => {
    const m = line.match(/^# Block (\d+): ([^.]+)/);
    if (m) heads.push({ n: Number(m[1]), title: m[2], start: i });
  });
  return heads.map((b, k) => {
    const next = k + 1 < heads.length ? heads[k + 1].start : ONE_LINES.length;
    let end = next;
    while (end > b.start && !ONE_LINES[end - 1].trim()) end -= 1;
    return { ...b, end, next, color: BLOCK_COLORS[(b.n - 1) % BLOCK_COLORS.length] };
  });
})();

function blockSource(n, count = Infinity) {
  const b = BLOCKS[n - 1];
  return ONE_LINES.slice(b.start, Math.min(b.end, b.start + count)).join("\n");
}

const STOPS = [
  {
    time: "00:00",
    place: "Eminönü Waterfront",
    photo: "yeni-cami",
    title: "Nerede? Semantic search for Istanbul",
    points: [
      "Turkish and English search over <strong>169 docs and 107 photos</strong> with EmbeddingGemma 2.",
      "The two questions below share <strong>0 words</strong>, yet both find the same place first.",
    ],
    code: { block: 9, lines: 19 },
    notes:
      "Welcome to DevFest Istanbul 2026! Press M (or click Sound) for short effects and soft Bosphorus chords. Start with our real recorded hook from live.json: 'nerede balik ekmek yenir?' and 'best fish sandwich near the bridge' share zero words, yet cosine similarity is 0.745 and both find Balik ekmek first (0.827 and 0.760)!",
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
    code: { block: 3 },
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
    code: { block: 2 },
    notes:
      "Two practical rules from nerede/prompts.py: retrieval is asymmetric (query prefix vs document prefix), and L2-normalization turns cosine similarity into one dot product (a @ b). Real 768d pairs: Galata Kulesi + Kiz Kulesi 0.847, Ayasofya + Blue Mosque 0.751, Balik ekmek + Simit 0.717, Balik ekmek + Topkapi Palace 0.611.",
  },
  {
    time: "08:30",
    place: "Bosphorus Overview",
    photo: "camlica",
    title: "Building and searching a tiny vector index",
    points: [
      "All <strong>169 docs and 107 photos</strong> live in one NumPy matrix.",
      "Morph the 147 guide docs and their photos from map coordinates into 256d PCA neighborhoods.",
    ],
    code: { block: 4 },
    notes:
      "All 169 docs (the 147-doc guide plus today's 22 talks) and 107 photos sit in one NumPy matrix in nerede/index.py. Click 'Morph to Meaning' to watch the guide's 253 real EmbeddingGemma 2 vectors fly from Bosphorus geography into semantic neighborhoods!",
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
    code: { block: 1 },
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
    code: { block: 7 },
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
    code: { block: 6 },
    notes:
      "Unseen photos from data/query_images/ (not in the index, so not circular!): on kediler.jpg the COCO detector finds cat (0.999) and EmbeddingGemma 2 finds Istanbul'un kedileri. On simit.jpg, COCO calls it a 'donut', yet EmbeddingGemma 2 still matches Simit first! Connect region cropping naturally to tiled small-object detection work in obss/sahi.",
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
    code: { block: 6 },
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
    code: { block: 5 },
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
    code: { block: 8 },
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
      block: 3,
      extra: {
        file: "Start the warmed up talk server",
        src: `scripts/demo/run.sh warm          # sets NEREDE_WARMUP=1
NEREDE_BACKEND=litert uv run uvicorn app.main:app`,
      },
    },
    notes:
      "Build once with PyTorch; query via OpenVINO GPU (6.6 ms), LiteRT GPU (17 ms), PyTorch CPU (23 ms), Browser WebGPU fp16 (31 ms) or q4 (160 ms, $0 server), or LiteRT CPU container (40 ms, 165 MB int4, 200 MB RAM, 1.1s cold start). Cosine vs PyTorch stays 0.985 to 1.00! Tie back to native Rust and WebAssembly browser inference in ultralytics/inference.",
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
uv run workshop/00_setup_check.py      # once, downloads the model
${ONE_FILE_RUN}
${ONE_FILE_RUN} --photo --audio`,
    },
    notes:
      "We arrive at Wyndham Grand Istanbul Levent (19 Dec 2026, direct indoor M2/M6 Levent Metro access). Test a live Turkish or English question, jump into the pixel-art Istanbul web demo (/), point attendees to the hands-on workshop and Apache 2.0 repo, and play the finale chord!",
  },
];

const COVER_NOTES =
  "Welcome to DevFest Istanbul 2026! A 12-stop walk across Istanbul with live EmbeddingGemma 2 demos from the Nerede repo. Press Enter for About Me.";
const ABOUT_NOTES =
  "Quick intro: Senior ML Engineer at Ultralytics working on vision models, ultralytics/inference (Rust and WASM/WebGPU), and obss/sahi (sliced small-object detection), plus Fedora Linux contributor since 2011 and GDG organizer. Today combines both our 30-minute stage talk and hands-on workshop with the pixel-art Istanbul demo. Press Enter for Stop 1 at Eminonu.";
const CODE_NOTES =
  "The whole talk in one file. Each colored block is the code from one slide. Point at the run command and the Copy button, then press Next for the closing.";
const CV_NOTES =
  "From my day job in computer vision: before anyone labels a single box, embed every image once. Three cheap checks come out of the same vectors. 1) Wrong labels: compare each photo with its own caption. Our 'Kadıköy Market' photo is really Haydarpaşa Station, and its caption ranks 98 of 169. 2) Near duplicates: two different aerial shots of the Golden Horn score 0.944, so keep one. 3) Odd ones out: Turkish coffee and the Istanbulkart validator look like nothing else in the set. Same idea works on YOLO crops. Run it yourself with scripts/data/check_photos.py.";
const ARCH_NOTES =
  "The whole walk on one screen. Left to right: the data, the one model with four encoders, the index we build once, and the places it runs. Build once with the document prompt, then every query uses the same model with the query prompt and a dot product. Tap a stop chip to jump back if someone asks. Then press Next to ask the DevFest program live.";
const ASK_NOTES =
  "Ask the DevFest program: the same model and index search today's talks (the talks collection) in Turkish or English. Take a question or a suggestion from the audience, type it and press Ask. Then press Next for the full code.";
// Suggestion chips on the Ask screen. scripts/data/export_talk_cache.py records an answer for each one into live.json.
const ASK_SUGGESTIONS = [
  "ajanlar hakkında konuşmalar",
  "Flutter talk",
  "RAG ve vektör arama",
  "TPU ile fine-tuning",
  "cost of running LLMs",
  "kodlama benchmark",
];
const END_NOTES = "Thank the audience, point to the repo, the docs and the app, then take questions.";

const state = {
  pos: -1, // -1 cover, 0..11 stops, 12 ask, 13 full code, 14 closing
  screen: "cover", // "cover" | "stop" | "ask" | "code" | "end"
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
  ask: { query: ASK_SUGGESTIONS[0], busy: false, status: "", out: null },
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
  activeGate: -1, // stop 5: the lit modality gate, -1 for none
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
    /(#[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:from|import|def|return|if|elif|else|for|while|in|not|and|or|as|with|class|None|True|False)\b|\b\d+(?:\.\d+)?\b)/g;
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

/* A stop's Code tab: one block of the one-file script (or a shell snippet), plus an optional second snippet. */
function stopCode(i) {
  const c = STOPS[i].code;
  if (!c.block) return codeBlock(c.file, c.src);
  const b = BLOCKS[c.block - 1];
  const part = c.lines && c.lines < b.end - b.start ? `First ${c.lines} lines of block ${b.n}` : `Block ${b.n}`;
  return `
    <div class="code-card block-card" style="--bc:${b.color}">
      <div class="code-head">
        <span class="code-label" title="${part}: ${escapeHtml(b.title)}"><span class="block-tag">Block ${b.n} of ${BLOCKS.length}</span> · ${escapeHtml(ONE_FILE_PATH)}</span>
        <span class="code-actions">
          <button class="copy-btn" data-goto-block="${b.n}" type="button" title="Show this block in the full file">Full code</button>
          <button class="copy-btn" data-copy="codeMain" type="button">Copy</button>
        </span>
      </div>
      <pre id="codeMain"><code>${highlightPython(blockSource(b.n, c.lines))}</code></pre>
    </div>
    ${c.extra ? codeBlock(c.extra.file, c.extra.src, "codeExtra") : ""}`;
}

/* Real Istanbul photo with the server path first and the repo path as fallback. */
function photoTag(id, alt = "") {
  const p = PHOTOS[id] || {};
  const file = `${id}.jpg`;
  return `<img src="../images/${file}" onerror="this.onerror=null;this.src='../data/images/${file}'" alt="${escapeHtml(alt || p.title || id)}" style="object-position:${p.pos || "50% 50%"}" loading="eager" decoding="async" />`;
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
  return `<img class="row-thumb" src="../images/${escapeHtml(photo)}" onerror="this.onerror=null;this.src='../data/images/${escapeHtml(photo)}'" alt="" />`;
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

const ANNOTATION_DOC_IDS = {
  eminonu: "balik-ekmek",
  suleymaniye: "suleymaniye",
  "galata-bridge": "galata-koprusu",
  "unit-sphere": "galata-kulesi",
  "galaxy-254": "balik-ekmek",
  "prompt-gates": "karakoy",
  ferry: "bogaz-turu",
  "kiz-kulesi": "kiz-kulesi",
  "balat-tram": "nostaljik-tramvay",
  "galata-tower": "galata-kulesi",
  matryoshka: "ortakoy",
  roundabout: "istanbulkart",
  "bosphorus-bridge": "bogazici-koprusu",
  "conf-point": "devfest-venue",
};

function findGalaxyDoc(docId) {
  if (!docId || !state.galaxyData?.docs) return null;
  return state.galaxyData.docs.find((d) => d.id === docId) || null;
}

function openPinPopover(ann) {
  state.activePopPin = ann;
  $("annPopSub").textContent = ann.sub;
  $("annPopTitle").textContent = ann.name;
  $("annPopDesc").textContent = ann.desc;
  $("annPopRole").textContent = ann.talkRole;

  const docId = ann.docId || ANNOTATION_DOC_IDS[ann.id] || null;
  const doc = findGalaxyDoc(docId);
  const embedEl = $("annPopEmbed");
  const galBtn = $("btnInspectGalaxy");
  if (embedEl) {
    if (doc) {
      const sem = (doc.sem || [0, 0, 0]).map((v) => Number(v).toFixed(2)).join(", ");
      const nbs = (doc.neighbors || []).slice(0, 3);
      embedEl.innerHTML = `
        <div class="pop-vec-meta">
          <span class="pop-vec-pill">${escapeHtml(doc.id)}</span>
          <span class="pop-vec-pill green">${escapeHtml(doc.category || doc.collection || "place")}</span>
          <span>256d · ||v|| = 1 · pca[${sem}]</span>
        </div>
        ${
          nbs.length
            ? `<div class="pop-nb-label">Nearest real cosine neighbors (EmbeddingGemma 2)</div>
               <div class="pop-neighbors">
                 ${nbs
                   .map((nb) => {
                     const nbDoc = findGalaxyDoc(nb.id);
                     const label = nbDoc ? nbDoc.title : nb.id;
                     return `<button class="pop-nb-btn" type="button" data-nb-doc="${escapeHtml(nb.id)}">
                       <span>${escapeHtml(label)}</span>
                       <span class="pop-nb-score">${Number(nb.score).toFixed(3)}</span>
                     </button>`;
                   })
                   .join("")}
               </div>`
            : ""
        }
      `;
      embedEl.querySelectorAll("[data-nb-doc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const targetDoc = findGalaxyDoc(btn.dataset.nbDoc);
          if (!targetDoc) return;
          openPinPopover({
            name: targetDoc.title,
            sub: `${targetDoc.district || "Istanbul"} · ${targetDoc.category || targetDoc.collection || "place"}`,
            desc: `Real EmbeddingGemma 2 document neighbor from our 147-doc Istanbul index (${targetDoc.lang ? targetDoc.lang.toUpperCase() : "TR/EN"}).`,
            talkRole: "Click any neighbor or jump to the 3D galaxy",
            docId: targetDoc.id,
            stopId: 3,
          });
        });
      });
    } else {
      embedEl.innerHTML = "";
    }
  }
  if (galBtn) {
    galBtn.style.display = doc ? "" : "none";
    galBtn.dataset.docId = doc ? doc.id : "";
  }

  $("annPopover").classList.add("open");
  window.IstanbulAudio.playPluck((ann.stopId || 0) + 2);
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
  rail.appendChild(cap(COVER_POS, "Start", "Cover"));
  rail.appendChild(cap(ABOUT_POS, "About", "About Onuralp SEZER"));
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
  rail.appendChild(cap(ARCH_POS, "Map", "How it all fits together"));
  rail.appendChild(cap(CV_POS, "Vision", "Clean vision data with image embeddings"));
  rail.appendChild(cap(ASK_POS, "Ask", "Ask the DevFest program"));
  rail.appendChild(cap(CODE_POS, "Code", "The full code in one file"));
  rail.appendChild(cap(END_POS, "End", "Thank you"));
}

const COVER_POS = -2;
const ABOUT_POS = -1;
const ARCH_POS = STOPS.length;
const CV_POS = STOPS.length + 1;
const ASK_POS = STOPS.length + 2;
const CODE_POS = STOPS.length + 3;
const END_POS = STOPS.length + 4;
const SCREEN_AT = {
  [COVER_POS]: "cover",
  [ABOUT_POS]: "about",
  [ARCH_POS]: "arch",
  [CV_POS]: "cv",
  [ASK_POS]: "ask",
  [CODE_POS]: "code",
  [END_POS]: "end",
};

function goToStop(idx, instant = false) {
  const pos = Math.max(COVER_POS, Math.min(END_POS, idx));
  const prevStop = state.screen === "stop" ? state.stop : null;
  state.pos = pos;
  state.screen = SCREEN_AT[pos] || "stop";
  const camIdx = Math.max(0, Math.min(STOPS.length - 1, pos));
  state.stop = camIdx;
  if (prevStop !== camIdx || state.screen !== "stop") state.codeTab = false;
  closePinPopover();
  if (state.world) state.world.goToStop(camIdx, instant);

  const camStop = CAMERA_STOPS[camIdx];
  $("areaPill").textContent = camStop?.area || "Istanbul";
  window.IstanbulAudio.setMood(camStop?.mood || "morning");

  document.body.classList.toggle("on-cover", state.screen === "cover");
  document.body.classList.toggle("on-about", state.screen === "about");
  document.body.classList.toggle("on-end", state.screen === "end");
  document.body.classList.toggle("on-code", state.screen === "code");
  document.body.classList.toggle("on-ask", state.screen === "ask");
  document.body.classList.toggle("on-arch", state.screen === "arch");
  document.body.classList.toggle("on-cv", state.screen === "cv");
  document.body.classList.toggle("on-stop", state.screen === "stop");
  if (state.screen !== "stop") document.body.classList.remove("code-open");

  if ($("mobileCounter")) {
    $("mobileCounter").textContent =
      state.screen === "cover"
        ? "Start"
        : state.screen === "about"
          ? "About"
          : state.screen === "end"
            ? "End"
            : state.screen === "code"
              ? "Code"
              : state.screen === "ask"
                ? "Ask"
                : state.screen === "arch"
                  ? "Map"
                  : state.screen === "cv"
                    ? "Vision"
                    : `${String(camIdx + 1).padStart(2, "0")} / ${STOPS.length}`;
  }
  $("btnPrev").disabled = pos <= COVER_POS;
  $("btnNext").disabled = pos >= END_POS;
  $("nextLabel").textContent =
    state.screen === "cover"
      ? "About"
      : state.screen === "about"
        ? "Start"
        : pos === STOPS.length - 1
          ? "The big picture"
          : pos === ARCH_POS
            ? "Vision data"
            : pos === CV_POS
              ? "Ask DevFest"
              : pos === ASK_POS
                ? "Full code"
                : pos === CODE_POS
                  ? "Finish"
                  : "Next";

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
    const titles = {
      cover: "Cover",
      about: "About Me · Onuralp SEZER",
      ask: "Ask DevFest",
      arch: "The big picture",
      cv: "Vision data",
      code: "Full code",
      end: "Closing",
    };
    const notes = {
      cover: COVER_NOTES,
      about: ABOUT_NOTES,
      arch: ARCH_NOTES,
      cv: CV_NOTES,
      ask: ASK_NOTES,
      code: CODE_NOTES,
      end: END_NOTES,
    };
    $("notesTitle").textContent = titles[state.screen];
    $("notesText").textContent = notes[state.screen];
    renderScreen(state.screen);
  }
  const hash = state.screen === "stop" ? `#${camIdx + 1}` : state.screen === "cover" ? "#start" : `#${state.screen}`;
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
            ${GDG_MARK_IMG}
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
            <button class="btn" id="btnCoverAbout" type="button">About me</button>
            <span class="key-hint">or press <kbd>Enter</kbd></span>
          </div>
          <div class="credit-line">${stripCredits(COVER_PHOTOS)}</div>
        </div>
      </div>`;
    $("btnCoverStart").addEventListener("click", () => goToStop(0));
    $("btnCoverAbout").addEventListener("click", () => goToStop(ABOUT_POS));
  } else if (kind === "ask") {
    renderAskScreen(el);
  } else if (kind === "arch") {
    renderArchScreen(el);
  } else if (kind === "cv") {
    renderCvScreen(el);
  } else if (kind === "about") {
    el.innerHTML = `
      <div class="screen-card">
        ${photoStrip(ABOUT_PHOTOS)}
        <div class="screen-body">
          <div class="screen-event">
            ${GDG_MARK_IMG}
            About the speaker
          </div>
          <div class="about-head">
            <img class="about-avatar" src="img/speaker.jpg" alt="Onuralp SEZER" width="84" height="84" />
            <div class="about-id">
              <h1 class="about-name">Onuralp SEZER</h1>
              <div class="about-handle">@onuralpszr · Senior ML Engineer @ Ultralytics</div>
            </div>
          </div>
          <ul class="about-list">
            <li><strong>Vision and fast inference:</strong> Building <strong>ultralytics/inference</strong> (Rust and WebAssembly/WebGPU YOLO runtime), contributing to <strong>obss/sahi</strong> (sliced small-object detection), VLMs, and ONNX / OpenVINO / LiteRT pipelines.</li>
            <li><strong>Open source and Fedora Linux:</strong> Contributing to Fedora since 2011 across Mindshare, KDE SIG, Websites and Apps, and RPM packaging for Python, Qt, and AI/ML tools.</li>
            <li><strong>Community, talk and workshop:</strong> GDG organizer and DevFest speaker. Today pairs this 3D Istanbul walk with the hands-on workshop and pixel-art live demo.</li>
          </ul>
          <div class="about-links">
            <a class="link-tile" href="https://github.com/ultralytics/inference" target="_blank" rel="noopener"><small>Rust &amp; WASM CV</small><strong>ultralytics/<wbr />inference</strong></a>
            <a class="link-tile" href="https://github.com/obss/sahi" target="_blank" rel="noopener"><small>Sliced Vision</small><strong>obss/sahi</strong></a>
            <a class="link-tile" href="https://github.com/onuralpszr" target="_blank" rel="noopener"><small>GitHub</small><strong>github.com/<wbr />onuralpszr</strong></a>
            <a class="link-tile" href="https://onuralpsezer.com" target="_blank" rel="noopener"><small>Website</small><strong>onuralpsezer.com</strong></a>
          </div>
          <div class="cover-actions">
            <button class="btn blue lg" id="btnAboutStart" type="button">Start stop 01</button>
            <span class="key-hint">or press <kbd>Enter</kbd></span>
          </div>
          <div class="credit-line">${stripCredits(ABOUT_PHOTOS)}</div>
        </div>
      </div>`;
    $("btnAboutStart").addEventListener("click", () => goToStop(0));
  } else if (kind === "code") {
    renderCodeScreen(el);
  } else {
    el.innerHTML = `
      <div class="screen-card">
        ${photoStrip(END_PHOTOS)}
        <div class="screen-body">
          <div class="screen-event">
            ${GDG_MARK_IMG}
            Thank you · Teşekkürler
          </div>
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
            ${
              STATIC_SITE
                ? `<a class="link-tile" href="../demo/" target="_blank" rel="noopener"><small>Live demo</small><strong>onuralpszr.github.io/<wbr />nerede/demo</strong></a>`
                : `<a class="link-tile" href="/" target="_blank" rel="noopener"><small>Try the app</small><strong>Open / on this server</strong></a>`
            }
          </div>
          <div class="cover-actions">
            <button class="btn yellow" id="btnEndFinale" type="button">Play the finale</button>
            <button class="btn" id="btnEndBack" type="button">Back to the full code</button>
          </div>
          <div class="credit-line">${stripCredits(END_PHOTOS)}</div>
        </div>
      </div>`;
    $("btnEndFinale").addEventListener("click", () => window.IstanbulAudio.playFinale());
    $("btnEndBack").addEventListener("click", () => goToStop(CODE_POS));
  }
}

/* ---------- Vision data: the same image vectors catch wrong labels, near duplicates and odd ones out ---------- */
// Numbers from scripts/data/check_photos.py on index/istanbul.npz (107 photos, 169 captions, 768d)
const CV_FINDINGS = [
  {
    tone: "red",
    tag: "Wrong label",
    title: "Photo and caption disagree",
    photos: [["kadikoy-carsi.jpg", "Labeled “Kadıköy Market”"]],
    score: "rank 98 / 169",
    note: "The photo is really Haydarpaşa Station. Its own caption ranks 98th, so it goes to review first.",
  },
  {
    tone: "yellow",
    tag: "Near duplicate",
    title: "Two shots, one view",
    photos: [
      ["yagmurlu-gun.jpg", "Rainy day plan"],
      ["galata-koprusu.jpg", "Galata Köprüsü"],
    ],
    score: "cos 0.944",
    note: "Both are the Golden Horn from above. Keep one and skip a label.",
  },
  {
    tone: "blue",
    tag: "Odd one out",
    title: "Rare looks in the set",
    photos: [
      ["turk-kahvesi.jpg", "Turkish coffee"],
      ["istanbulkart.jpg", "Istanbulkart"],
    ],
    score: "lowest mean cos",
    note: "Close-ups among skylines. Label these early or collect more like them.",
  },
];
const CV_CREDITS =
  "Photos (Wikimedia Commons): Kadıköy Market by Starliner, CC BY-SA 3.0 · Rainy day plan by Selda Yildiz and Erol Gülsen, CC BY-SA 3.0 DE · Galata Köprüsü by Rrburke, CC BY-SA 3.0 · Turkish coffee by Eaeeae, CC BY-SA 3.0 · Istanbulkart by Kurmanbek, CC BY-SA 4.0";

function renderCvScreen(el) {
  const card = (f) => `
    <section class="cv-card ${f.tone}">
      <header class="cv-head"><span class="cv-tag">${f.tag}</span><span class="cv-score">${f.score}</span></header>
      <div class="cv-photos n${f.photos.length}">
        ${f.photos.map(([file, alt]) => `<figure><img src="../images/${file}" alt="${escapeHtml(alt)}" loading="lazy" /><figcaption>${escapeHtml(alt)}</figcaption></figure>`).join("")}
      </div>
      <h2>${escapeHtml(f.title)}</h2>
      <p>${escapeHtml(f.note)}</p>
    </section>`;
  el.innerHTML = `
    <div class="screen-card">
      <div class="screen-body cv-screen">
        <div class="screen-event">
          ${GDG_MARK_IMG}
          From my day job in computer vision
        </div>
        <h1 class="arch-title">Clean the data before you label it</h1>
        <p class="cv-lead">Embed every image once. The same vectors find the photos worth a second look, before an annotator spends time on them.</p>
        <div class="cv-grid">${CV_FINDINGS.map(card).join("")}</div>
        <div class="arch-lanes">
          <div class="arch-lane build"><span class="arch-lane-tag">Our photos</span>Only 50 of 107 photos rank their own caption first, and 71 land in the top 3. The rest are the review queue.</div>
          <div class="arch-lane query"><span class="arch-lane-tag">Your dataset</span>Same idea on detection crops: embed each box and flag the ones that sit far from their class.</div>
        </div>
        <div class="credit-line">${CV_CREDITS}</div>
      </div>
    </div>`;
}

/* ---------- The big picture: the whole system on one screen, each block linked to the stop that explains it ---------- */
const ARCH_COLUMNS = [
  {
    tone: "blue",
    step: "1",
    title: "Data",
    stops: [1, 6, 7],
    items: [
      ["107 places", "Turkish and English descriptions"],
      ["107 photos", "Wikimedia Commons, one per place"],
      ["62 more notes", "DevFest talks, event and model facts"],
      ["At search time", "your words, a photo or a sound clip"],
    ],
  },
  {
    tone: "yellow",
    step: "2",
    title: "EmbeddingGemma 2",
    stops: [2, 3, 5],
    encoders: [
      ["blue", "Text", "270M"],
      ["yellow", "Vision", "+170M"],
      ["red", "Audio", "+300M"],
      ["green", "Video", "740M"],
    ],
    items: [
      ["Task prompts", "query and document get different prefixes"],
      ["One space", "768d unit vectors for every modality"],
    ],
  },
  {
    tone: "red",
    step: "3",
    title: "Index, built once",
    stops: [4, 8, 9, 10],
    items: [
      ["istanbul.npz", "768d, for the server and notebooks"],
      ["index.json", "256d Matryoshka copy for the browser"],
      ["Search", "normalized, so cosine is one dot product"],
      ["Short queries", "zero-shot router plus a small BM25 boost"],
    ],
  },
  {
    tone: "green",
    step: "4",
    title: "Runs anywhere",
    stops: [11, 12],
    items: [
      ["FastAPI server", "PyTorch, OpenVINO or LiteRT"],
      ["Browser", "transformers.js on WebGPU, the query stays on your device"],
      ["Workshop", "notebooks, scripts and one Python file"],
      ["This talk", "every live answer you saw today"],
    ],
  },
];

function renderArchScreen(el) {
  const chips = (stops) =>
    stops
      .map(
        (n) =>
          `<button class="arch-stop" type="button" data-go="${n - 1}" title="${escapeHtml(STOPS[n - 1].title)}">${String(n).padStart(2, "0")}</button>`,
      )
      .join("");
  const col = (c) => `
    <section class="arch-col ${c.tone}">
      <header class="arch-head">
        <span class="arch-step">${c.step}</span>
        <h2>${escapeHtml(c.title)}</h2>
      </header>
      ${
        c.encoders
          ? `<div class="arch-encoders">${c.encoders
              .map(
                ([tone, name, size]) =>
                  `<span class="arch-enc ${tone}"><strong>${name}</strong><small>${size}</small></span>`,
              )
              .join("")}</div>`
          : ""
      }
      <ul class="arch-items">
        ${c.items.map(([k, v]) => `<li><strong>${escapeHtml(k)}</strong><span>${escapeHtml(v)}</span></li>`).join("")}
      </ul>
      <div class="arch-stops"><small>Stops</small>${chips(c.stops)}</div>
    </section>`;
  el.innerHTML = `
    <div class="screen-card">
      <div class="screen-body arch-screen">
        <div class="screen-event">
          ${GDG_MARK_IMG}
          The big picture
        </div>
        <h1 class="arch-title">One model, one index, every runtime</h1>
        <div class="arch-flow">
          ${ARCH_COLUMNS.map(col).join("")}
        </div>
        <div class="arch-lanes">
          <div class="arch-lane build"><span class="arch-lane-tag">Build once</span>Documents and photos go through the model with the document prompt and are saved as the index.</div>
          <div class="arch-lane query"><span class="arch-lane-tag">Every query</span>The same model embeds the question with the query prompt, then one dot product ranks the whole index.</div>
        </div>
      </div>
    </div>`;
  el.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => goToStop(Number(b.dataset.go))));
}

/* ---------- Ask DevFest screen: search today's talks (the "talks" collection) live, or show recorded answers ---------- */
const SPOKEN = { en: "English", tr: "Türkçe" };

function talkCount() {
  return state.liveCache?.ask?.talks?.length || 22;
}

function initials(name) {
  return String(name || "?")
    .replace(/^Dr\.\s*/, "")
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}

function talkLangs(t) {
  return (t.spoken || [t.lang || "en"])
    .map((l) => `<span class="badge ${l === "tr" ? "tr" : "en"}">${escapeHtml(SPOKEN[l] || l)}</span>`)
    .join("");
}

function answerCard(t, right) {
  const link = t.source
    ? `<a class="ask-link" href="${escapeHtml(t.source)}" target="_blank" rel="noopener">${escapeHtml(t.source.replace(/^https?:\/\//, ""))}</a>`
    : "";
  return `
    <article class="ask-answer">
      <div class="ask-answer-top"><span class="ask-kicker">Best match</span>${right}</div>
      <h2>${escapeHtml(t.title)}</h2>
      <div class="ask-who"><span class="ask-avatar" aria-hidden="true">${escapeHtml(initials(t.speaker))}</span><span><strong>${escapeHtml(t.speaker || "")}</strong>${t.company ? `<small>${escapeHtml(t.company)}</small>` : ""}</span></div>
      <div class="ask-tags">${t.track ? `<span class="badge">${escapeHtml(t.track)}</span>` : ""}<span class="badge">30 min</span>${talkLangs(t)}</div>
      ${link}
    </article>`;
}

function talkRow(t, right) {
  const sub = [t.speaker, t.company, t.track].filter(Boolean).join(" · ");
  return `
    <a class="hit hit-btn" href="${escapeHtml(t.source || "#")}" target="_blank" rel="noopener">
      <span class="row-thumb empty talks" aria-hidden="true">${escapeHtml(initials(t.speaker))}</span>
      <span class="hit-text"><strong>${escapeHtml(t.title)}</strong><small>${escapeHtml(sub)}</small></span>
      <span class="badge score">${right}</span>
    </a>`;
}

/* A typed question with no server and no recording: rank the talks by shared words, so the screen still answers. */
function keywordPreview(q) {
  const fold = (x) =>
    String(x || "")
      .toLocaleLowerCase("tr")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/ı/g, "i");
  const words = fold(q)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2);
  return (state.liveCache?.ask?.talks || [])
    .map((t) => {
      const hay = fold(`${t.title} ${t.speaker} ${t.company} ${t.track} ${t.text}`);
      return { ...t, hits: words.filter((w) => hay.includes(w.slice(0, Math.max(4, w.length - 2)))).length };
    })
    .filter((t) => t.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 4);
}

function recordedAsk(q) {
  const queries = state.liveCache?.ask?.queries || {};
  const key = Object.keys(queries).find((k) => k.toLocaleLowerCase("tr") === q.toLocaleLowerCase("tr"));
  if (key) return { kind: "recorded", query: key, results: queries[key].results };
  const preview = keywordPreview(q);
  return { kind: "preview", query: q, results: preview };
}

function askOutHtml() {
  const out = state.ask.out;
  if (!out) return '<div class="muted ask-empty">Pick a suggestion or type a question.</div>';
  if (!out.results.length) {
    return `<div class="muted ask-empty">${
      out.kind === "preview"
        ? "No recorded answer for this question. Start the FastAPI server to search the talks by meaning."
        : "No talk matched. Try other words."
    }</div>`;
  }
  const score = (t, i) => (out.kind === "preview" ? `#${i + 1}` : Number(t.score).toFixed(3));
  const [best, ...rest] = out.results;
  const foot =
    out.kind === "live"
      ? `Live · ${out.ms} ms · ${escapeHtml(out.backend)} · collection=talks`
      : out.kind === "recorded"
        ? `Recorded from the live server${state.liveCache?.meta?.date ? ` on ${escapeHtml(state.liveCache.meta.date.slice(0, 10))}` : ""} · collection=talks`
        : "Keyword preview without the model · start the server for semantic search";
  return `
    ${answerCard(best, `<span class="badge score">${score(best, 0)}</span>`)}
    ${
      rest.length
        ? `<div class="sub-head"><span>Next matches</span></div>
    <div class="hits ask-rest">${rest
      .slice(0, 3)
      .map((t, i) => talkRow(t, score(t, i + 1)))
      .join("")}</div>`
        : ""
    }
    <div class="credit-line align-right">${foot}</div>`;
}

function askSourceBadge() {
  const kind = state.ask.out?.kind;
  if (!kind) return "";
  return kind === "preview" ? '<span class="badge gold">Preview</span>' : sourceBadge(kind === "live");
}

function updateAsk() {
  if (state.screen !== "ask" || !$("askOut")) return;
  $("askOut").innerHTML = askOutHtml();
  $("askOut").classList.toggle("stale", state.ask.busy);
  $("askSrc").innerHTML = askSourceBadge();
  $("askStatus").textContent = state.ask.status;
  $("btnAsk").disabled = state.ask.busy;
  $("btnAsk").textContent = state.ask.busy ? "Working" : "Ask";
  document.querySelectorAll("[data-ask]").forEach((b) => {
    b.classList.toggle("active", b.dataset.ask === state.ask.out?.query);
  });
}

function renderAskScreen(el) {
  el.innerHTML = `
    <div class="screen-card ask-screen">
      <div class="ask-side">
        <div class="screen-event">
          <span class="gdg-dots" aria-hidden="true"><span style="background:#4285f4"></span><span style="background:#ea4335"></span><span style="background:#fbbc04"></span><span style="background:#34a853"></span></span>
          Ask DevFest · ${talkCount()} talks today
        </div>
        <h1 class="end-title">Ask the DevFest program</h1>
        <p class="ask-lead">It searches the ${talkCount()} talks of today in Turkish or English, with the same model and the same index.</p>
        <form class="ask-bar" id="askForm" role="search">
          <input id="askQuery" type="text" value="${escapeHtml(state.ask.query)}" placeholder="Ask about a topic, a tool or a speaker" aria-label="Question about the DevFest talks" autocomplete="off" enterkeyhint="search" />
          <button class="btn blue lg" id="btnAsk" type="submit">Ask</button>
        </form>
        <div class="ask-chips" aria-label="Suggestions">
          ${ASK_SUGGESTIONS.map((q) => `<button class="btn sm ask-chip" data-ask="${escapeHtml(q)}" type="button">${escapeHtml(q)}</button>`).join("")}
        </div>
      </div>
      <div class="ask-main" aria-live="polite">
        <div class="ask-head"><span class="demo-status" id="askStatus"></span><span id="askSrc"></span></div>
        <div class="ask-out" id="askOut"></div>
      </div>
    </div>`;
  $("askForm").addEventListener("submit", (e) => {
    e.preventDefault();
    runAsk($("askQuery").value);
  });
  el.querySelectorAll("[data-ask]").forEach((b) => {
    b.addEventListener("click", () => {
      $("askQuery").value = b.dataset.ask;
      runAsk(b.dataset.ask);
    });
  });
  updateAsk();
  if (!state.ask.out) runAsk(state.ask.query);
}

async function runAsk(q) {
  const text = (q || "").trim();
  if (state.ask.busy) return;
  if (!text) {
    state.ask.status = "Type a question first, or pick a suggestion.";
    updateAsk();
    $("askQuery")?.focus();
    return;
  }
  state.ask.query = text;
  if (state.serverState !== "live") {
    state.ask.out = recordedAsk(text);
    state.ask.status = "";
    updateAsk();
    return;
  }
  state.ask.busy = true;
  state.ask.status = "Searching the talks...";
  updateAsk();
  const started = performance.now();
  const ticker = setInterval(() => {
    const el = $("askStatus");
    if (el && state.ask.busy)
      el.textContent = `Searching the talks... ${((performance.now() - started) / 1000).toFixed(1)}s`;
  }, 200);
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(text)}&k=4&collection=talks`);
    if (res.status === 503) {
      state.ask.out = recordedAsk(text);
      state.ask.status = "Text model warming up, try again in a few seconds.";
    } else if (!res.ok) {
      state.ask.out = recordedAsk(text);
      state.ask.status = `Server returned ${res.status}, showing what was recorded.`;
    } else {
      const data = await res.json();
      state.ask.out = { kind: "live", query: text, results: data.results || [], ms: data.ms, backend: data.backend };
      state.ask.status = "";
      window.IstanbulAudio.playPluck(text.length);
    }
  } catch {
    state.ask.out = recordedAsk(text);
    state.ask.status = "Server unreachable, showing what was recorded.";
  } finally {
    clearInterval(ticker);
    state.ask.busy = false;
    updateAsk();
  }
}

/* ---------- Full code screen: the one-file script with its blocks in the stops' colors ---------- */
function codeLines(from, to, docState) {
  let html = "";
  for (let i = from; i < to; i += 1) {
    const line = ONE_LINES[i];
    const quotes = (line.match(/"""/g) || []).length;
    let body;
    if (docState.inDoc || quotes) {
      body = `<span class="tok-cm">${escapeHtml(line)}</span>`;
      if (quotes % 2 === 1) docState.inDoc = !docState.inDoc;
    } else {
      body = highlightPython(line);
    }
    html += `<span class="cl"><span class="ln">${i + 1}</span><span class="lc">${body || " "}</span></span>`;
  }
  return html;
}

function renderCodeScreen(el) {
  const docState = { inDoc: false };
  const slidesFor = (n) => STOPS.map((s, i) => (s.code.block === n ? i + 1 : null)).filter((x) => x != null);
  const first = BLOCKS[0]?.start ?? ONE_LINES.length;
  const sections = [
    `<section class="cs-block cs-pre"><pre class="cs-code">${codeLines(0, first, docState)}</pre></section>`,
    ...BLOCKS.map((b) => {
      const slides = slidesFor(b.n);
      const tag = slides.length ? `Slide${slides.length > 1 ? "s" : ""} ${slides.join(" and ")}` : "";
      return `
        <section class="cs-block" id="blk${b.n}" style="--bc:${b.color}">
          <div class="cs-head"><span class="block-tag">Block ${b.n}</span><strong>${escapeHtml(b.title)}</strong><span class="cs-slides">${tag}</span></div>
          <pre class="cs-code">${codeLines(b.start, b.next, docState)}</pre>
        </section>`;
    }),
  ];
  el.innerHTML = `
    <div class="screen-card code-screen">
      <div class="cs-top">
        <div class="cs-title">
          <div class="screen-event">The full code · ${BLOCKS.length} blocks · ${ONE_LINES.length} lines</div>
          <h1 class="end-title">Nerede in one file</h1>
        </div>
        <button class="btn blue" id="btnCopyAll" type="button">Copy the file</button>
      </div>
      <div class="cs-run">
        <span>Run it from the repository root. It works offline once the model is in the Hugging Face cache.</span>
        <code>${escapeHtml(ONE_FILE_RUN)}</code>
        <span>Add <code>--photo</code> to search with a photo and <code>--audio</code> to search with sounds.</span>
      </div>
      <nav class="cs-chips" aria-label="Blocks">
        ${BLOCKS.map((b) => `<button class="cs-chip" data-blk="${b.n}" type="button" style="--bc:${b.color}"><span>${b.n}</span>${escapeHtml(b.title)}</button>`).join("")}
      </nav>
      <div class="cs-scroll" id="csScroll" tabindex="0" aria-label="${escapeHtml(ONE_FILE_PATH)}">${sections.join("")}</div>
    </div>`;
  $("btnCopyAll").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    try {
      await navigator.clipboard.writeText(`${ONE_FILE.replace(/\n+$/, "")}\n`);
      btn.textContent = "Copied";
    } catch {
      btn.textContent = "Select the text";
    }
    setTimeout(() => {
      btn.textContent = "Copy the file";
    }, 1400);
  });
  el.querySelectorAll("[data-blk]").forEach((chip) => {
    chip.addEventListener("click", () => scrollToBlock(Number(chip.dataset.blk)));
  });
}

function scrollToBlock(n) {
  const box = $("csScroll");
  const target = $(`blk${n}`);
  if (box && target) box.scrollTo({ top: target.offsetTop - box.offsetTop - 4, behavior: "smooth" });
}

function openFullCode(n) {
  goToStop(CODE_POS);
  if (n) requestAnimationFrame(() => scrollToBlock(n));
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

// Stop 5: a tile or a gate in the scene lights up that modality's gate; picking it again turns it off
function selectGate(i, fromWorld = false) {
  state.activeGate = !fromWorld && i === state.activeGate ? -1 : i;
  if (!fromWorld) state.world?.setActiveGate(state.activeGate);
  if (state.activeGate >= 0) window.IstanbulAudio.playPluck(state.activeGate * 2);
  document.querySelectorAll("#gateTiles [data-gate]").forEach((b) => {
    const on = Number(b.dataset.gate) === state.activeGate;
    b.classList.toggle("active", on);
    b.setAttribute("aria-pressed", on);
  });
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
  document.body.classList.toggle("code-open", state.codeTab);
  if (state.codeTab) {
    pane.innerHTML = stopCode(i);
    $("demoSrc").innerHTML = "";
    pane.querySelectorAll("[data-goto-block]").forEach((btn) => {
      btn.addEventListener("click", () => openFullCode(Number(btn.dataset.gotoBlock)));
    });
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
      <div class="tile-grid" id="gateTiles">
        ${[
          ["blue", "Text and code", "270M · 8K context", "MTEB Code 78.7"],
          ["yellow", "+ Vision", "+170M · 280 tokens per image", "MIEB 64.6"],
          ["red", "+ Audio", "+300M · 16 kHz · up to 5.5 min", "MSEB 69.5"],
          ["green", "Full + video", "740M · 1 fps", "MMEB 50.7"],
        ]
          .map(
            ([c, name, size, score], i) =>
              `<button type="button" class="tile gate-tile ${c} ${i === state.activeGate ? "active" : ""}" data-gate="${i}" aria-pressed="${i === state.activeGate}"><strong>${name}</strong><span>${size}</span><em>${score}</em></button>`,
          )
          .join("")}
      </div>
      <div class="formula-pill">Every encoder writes into one 768d space. Media takes no text prefix.</div>`,
    bind: () => {
      document.querySelectorAll("#gateTiles [data-gate]").forEach((btn) => {
        btn.addEventListener("click", () => selectGate(Number(btn.dataset.gate)));
      });
    },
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
    const imgSrc = state.liveOut.vision?.previewUrl || `../query_images/${presetObj.file}`;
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

  /* A click on a clip always plays the real recording (served from /audio/ by the app and the static site), whatever
     the Sound switch says. If the file is missing it falls back to a synthesized sketch, which only plays when Sound
     is on. */
  const sketch = () => window.IstanbulAudio.playIstanbulSound(id === "marti" ? "vapur" : id);
  if (state.activeAudioEl) state.activeAudioEl.pause();
  state.activeAudioEl = new Audio(`../audio/${id}.wav`);
  state.activeAudioEl.volume = 0.65;
  state.activeAudioEl.play().catch(sketch);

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
/* The static site (GitHub Pages) has no server: build_docs.py marks the page so it skips the health checks. */
const STATIC_SITE = Boolean(document.querySelector('meta[name="nerede-static"]'));

async function pollHealth() {
  if (STATIC_SITE) {
    state.serverState = "offline";
    $("apiText").textContent = "Recorded";
    return;
  }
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
      if (!wasLive && state.screen === "ask" && !state.ask.out?.live) runAsk(state.ask.query);
      if (stillWarming) setTimeout(pollHealth, 2000);
      return;
    }
  } catch {
    state.serverState = "offline";
    $("apiChip").classList.remove("live");
    $("apiText").textContent = "Recorded";
    setTimeout(pollHealth, 10000); // a server started later (or a slow first answer) still turns the demos live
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
    onSelectGate: (i) => selectGate(i, true),
    onSelectDim: (dim) => {
      state.activeDim = dim;
      window.IstanbulAudio.playMatryoshka(dim);
      renderStopCard(8);
    },
    onInspectObject: (info) => {
      openPinPopover(info);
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
  $("btnInspectGalaxy")?.addEventListener("click", (e) => {
    const docId = e.currentTarget.dataset.docId;
    if (!docId) return;
    goToStop(3);
    state.world?.setGalaxyMorph(1);
    state.galaxyMorph = 1;
    state.world?.selectGalaxyDoc(docId, true);
  });
  $("btnLabels")?.addEventListener("click", (e) => {
    state.labelsOn = !state.labelsOn;
    state.world.setShowAnnotations(state.labelsOn);
    e.currentTarget.textContent = state.labelsOn ? "Labels: On" : "Labels: Off";
  });
  $("btnTimer")?.addEventListener("click", toggleTimer);
  $("btnSound").addEventListener("click", (e) => {
    const on = window.IstanbulAudio.toggleSound();
    const btn = e.currentTarget;
    btn.textContent = on ? "Sound: On" : "Sound: Off";
    btn.classList.toggle("sky", on);
    btn.setAttribute("aria-pressed", String(on));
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
    if (
      k === "ArrowRight" ||
      k === "PageDown" ||
      k === " " ||
      (k === "Enter" && (state.screen === "cover" || state.screen === "about"))
    ) {
      if (
        k === "Enter" &&
        e.target.tagName === "BUTTON" &&
        e.target.id !== "btnCoverStart" &&
        e.target.id !== "btnAboutStart"
      )
        return;
      e.preventDefault();
      goToStop(state.pos + 1);
    } else if (k === "ArrowLeft" || k === "PageUp") {
      e.preventDefault();
      goToStop(state.pos - 1);
    } else if (k === "Home") {
      goToStop(COVER_POS);
    } else if (k === "End") {
      goToStop(END_POS);
    } else if (k === "l" || k === "L") {
      $("btnLabels")?.click();
    } else if (k === "h" || k === "H") {
      $("btnToggleHud").click();
    } else if (k === "n" || k === "N") {
      $("btnNotes").click();
    } else if (k === "m" || k === "M" || k === "b" || k === "B") {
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
  if (hash === "end") goToStop(END_POS, true);
  else if (hash === "ask") goToStop(ASK_POS, true);
  else if (hash === "arch") goToStop(ARCH_POS, true);
  else if (hash === "vision") goToStop(CV_POS, true);
  else if (hash === "code") goToStop(CODE_POS, true);
  else if (hash === "about") goToStop(ABOUT_POS, true);
  else if (hash && hashStop >= 1 && hashStop <= STOPS.length) goToStop(hashStop - 1, true);
  else goToStop(COVER_POS, true);
  pollHealth();
}

init();
