# scripts

Helpers that build things around the workshop. None of them are needed to follow the workshop itself.
Run them from the repository root.

| Folder | Script | What it does |
|---|---|---|
| `draw/` | `make_skyline.py` | draws the pixel-art Istanbul skyline (SVG) for the app and the docs |
| `data/` | `fetch_images.py` | downloads place photos from Wikimedia Commons, with license and credits |
| `data/` | `fetch_query_images.py` | downloads a second photo of some places, used as image-search queries |
| `data/` | `check_photos.py` | finds wrong labels, near duplicates and odd ones out in the photos, using the index |
| `docs/` | `build_docs.py` | builds the English and Turkish docs, optionally with the browser demo |
| `demo/` | `run.sh` | starts each talk demo by name, and checks them all with `check` |
| `demo/` | `nerede_in_one_file.py` | the whole talk in one runnable file, in 9 blocks (`--photo`, `--audio` for more) |

```bash
uv run scripts/draw/make_skyline.py
uv run scripts/data/fetch_images.py
uv run scripts/data/fetch_query_images.py
uv run scripts/data/check_photos.py
uv run --group docs scripts/docs/build_docs.py --with-demo --serve
```

## Talk demos

`demo/run.sh` starts one demo by name, so nothing has to be typed from memory on stage. Run `setup` once while
online. After that everything loads from the Hugging Face cache (`HF_HUB_OFFLINE=1` is set for you).

```bash
scripts/demo/run.sh setup        # once, downloads the models
scripts/demo/run.sh check        # about 2 minutes, prints ok or FAIL for every demo
scripts/demo/run.sh search       # or: embeddings, index, measure, router, runtimes, photos
scripts/demo/run.sh litert       # the web app on :8000, `app` uses PyTorch instead
scripts/demo/run.sh browser      # the static demo on :8001
```

Run it without a name to see the full list. `check` builds the site for the browser demo but does not run the model
there, because the page loads transformers.js and the model from the internet. For that, serve the site and run
`node bench/browser_test.mjs http://127.0.0.1:8001/demo/`.
