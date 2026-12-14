"""Record real answers for every demo in the stage talk, so the deck can show them when no server is running.

Start the app first (torch backend, so sound and photo demos work), then run this against it:

    uv run uvicorn app.main:app
    uv run scripts/data/export_talk_cache.py                 # --url http://127.0.0.1:8000 --out talk/data/live.json

Writes one compact JSON file. The "measured" section is copied from the docs, not measured here.
"""

import argparse
import json
import subprocess
import urllib.parse
import urllib.request
from datetime import UTC, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TALKS = ROOT / "data" / "devfest_talks.jsonl"
K = 4

PAIRS = [  # Slide "Why normalize?": the pairs the deck lists, plus the opening hook
    ("Galata Kulesi", "Kız Kulesi"),
    ("Balık ekmek", "Simit"),
    ("Ayasofya", "Sultan Ahmed Mosque (Blue Mosque)"),
    ("Balık ekmek", "Topkapı Palace"),
    ("Meyhane kültürü", "Yerebatan Sarnıcı"),
    ("nerede balık ekmek yenir?", "best fish sandwich near the bridge"),
]
HOOK = ("nerede balık ekmek yenir?", "best fish sandwich near the bridge")
ROUTER = {"tatli": "tatlı", "muze": "müze", "vapur": "vapur", "devfest": "devfest"}  # deck key -> query
VISION_PRESETS = ["kediler", "simit", "cay", "galata-kulesi"]  # new photos, not in the index
VISION_INDEX_PHOTOS = ["galata-kulesi", "balik-ekmek", "balat", "cihangir"]  # the photos the deck shows
REMIX = {
    "galata+night": {"base_place_id": "galata-kulesi", "add_text": "gece"},
    "galata+coffee": {"base_place_id": "galata-kulesi", "add_text": "kahve"},
    "ferry+music": {"base_place_id": "bogaz-turu", "add_audio_preset": "fasil"},
    "bazaar+rain": {"base_place_id": "kapalicarsi", "add_text": "yağmur"},
}
# Screen "Ask DevFest": suggestion chips, searched in the talk program only (the "talks" collection)
ASK = [
    "ajanlar hakkında konuşmalar",
    "Flutter talk",
    "RAG ve vektör arama",
    "TPU ile fine-tuning",
    "cost of running LLMs",
    "kodlama benchmark",
]
TALK_FIELDS = ("id", "title", "speaker", "company", "track", "spoken", "lang", "source")
# Not in the deck yet: presets that give clearly good real results, picked by trying them against the server.
SUGGESTED = {
    "router": {"vapur-turu": "vapur turu", "kahvalti": "kahvaltı", "bilet": "bilet", "manzara": "manzara"},
    "vision": ["kunefe", "baklava", "doner", "lokum", "turk-kahvesi"],
    "remix": {
        "galata+cami": {"base_place_id": "galata-kulesi", "add_text": "cami", "add_weight": 1.0},
        "ferry+tren": {"base_place_id": "bogaz-turu", "add_text": "tren", "add_weight": 1.0},
        "balik+tatli": {"base_place_id": "balik-ekmek", "add_text": "tatlı", "add_weight": 1.0},
        "bazaar+tatli": {"base_place_id": "kapalicarsi", "add_text": "tatlı", "add_weight": 1.0},
    },
}
MEASURED = {  # copied from the docs, with the file each value comes from
    "docs/en/workshop/3-measure.md": {
        "eval": "72 questions, mostly cross-lingual, over 147 documents",
        "recall": {
            "768": {"recall@1": 0.83, "recall@3": 0.97, "mrr": 0.902, "bytes_per_vec": 3072},
            "512": {"recall@1": 0.81, "recall@3": 0.99, "mrr": 0.885, "bytes_per_vec": 2048},
            "256": {"recall@1": 0.78, "recall@3": 0.97, "mrr": 0.872, "bytes_per_vec": 1024},
            "128": {"recall@1": 0.72, "recall@3": 0.86, "mrr": 0.803, "bytes_per_vec": 512},
        },
        "one_word_precision@5": {"768": {"vector": 0.68, "hybrid": 0.83}, "256": {"vector": 0.69, "hybrid": 0.80}},
    },
    "docs/en/benchmarks.md": {
        "hardware": "Intel Core Ultra X7 358H, Arc B390 iGPU, 32 GB RAM",
        "ms_per_query": {
            "PyTorch CPU (bf16)": 23,
            "PyTorch XPU": 43,
            "LiteRT CPU (int4, 165 MB)": 40,
            "LiteRT GPU": 17,
            "OpenVINO GPU": 6.6,
            "Browser WebGPU q4": 160,
            "Browser WebGPU fp16": 31,
        },
        "cosine_vs_pytorch": {"LiteRT CPU": 0.988, "LiteRT GPU": 0.985, "Browser q4": 0.98, "Browser fp16": 1.0},
        "photo_indexing_100": {"CPU s": 257, "XPU s": 16},
        "serving": {"image": "~575 MB", "cold_start": "~1.1 s", "ram": "~200 MB", "request_ms": 80},
    },
}


def call(url: str, path: str, params: dict | None = None, body: bytes | dict | None = None, post: bool = False):
    full = url + path + ("?" + urllib.parse.urlencode(params) if params else "")
    headers = {}
    if isinstance(body, dict):
        body, headers = json.dumps(body).encode(), {"Content-Type": "application/json"}
    method = "POST" if post or body is not None else "GET"
    req = urllib.request.Request(full, data=body, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.load(r)


def place(hit: dict) -> dict:
    keep = {k: hit[k] for k in ("id", "title", "district", "category", "collection") if hit.get(k)}
    if len(hit.get("text", "")) <= 160 and hit.get("text"):
        keep["text"] = hit["text"]
    if hit.get("photo"):
        keep["photo"] = hit["photo"]["file"]
    return {**keep, "score": round(hit["score"], 3)}


def talk(hit: dict) -> dict:
    return {k: hit[k] for k in TALK_FIELDS if hit.get(k)} | {"score": round(hit["score"], 3)}


def photo(hit: dict) -> dict:
    return {"id": hit["id"], "file": hit["file"], "score": round(hit["score"], 3)}


def hits(response: dict, key: str = "results") -> list[dict]:
    return [place(h) for h in response[key][:K]]


def photos(response: dict) -> list[dict]:
    return [photo(h) for h in response.get("photos", [])[:K]]


def vision(response: dict, source: str) -> dict:
    return {
        "source": source,
        "image_size": response["image_size"],
        "ms": response["ms"],
        "scene": hits(response, "scene_results"),
        "detections": [
            {k: d[k] for k in ("id", "label", "label_tr", "confidence", "box", "color")}
            | {"matches": hits(d, "matches")}
            for d in response["detections"]
        ],
    }


def read_jsonl(path: Path) -> list[dict]:
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]


def git_commit() -> str:
    out = subprocess.run(["git", "describe", "--always", "--dirty"], cwd=ROOT, capture_output=True, text=True)
    return out.stdout.strip() or "unknown"


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--url", default="http://127.0.0.1:8000")
    ap.add_argument("--out", type=Path, default=ROOT / "talk" / "data" / "live.json")
    args = ap.parse_args()
    url = args.url.rstrip("/")

    health = call(url, "/api/health")
    out = {
        "meta": {
            "backend": health["backend"],
            "index": health["index"],
            "audio": health.get("audio"),
            "cv": health.get("cv"),
            "date": datetime.now(UTC).isoformat(timespec="seconds"),
            "commit": git_commit(),
            "k": K,
        }
    }
    print("similarity")
    out["similarity"] = [
        {k: r[k] for k in ("a", "b", "angle_deg", "task")} | {"score": round(r["score"], 3)}
        for r in (call(url, "/api/similarity", body={"a": a, "b": b}) for a, b in PAIRS)
    ]
    a, b = HOOK
    shared = set(a.lower().strip("?").split()) & set(b.lower().split())
    out["hook"] = {
        "a": a,
        "b": b,
        "shared_words": sorted(shared),
        "similarity": next(p["score"] for p in out["similarity"] if (p["a"], p["b"]) == HOOK),
        "search": {q: hits(call(url, "/api/search", {"q": q, "k": K})) for q in HOOK},
    }
    print("router")
    out["router"] = {}
    for key, q in {**ROUTER, **SUGGESTED["router"]}.items():
        hybrid = call(url, "/api/search", {"q": q, "k": K, "mode": "hybrid"})
        vector = call(url, "/api/search", {"q": q, "k": K, "mode": "vector"})
        out["router"][key] = {"query": q, "intent": hybrid["intent"], "hybrid": hits(hybrid), "vector": hits(vector)}
    if health.get("audio"):
        print("audio")
        presets = call(url, "/api/audio/presets")["presets"]
        out["audio"] = {}
        for p in presets:
            r = call(url, "/api/search/audio", {"preset": p["id"], "k": K}, post=True)
            info = {k: p[k] for k in ("label", "label_tr", "url", "license", "author", "source")}
            out["audio"][p["id"]] = info | {"centered": r["centered"], "results": hits(r), "photos": photos(r)}
    if health.get("cv"):
        print("vision")
        out["vision"] = {}
        for name in VISION_PRESETS + SUGGESTED["vision"]:
            r = call(url, "/api/vision/analyze", {"preset": name, "k": K}, post=True)
            out["vision"][name] = vision(r, f"data/query_images/{name}.jpg (not in the index)")
        for name in VISION_INDEX_PHOTOS:
            data = (ROOT / "data" / "images" / f"{name}.jpg").read_bytes()
            r = call(url, "/api/vision/analyze", {"k": K}, body=data)
            out["vision"][f"index:{name}"] = vision(r, f"data/images/{name}.jpg (in the index, so it finds itself)")
    print("remix")
    out["remix"] = {}
    for key, body in {**REMIX, **SUGGESTED["remix"]}.items():
        if "add_audio_preset" in body and not health.get("audio"):
            continue
        r = call(url, "/api/remix", body={**body, "k": K})
        out["remix"][key] = {"request": body, "formula": r["formula"], "results": hits(r), "photos": photos(r)}
    print("ask")
    out["ask"] = {
        "queries": {},
        # every talk with its text, so the deck can still match a typed question by keywords without a server
        "talks": [{k: t[k] for k in (*TALK_FIELDS, "text") if t.get(k)} for t in read_jsonl(TALKS)],
    }
    for q in ASK:
        r = call(url, "/api/search", {"q": q, "k": K, "collection": "talks"})
        out["ask"]["queries"][q] = {"intent": r["intent"], "results": [talk(h) for h in r["results"]]}
    out["suggested"] = {kind: list(names) for kind, names in SUGGESTED.items()}  # keys of the entries above
    out["measured"] = MEASURED

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {args.out} ({args.out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
