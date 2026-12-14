"""Live demos for the stage talk (talk/): pairwise similarity, vector remix, search by sound, and region search.

Wire it into app/main.py:

    from app.talk import mount_talk, talk_health
    from app.talk import router as talk_router

    app.include_router(talk_router)     # right after app = FastAPI(...)
    **talk_health()                     # inside the dict that health() returns
    mount_talk(app)                     # before the "/" static mount

Models load once: the audio encoder on the first sound query, the detector on the first region query (which also
reuses app.main's vision model), or all of them at startup with NEREDE_WARMUP=1. app.main.models keeps track. Without PyTorch (the LiteRT container) the audio, photo and detector endpoints
answer 501, and /api/similarity and a text or place-only /api/remix still work.
"""

import importlib.util
import io
import time
from typing import Literal

import numpy as np
from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from nerede import query
from nerede.audio import AUDIO, decode, embed_audio, load_clips
from nerede.detect import crop
from nerede.index import DATA, ROOT, read_jsonl, truncate

TALK = ROOT / "talk"
QUERY_IMAGES = DATA / "query_images"
MAX_BYTES = 10 * 1024 * 1024
COLORS = ["#FFB703", "#63C5F2", "#F2545B", "#7BD389", "#B388EB", "#F4A259"]

has_torch = importlib.util.find_spec("torch") is not None
has_audio = has_torch
has_cv = has_torch and importlib.util.find_spec("torchvision") is not None
clips = {c["id"]: c for c in load_clips()}
photo_presets = {p.stem: p.name for p in QUERY_IMAGES.glob("*.jpg")} if QUERY_IMAGES.exists() else {}

router = APIRouter(tags=["talk"])


def _main():
    """app.main imports this module, so it is looked up at call time."""
    import app.main as main

    return main


def _lazy(key: str, build):
    """One copy per server, shared with the warm-up. Raises NotReady (503) while it loads elsewhere or after an error."""
    return _main().models.get(key, build)


def audio_model():
    """Text + audio model (570M), a second copy of the text weights next to the vision model in app.main."""
    from nerede.embedders import TorchEmbedder

    return _lazy("audio", lambda: TorchEmbedder(modalities=("text", "audio")))


def detector():
    from nerede.detect import Detector

    return _lazy("detector", Detector)


def _embed_audio(waveforms: list[np.ndarray]) -> np.ndarray:
    return embed_audio(audio_model(), waveforms)


def clip_vectors() -> dict:
    """Vectors for the bundled clips, and their mean. Every sound shares one strong "this is audio" direction, so a
    raw sound vector lands near the same few places whatever it is. Subtracting the mean clip vector (the modality
    gap) leaves what is particular to each sound."""

    def build():
        names = list(clips)
        vectors = _embed_audio([decode((AUDIO / clips[n]["file"]).read_bytes()) for n in names]) if names else []
        return {"vectors": dict(zip(names, vectors, strict=True)), "mean": np.mean(vectors, axis=0) if names else None}

    return _lazy("clips", build)


def _centered(vector: np.ndarray, bundled: dict) -> np.ndarray:
    return vector if bundled["mean"] is None else _normalize(vector - bundled["mean"])


def talk_health() -> dict:
    """Extra flags for /api/health: can this server embed sounds, and detect and embed regions."""
    return {"audio": has_audio, "cv": has_cv and _main().has_vision}


def mount_talk(app) -> None:
    """Serve the deck at /talk/, the clips at /audio/ and the demo photos at /query_images/. Call it before the "/"
    static mount, which would otherwise answer these paths. Same origin as /api, so the deck needs no CORS."""
    if AUDIO.exists():
        app.mount("/audio", StaticFiles(directory=AUDIO), name="audio")
    if QUERY_IMAGES.exists():
        app.mount("/query_images", StaticFiles(directory=QUERY_IMAGES), name="query_images")
    if TALK.exists():
        app.add_api_route("/talk", lambda: RedirectResponse("/talk/"), include_in_schema=False)
        app.mount("/talk", StaticFiles(directory=TALK, html=True), name="talk")


def _normalize(v: np.ndarray) -> np.ndarray:
    return v / np.linalg.norm(v)


def _place(score: float, doc: dict) -> dict:
    return {"score": round(score, 4), **doc, "photo": _main().photo_of.get(doc["id"])}


def _photo(score: float, img: dict) -> dict:
    return {"score": round(score, 4), **img}


def _projection():
    """The deck's 3D galaxy (talk/data/galaxy_3d.json) is a PCA of the 256d doc and photo vectors. The same PCA plus
    a small fit onto the deck's axes (scale, sign, offset) places a query vector in it. None without the deck."""

    def build():
        path = TALK / "data" / "galaxy_3d.json"
        if not path.exists():
            return None
        import json

        galaxy, index = json.loads(path.read_text(encoding="utf-8")), _main().index
        rows = {d["id"]: v for d, v in zip(index.docs, index.vectors, strict=True)}
        image_rows = {i["id"]: v for i, v in zip(index.images, index.image_vectors, strict=True)}
        pairs = [(rows[d["id"]], d["sem"]) for d in galaxy["docs"] if d["id"] in rows]
        pairs += [(image_rows[i["id"]], i["sem"]) for i in galaxy["images"] if i["id"] in image_rows]
        x = truncate(np.array([p[0] for p in pairs]), 256)
        mean = x.mean(axis=0)
        axes = np.linalg.svd(x - mean, full_matrices=False)[2][:3]
        pcs = np.hstack([(x - mean) @ axes.T, np.ones((len(x), 1))])
        fit = np.linalg.lstsq(pcs, np.array([p[1] for p in pairs], np.float32), rcond=None)[0]
        return mean, axes, fit

    return _lazy("projection", build)


def to_3d(vector: np.ndarray) -> list[float] | None:
    if (projection := _projection()) is None:
        return None
    mean, axes, fit = projection
    return np.round(np.append((truncate(vector, 256) - mean) @ axes.T, 1) @ fit, 4).tolist()


async def _read_body(request: Request, what: str) -> bytes:
    """Stop reading at the limit, so a huge upload never sits in memory whole."""
    body = b""
    async for chunk in request.stream():
        body += chunk
        if len(body) > MAX_BYTES:
            raise HTTPException(413, f"{what} is larger than 10 MB")
    return body


def _ms(start: float) -> float:
    return round((time.perf_counter() - start) * 1000, 1)


# ---------- 1. Similarity ----------


class Pair(BaseModel):
    a: str = Field(min_length=1, max_length=500)
    b: str = Field(min_length=1, max_length=500)
    dim: int = Field(768, ge=128, le=768)
    task: Literal["search result", "sentence similarity"] = "search result"


@router.post("/api/similarity")
def similarity(pair: Pair):
    """Cosine between two texts, with the same prompt on both sides. The model card's "sentence similarity" prompt
    puts nearly every pair of Istanbul words between 0.80 and 0.94, so the default is the search prompt, which spreads
    them from about 0.6 (unrelated) to 0.85 (close), the range the deck's chords are tuned for."""
    main = _main()
    start = time.perf_counter()
    va, vb = main.embedder.embed([query(pair.a, task=pair.task), query(pair.b, task=pair.task)])
    score = float(truncate(va, pair.dim) @ truncate(vb, pair.dim))
    return {
        "a": pair.a,
        "b": pair.b,
        "score": round(score, 4),
        "angle_deg": round(float(np.degrees(np.arccos(np.clip(score, -1, 1)))), 1),
        "dim": pair.dim,
        "task": pair.task,
        "backend": main.embedder.name,
        "ms": _ms(start),
    }


# ---------- 2. Remix ----------


class Remix(BaseModel):
    base_place_id: str | None = None  # the place's photo vector, or its text vector when it has no photo
    base_image_preset: str | None = None  # a file in data/query_images, embedded with the vision model
    base_weight: float = Field(1.0, ge=0, le=2)
    add_text: str | None = Field(None, max_length=500)
    add_weight: float = Field(0.65, ge=0, le=2)
    subtract_text: str | None = Field(None, max_length=500)
    subtract_weight: float = Field(0.35, ge=0, le=2)  # always subtracted
    add_audio_preset: str | None = None
    audio_weight: float = Field(0.5, ge=0, le=2)
    k: int = Field(6, ge=1, le=20)
    dim: int = Field(768, ge=128, le=768)


def _photo_preset(name: str) -> str:
    file = photo_presets.get(name.removesuffix(".jpg"))
    if file is None:
        raise HTTPException(404, f"unknown photo preset {name!r}, see GET /api/vision/presets")
    return file


@router.post("/api/remix")
def remix(body: Remix):
    """v = normalize(sum of w_i * v_i) over a base (place or preset photo), words to add and subtract, and a sound.
    Places are ranked like search by photo when a photo or sound is in the mix, else like text search."""
    main = _main()
    index = main.index
    start = time.perf_counter()
    terms, media = [], False  # (weight, vector, label)
    if body.base_place_id and body.base_image_preset:
        raise HTTPException(400, "give base_place_id or base_image_preset, not both")
    if body.base_place_id:
        doc = next((d for d in index.places if d["id"] == body.base_place_id), None)
        if doc is None:
            raise HTTPException(404, f"unknown place {body.base_place_id!r}")
        image_row = next((i for i, img in enumerate(index.images) if img["id"] == doc["id"]), None)
        if image_row is not None:
            terms.append((body.base_weight, index.image_vectors[image_row], f"{doc['title']} (photo)"))
            media = True
        else:
            terms.append((body.base_weight, index.vectors[index.docs.index(doc)], doc["title"]))
    if body.base_image_preset:
        if not main.has_vision:
            raise HTTPException(501, "photo presets need PyTorch (the LiteRT container is text only)")
        file = _photo_preset(body.base_image_preset)
        terms.append((body.base_weight, main.vision().embed_images([str(QUERY_IMAGES / file)])[0], file))
        media = True
    texts = [(w, t) for w, t in ((body.add_weight, body.add_text), (-body.subtract_weight, body.subtract_text)) if t]
    if texts:
        vectors = main.embedder.embed([query(t) for _, t in texts])
        terms += [(w, v, f'"{t}"') for (w, t), v in zip(texts, vectors, strict=True)]
    if body.add_audio_preset:
        if not has_audio:
            raise HTTPException(501, "sounds need PyTorch (the LiteRT container is text only)")
        if body.add_audio_preset not in clips:
            raise HTTPException(404, f"unknown sound {body.add_audio_preset!r}, see GET /api/audio/presets")
        bundled = clip_vectors()
        vector = _centered(bundled["vectors"][body.add_audio_preset], bundled)
        terms.append((body.audio_weight, vector, f"sound:{body.add_audio_preset}"))
        media = True
    if not any(w > 0 for w, _, _ in terms):
        raise HTTPException(400, "add at least one positive term: a place, a photo preset, a text or a sound")
    vector = _normalize(sum(w * v for w, v, _ in terms))
    k = body.k + 1  # the base place would always win, it is dropped so the change shows
    if media:
        places = index.search_by_photo(vector, k=k, dim=body.dim)
    else:
        places = index.search(vector, k=k, dim=body.dim, collection="places")
    places = [(s, d) for s, d in places if d["id"] != body.base_place_id][: body.k]
    formula = " ".join(
        f"{'-' if w < 0 else '+' if i else ''} {'' if abs(w) == 1 else f'{abs(w):g}·'}{label}".strip()
        for i, (w, _, label) in enumerate(terms)
    )
    return {
        "formula": formula,
        "terms": [{"weight": w, "label": label} for w, _, label in terms],
        "dim": body.dim,
        "ms": _ms(start),
        "query_vector_3d": to_3d(vector),
        "results": [_place(s, d) for s, d in places],
        "photos": [_photo(s, i) for s, i in index.search_images(vector, k=12, dim=body.dim)],
    }


# ---------- 3. Audio ----------


@router.get("/api/audio/presets")
def audio_presets():
    return {"available": has_audio, "presets": [{**c, "url": f"/audio/{c['file']}"} for c in clips.values()]}


@router.post("/api/search/audio")
async def search_audio(
    request: Request,
    preset: str | None = Query(None, max_length=40),
    k: int = Query(6, ge=1, le=20),
    dim: int = Query(768, ge=128, le=768),
    q: str | None = Query(None, max_length=500),
    center: bool = True,
):
    """Search by sound. Send a clip as the body (WAV; MP3, OGG or WebM when ffmpeg is installed; up to 10 MB, the
    first 30 s are used) or pick a bundled one with ?preset=. Audio gets no prompt. Places are ranked by their text
    vectors and the photo strip by photo vectors. center=false skips the modality gap correction (see clip_vectors)."""
    if not has_audio:
        raise HTTPException(501, "search by sound needs PyTorch (the LiteRT container is text only)")
    main = _main()
    wave = None
    if preset:
        if preset not in clips:
            raise HTTPException(404, f"unknown sound {preset!r}, see GET /api/audio/presets")
    else:
        body = await _read_body(request, "audio")
        if not body:
            raise HTTPException(400, "send an audio file as the request body, or ?preset=")
        try:
            wave = await run_in_threadpool(decode, body)
        except ValueError as e:
            raise HTTPException(415, f"could not decode the audio: {e}") from None
    bundled = await run_in_threadpool(clip_vectors)  # loads the model on the first call
    start = time.perf_counter()
    vector = bundled["vectors"][preset] if preset else (await run_in_threadpool(_embed_audio, [wave]))[0]
    if center:
        vector = _centered(vector, bundled)
    if q and q.strip():
        vector = _normalize(vector + (await run_in_threadpool(main.embedder.embed, [query(q)]))[0])
    places = main.index.search(vector, k=k, dim=dim, collection="places")
    return {
        "mode": "audio",
        "backend": audio_model().name,
        "dim": dim,
        "ms": _ms(start),
        "clip": preset,
        "seconds": None if wave is None else round(len(wave) / 16000, 2),
        "centered": center,
        "query_vector_3d": to_3d(vector),
        "results": [_place(s, d) for s, d in places],
        "photos": [_photo(s, i) for s, i in main.index.search_images(vector, k=12, dim=dim)],
    }


# ---------- 4. Regions ----------


@router.get("/api/vision/presets")
def vision_presets():
    meta = {r["file"]: r for r in read_jsonl(DATA / "query_images.jsonl")} if photo_presets else {}
    return {
        "available": has_cv and _main().has_vision,
        "presets": [{**meta.get(f, {"file": f}), "url": f"/query_images/{f}"} for f in sorted(photo_presets.values())],
    }


@router.post("/api/vision/analyze")
async def vision_analyze(
    request: Request,
    preset: str | None = Query(None, max_length=80),
    k: int = Query(4, ge=1, le=20),
    dim: int = Query(768, ge=128, le=768),
    min_conf: float = Query(0.5, ge=0.05, le=0.99),
    max_boxes: int = Query(6, ge=1, le=6),
):
    """Find objects in a photo (body, or ?preset= a file in data/query_images), then embed the whole photo and every
    box in one batch. scene_results are places for the whole photo, each detection has its own matches. Boxes are
    [x1, y1, x2, y2] in 0..1."""
    main = _main()
    if not (has_cv and main.has_vision):
        raise HTTPException(501, "region search needs PyTorch and torchvision (the LiteRT container is text only)")
    from PIL import Image

    if preset:
        data = (QUERY_IMAGES / _photo_preset(preset)).read_bytes()
    else:
        data = await _read_body(request, "photo")
    try:
        image = Image.open(io.BytesIO(data)).convert("RGB")
    except Exception:
        raise HTTPException(400, "send a JPEG, PNG or WebP photo as the request body, or ?preset=") from None
    size = list(image.size)
    image.thumbnail((1024, 1024))
    find, model = await run_in_threadpool(detector), await run_in_threadpool(main.vision)
    start = time.perf_counter()
    found = await run_in_threadpool(find, image, min_conf, max_boxes)
    detect_ms = _ms(start)
    vectors = await run_in_threadpool(model.embed_images, [image, *(crop(image, d["box"]) for d in found)])
    index = main.index
    detections = [
        {
            "id": f"det_{i}",
            **d,
            "color": COLORS[i % len(COLORS)],
            "matches": [_place(s, doc) for s, doc in index.search_by_photo(v, k=k, dim=dim)],
            "photos": [_photo(s, img) for s, img in index.search_images(v, k=3, dim=dim)],
        }
        for i, (d, v) in enumerate(zip(found, vectors[1:], strict=True))
    ]
    return {
        "mode": "vision_analyze",
        "detector": find.name,
        "backend": model.name,
        "dim": dim,
        "ms": _ms(start),
        "detect_ms": detect_ms,
        "image_size": size,
        "preset": preset,
        "scene_results": [_place(s, d) for s, d in index.search_by_photo(vectors[0], k=k, dim=dim)],
        "photos": [_photo(s, i) for s, i in index.search_images(vectors[0], k=12, dim=dim)],
        "detections": detections,
    }
