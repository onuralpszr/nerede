"""Nerede in one file: Turkish and English semantic search for Istanbul with EmbeddingGemma 2.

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
