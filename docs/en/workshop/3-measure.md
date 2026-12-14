# 3. Measure, don't guess

"It looks good" is not a metric. `data/eval_queries.jsonl` has 72 questions, each with the id of the
document that should come first. Most are **cross-lingual**: a Turkish question for an English document,
or the other way round.

```bash
uv run workshop/04_matryoshka_eval.py
# torch index, LiteRT queries
uv run workshop/04_matryoshka_eval.py --query-backend litert
```

```text
index: torch:cpu   queries: torch:cpu   n=72

  dim  recall@1  recall@3    MRR  bytes/vec   1M docs
  768      0.83      0.97  0.902       3072    2.86GB
  512      0.81      0.99  0.885       2048    1.91GB
  256      0.78      0.97  0.872       1024    0.95GB
  128      0.72      0.86  0.803        512    0.48GB
```

- **recall@1**: how often the right answer is first. **recall@3**: in the top three.
- **MRR**: mean reciprocal rank, 1.0 means always first, 0.5 means usually second.
- The eval runs on the 147-document guide (`places`, `devfest`, `devfest2025`, `gemma`). The DevFest talk program
  is a separate collection (`talks`), so it is left out of these numbers.

## Matryoshka: smaller vectors, almost the same answers

EmbeddingGemma 2 is trained so that the **first** 512, 256 or 128 numbers of a vector are already a good
embedding. Keep the start, then re-normalize:

```python
def truncate(v, dim):
    v = v[..., :dim]
    # skipping this quietly hurts ranking
    return v / np.linalg.norm(v, axis=-1, keepdims=True)
```

Queries and documents must use the **same** size. At 256d, recall@3 is still 0.97, the same as at 768d, with a third of the storage.
128d is a 6x saving, but the drop is visible. That is why you measure on your own data.

## Read the misses

The script prints every question it got wrong at 768d. They are the most interesting part:

```text
miss at 768d: "Mimar Sinan'ın en ünlü camisi" -> semsi-pasa (expected suleymaniye)
miss at 768d: 'when is the conference this year' -> devfest-2025-stats (expected devfest-ne-zaman)
```

Şemsi Paşa is also a Sinan mosque, and "this year" is hard to match when two documents both talk about a year.
Often the fix is in the data (a clearer document) rather than in the model.

## One-word queries

The script ends with a second test: 24 one-word queries such as "tatlı", "müze" or "tickets", each with the set of
entries that count as right. It reports how many of the top 5 are relevant, with plain vector search and with the
hybrid boosts from [step 4](4-router.md#hybrid):

```text
one-word queries, precision@5, n=24
  dim  vector  hybrid
  768    0.68    0.83
  256    0.69    0.80
```

## Try it

- [ ] Write five questions of your own into `data/eval_queries.jsonl`. Which ones fail?
- [ ] Improve one document so that a miss becomes a hit. Rebuild and rerun.
