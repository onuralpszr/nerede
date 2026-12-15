"""Export a 3D PCA projection of EmbeddingGemma 2 vectors for the interactive talk deck.

Reads app/static/index.json (256d real vectors) and writes talk/data/galaxy_3d.json with both geographic Istanbul
coordinates and 3D semantic coordinates for the guide: 147 docs + 107 photos. The DevFest talk program ("talks") is
left out, the deck searches it on its own screen.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
INDEX_JSON = ROOT / "app" / "static" / "index.json"
OUT_JSON = ROOT / "talk" / "data" / "galaxy_3d.json"

# Centered around the Bosphorus near Galata / Kabatas / Uskudar
BOSPHORUS_LAT = 41.035
BOSPHORUS_LON = 29.005


def geo_to_3d(doc: dict, idx: int) -> list[float]:
    lat = doc.get("lat")
    lon = doc.get("lon")
    if lat is not None and lon is not None:
        # Clamp extreme outliers smoothly so the whole city stays vivid on screen
        x = max(-1.15, min(1.15, (lon - BOSPHORUS_LON) * 6.2))
        z = max(-1.05, min(1.05, -(lat - BOSPHORUS_LAT) * 8.0))
        y = -0.18 + 0.04 * math.sin(idx * 1.7)
        return [round(x, 4), round(y, 4), round(z, 4)]

    # Entries without fixed lat/lon (city-wide foods, DevFest, Gemma) form a colorful halo above the city
    collection = doc.get("collection", "places")
    angle = (idx * 2.39996) % (2 * math.pi)
    if collection == "gemma":
        r, y = 0.62, 0.56
    elif collection in ("devfest", "devfest2025"):
        r, y = 0.42, 0.34
    else:
        r, y = 0.88, 0.14
    return [round(r * math.cos(angle), 4), round(y, 4), round(r * math.sin(angle), 4)]


def main() -> None:
    raw = json.loads(INDEX_JSON.read_text(encoding="utf-8"))
    keep = [i for i, d in enumerate(raw["docs"]) if d.get("collection") != "talks"]
    docs = [raw["docs"][i] for i in keep]
    doc_vecs = np.asarray(raw["vectors"], dtype=np.float32)[keep]
    images = raw.get("images", [])
    img_vecs = np.asarray(raw.get("image_vectors", []), dtype=np.float32)

    # L2 normalize defensively
    doc_vecs = doc_vecs / np.linalg.norm(doc_vecs, axis=1, keepdims=True)
    if len(img_vecs):
        img_vecs = img_vecs / np.linalg.norm(img_vecs, axis=1, keepdims=True)
        all_vecs = np.vstack([doc_vecs, img_vecs])
    else:
        all_vecs = doc_vecs

    # PCA via SVD on centered vectors
    mean = all_vecs.mean(axis=0, keepdims=True)
    centered = all_vecs - mean
    _, _, vt = np.linalg.svd(centered, full_matrices=False)
    proj = centered @ vt[:3].T

    # Normalize each axis nicely into [-1, 1]
    scale = np.percentile(np.abs(proj), 98, axis=0)
    scale = np.where(scale < 1e-6, 1.0, scale)
    proj = np.clip(proj / scale, -1.25, 1.25)

    doc_proj = proj[: len(docs)]
    img_proj = proj[len(docs) :] if len(images) else np.zeros((0, 3), dtype=np.float32)

    # Precompute doc-doc similarity matrix for nearest neighbor highlights
    sim_matrix = doc_vecs @ doc_vecs.T
    doc_by_id = {d["id"]: i for i, d in enumerate(docs)}

    out_docs = []
    for i, d in enumerate(docs):
        sims = sim_matrix[i].copy()
        sims[i] = -2.0
        top_idx = np.argsort(-sims)[:3]
        neighbors = [
            {
                "id": docs[j]["id"],
                "title": docs[j]["title"],
                "lang": docs[j].get("lang", "en"),
                "score": round(float(sims[j]), 3),
            }
            for j in top_idx
        ]
        out_docs.append(
            {
                "id": d["id"],
                "title": d["title"],
                "district": d.get("district", ""),
                "category": d.get("category", d.get("collection", "places")),
                "collection": d.get("collection", "places"),
                "lang": d.get("lang", "en"),
                "snippet": d["text"][:135] + ("..." if len(d["text"]) > 135 else ""),
                "map": geo_to_3d(d, i),
                "sem": [round(float(v), 4) for v in doc_proj[i]],
                "neighbors": neighbors,
            }
        )

    out_images = []
    for i, img in enumerate(images):
        parent_idx = doc_by_id.get(img["id"])
        parent_map = out_docs[parent_idx]["map"] if parent_idx is not None else [0.0, 0.25, 0.0]
        # Photos float slightly above their landmark on the map, and move to their real image embedding in semantic space
        img_map = [round(parent_map[0] + 0.03, 4), round(parent_map[1] + 0.14, 4), round(parent_map[2] - 0.03, 4)]
        out_images.append(
            {
                "id": img["id"],
                "title": img.get("title", img["id"]),
                "file": img["file"],
                "map": img_map,
                "sem": [round(float(v), 4) for v in img_proj[i]],
            }
        )

    # Curated real pairs from the dataset for the Musical Cosine Sandbox (Slide 3)
    pair_specs = [
        ("balik-ekmek", "simit", "Balık Ekmek", "Simit", "Street food neighbors"),
        ("vapur", "istiklal-tramvayi", "Şehir Hatları Vapuru", "İstiklal Tramvayı", "Classic Istanbul rides"),
        ("ayasofya", "sultanahmet-camii", "Ayasofya (TR)", "Blue Mosque (EN)", "Cross-lingual landmarks"),
        ("galata-kulesi", "kiz-kulesi", "Galata Kulesi", "Kız Kulesi", "Iconic towers"),
        ("balik-ekmek", "topkapi", "Balık Ekmek", "Topkapı Palace", "Different worlds"),
        ("meyhane", "yerebatan", "Meyhane Kültürü", "Yerebatan Sarnıcı", "Nightlife vs ancient cistern"),
    ]
    pairs = []
    for a_id, b_id, label_a, label_b, note in pair_specs:
        if a_id in doc_by_id and b_id in doc_by_id:
            score = float(sim_matrix[doc_by_id[a_id], doc_by_id[b_id]])
            angle = math.degrees(math.acos(max(-1.0, min(1.0, score))))
            pairs.append(
                {
                    "a": label_a,
                    "b": label_b,
                    "a_id": a_id,
                    "b_id": b_id,
                    "score": round(score, 3),
                    "angle_deg": round(angle, 1),
                    "note": note,
                }
            )

    payload = {
        "model": raw.get("model", "google/embeddinggemma-2"),
        "dim": raw.get("dim", 256),
        "docs": out_docs,
        "images": out_images,
        "pairs": pairs,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {OUT_JSON} ({len(out_docs)} docs, {len(out_images)} photos, {len(pairs)} pairs)")
    for p in pairs:
        print(f"  {p['a']} vs {p['b']}: cos={p['score']} ({p['angle_deg']} deg)")


if __name__ == "__main__":
    main()
