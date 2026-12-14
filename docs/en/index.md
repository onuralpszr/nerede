---
title: Home
hide:
  - navigation
  - toc
---

<div class="nd-hero" markdown>
<div class="nd-brand"><span class="nd-brace">{</span><div class="nd-mid"><h1>Nerede<span>?</span></h1><div class="nd-pill">İstanbul</div></div><span class="nd-brace">}</span></div>
<div class="nd-time"><span><i></i><i></i><i></i></span><b></b><em>2026</em></div>

**Build and ship a Turkish-English semantic search with EmbeddingGemma 2.**
A hands-on workshop proposal for GDG DevFest İstanbul 2026 · 19 December · Wyndham Grand İstanbul Levent

[Try the live demo](../demo/){ .md-button .md-button--primary } [Start the workshop](workshop/index.md){ .md-button }

<img class="nd-skyline" src="assets/images/skyline.svg" alt="Pixel-art Istanbul skyline">
</div>

Ask *"nerede balık ekmek yenir?"*, *"when is DevFest?"* or *"how big is the model?"* and get answers from
three small collections, matched by meaning rather than keywords: **Istanbul places** (with photos), **DevFest İstanbul 2026**
and **EmbeddingGemma 2** itself. Turkish questions find English answers, and English questions find Turkish ones.
A separate **talks** collection holds today's 22 DevFest talks from [devfest.istanbul/speakers](https://devfest.istanbul/speakers).

<div class="grid cards" markdown>

-   :material-language-python:{ .lg } **Python first**

    ---

    Embed, index, evaluate and route with `sentence-transformers` in a few dozen lines.

    [:octicons-arrow-right-24: Workshop](workshop/index.md)

-   :material-cellphone-link:{ .lg } **LiteRT**

    ---

    The same model as a 165 MB int4 file. No PyTorch, loads in 0.3 s, and the container starts in about a second.

    [:octicons-arrow-right-24: Runtimes](workshop/5-runtimes.md)

-   :material-web:{ .lg } **In the browser**

    ---

    transformers.js on WebGPU. The query never leaves the device, and the whole demo can be hosted for free as static files.

    [:octicons-arrow-right-24: Ship it](workshop/6-ship.md)

-   :material-image-search:{ .lg } **Photos too**

    ---

    Photos and text share one vector space: index Istanbul photos once, then search them with plain words.

    [:octicons-arrow-right-24: Photo search](workshop/7-photos.md)

</div>

## Quick start

You only need [uv](https://docs.astral.sh/uv/getting-started/installation/), it installs Python for you. Details in [Setup](setup.md).

```bash
git clone https://github.com/onuralpszr/nerede && cd nerede
# downloads the models, run it at home
uv run workshop/00_setup_check.py
# embeds 169 docs, keeps the shipped photo vectors
uv run workshop/02_build_index.py --no-images
NEREDE_BACKEND=litert uv run uvicorn app.main:app
```

On Windows PowerShell, set the variable first: `$env:NEREDE_BACKEND = "litert"`, then `uv run uvicorn app.main:app` ([details](setup.md#windows)).

Open <http://127.0.0.1:8000> and switch between **Server** and **Browser** mode.

!!! tip "No laptop power, no credit card?"
    Everything in this workshop runs for free: on any laptop CPU, in the [Colab notebook](colab.md),
    or as a static site on GitHub Pages. See [Free options](free.md).

## One model, three runtimes

```mermaid
flowchart LR
    D[data/*.jsonl<br/>+ photos] -->|PyTorch, step 2| I[(index<br/>768d vectors)]
    I --> S[FastAPI + LiteRT<br/>container]
    I -->|256d export| W[index.json]
    W --> B[Browser<br/>transformers.js]
    I --> C[CLI and notebooks]
```

The index is built once with PyTorch. LiteRT searches it on the server and transformers.js searches it in the browser.
This works because the three runtimes produce **the same vectors**. Across runtimes the cosine similarity is 0.98 to 0.99
and recall does not change.

## Agenda (60 minutes)

Run `uv run workshop/00_setup_check.py` at home first: the models are about 1.7 GB, too much for venue Wi-Fi.
Parts 5 and 7 are short speaker demos, so run them later at your own pace.

| Time | Part | You will |
|---|---|---|
| 0:00 | [Intro](embeddinggemma.md) | Learn what embeddings are and what is new in EmbeddingGemma 2 |
| 0:05 | [1. Embeddings](workshop/1-embeddings.md) | Embed sentences, use task prompts, search across languages |
| 0:13 | [2. Index and search](workshop/2-search.md) | Build a vector index of places, DevFest facts and model docs |
| 0:23 | [3. Measure](workshop/3-measure.md) | Evaluate recall at 768, 512, 256 and 128 dimensions |
| 0:30 | [4. Router](workshop/4-router.md) | Classify questions with no training data, fix one-word queries |
| 0:37 | [5. Runtimes](workshop/5-runtimes.md) | Demo: PyTorch, LiteRT and OpenVINO on CPU and GPU |
| 0:42 | [6. Ship it](workshop/6-ship.md) | Run the API and UI, build a container, publish for free |
| 0:52 | [7. Photos](workshop/7-photos.md) | Demo: search photos with words, and places with a photo |
| 0:57 | [Wrap-up](free.md) | Questions and what to try next |
