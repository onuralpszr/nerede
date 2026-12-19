"""Check the photo set with its own embeddings, the way you would before sending images to annotators.

Uses the vectors already in index/istanbul.npz, so no model is needed:

    uv run scripts/data/check_photos.py

1. Wrong labels: each photo is compared with every caption. If its own caption ranks low, the photo or the label is off.
2. Near duplicates: photo pairs with a very high cosine show the same view twice.
3. Odd ones out: photos with the lowest mean similarity to the rest look like nothing else in the set.
"""

from __future__ import annotations

import numpy as np

from nerede.index import Index


def main(top: int = 5, duplicate_at: float = 0.9) -> None:
    index = Index.load()
    docs = {d["id"]: i for i, d in enumerate(index.docs)}
    images = index.images
    photo_vs_caption = index.image_vectors @ index.vectors.T

    rows = []
    for k, img in enumerate(images):
        own = docs.get(img["id"])
        if own is None:
            continue
        score = photo_vs_caption[k, own]
        rank = int((photo_vs_caption[k] > score).sum()) + 1
        best = index.docs[int(photo_vs_caption[k].argmax())]["id"]
        rows.append((rank, float(score), img["id"], best))
    rows.sort(reverse=True)
    first = sum(r[0] == 1 for r in rows)
    top3 = sum(r[0] <= 3 for r in rows)
    print(f"{first} of {len(rows)} photos rank their own caption first, {top3} are in the top 3 of {len(index.docs)}")
    print("\nWrong label? Own caption ranks low:")
    for rank, score, pid, best in rows[:top]:
        print(f"  rank {rank:>3}  cos {score:.3f}  {pid:<22} looks most like {best}")

    sim = index.image_vectors @ index.image_vectors.T
    np.fill_diagonal(sim, -1)
    pairs = sorted(
        {(min(i, j), max(i, j)) for i in range(len(images)) for j in [int(sim[i].argmax())]},
        key=lambda p: -sim[p],
    )
    print(f"\nNear duplicates (cos >= {duplicate_at}):")
    for i, j in pairs:
        if sim[i, j] < duplicate_at:
            break
        print(f"  cos {sim[i, j]:.3f}  {images[i]['id']} ~ {images[j]['id']}")

    mean = sim.clip(min=0).sum(axis=1) / (len(images) - 1)
    print("\nOdd ones out (lowest mean cos to the rest):")
    for i in np.argsort(mean)[:top]:
        print(f"  {mean[i]:.3f}  {images[i]['id']}")


if __name__ == "__main__":
    main()
