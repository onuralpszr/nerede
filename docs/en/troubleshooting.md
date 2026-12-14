# Troubleshooting

??? question "A one-word query like `tatlı` or `dessert` returns odd results"
    A single word carries little meaning, so every food entry scores about the same (0.70 to 0.73) and the order
    is close to random. Hybrid search (router intent plus keywords) is on by default for one- and two-word queries and
    lifts precision@5 from 0.68 to 0.86, see [Router + keywords](workshop/4-router.md#hybrid). A full sentence still
    works better: "sütlü tatlı" or "where can I eat baklava" separate much better than "tatlı". It also helps when a
    document names what it is, for example a dessert entry that says "tatlı" or "dessert".

??? question "`uv run` downloads 5 GB of CUDA libraries"
    Default PyTorch on Linux is the CUDA build. This project makes the CPU build the default through the `cpu`
    dependency group. If you passed `--no-default-groups`, you get the CUDA build on purpose. See [Setup](setup.md).

??? question "`ValueError: Found 1 <|image|> tokens in the text but no images were passed`"
    A text contains a literal `<|image|>`, `<|video|>` or `<|audio|>` while the vision or audio encoder is loaded.
    Those are media placeholders. Escape them before embedding plain text, as `nerede/prompts.py` does.

??? question "Scores look fine but ranking is worse at 256d or 128d"
    Re-normalize after truncating a Matryoshka vector, and use the same size for queries and documents.

??? question "The task prefixes in the LiteRT docs look different"
    The LiteRT-LM page lists `task: search query | text:`, while the model card uses `task: search result | query:` and
    `title: … | text: …`. This workshop uses the model card format on every runtime, and the eval confirms it works with LiteRT.

??? question "OpenVINO: `Path '…onnx_data' … is outside the base directory`"
    OpenVINO refuses ONNX external data that is a symlink, which is how the Hugging Face cache stores it.
    Download with `hf download … --local-dir`, or convert from PyTorch like `OpenVINOEmbedder` does.

??? question "OpenVINO gives wrong vectors for the onnx-community ONNX file"
    On the speaker laptop, reading `model_fp16.onnx` directly in OpenVINO gave vectors far from PyTorch (cosine 0.6 to 0.8)
    while onnxruntime was fine. Converting from PyTorch gives exact results, so that is what `OpenVINOEmbedder` does.

??? question "`split_with_sizes` error when indexing photos on XPU"
    torch 2.15 XPU returns wrong values for `max(dim=...)` on int64 tensors, which breaks the vision pooler on
    some photos. `nerede.embedders.TorchEmbedder` works around it on XPU. If you call sentence-transformers directly,
    build photos on CPU or copy `_fix_xpu_vision_pooling` from `nerede/embedders.py`.

??? question "`curl localhost:8080` resets with rootless podman"
    `localhost` may resolve to IPv6 `::1`, which rootless podman does not forward. Use `127.0.0.1`.

??? question "Browser mode is slow or does not start"
    The first run downloads about 207 MB with WebGPU (the 175 MB model plus the tokenizer). Without WebGPU (check
    `chrome://gpu`) the page uses WASM with the fp16 model, about 575 MB in total, because the q4 and q8 files use `GatherBlockQuantized`, which the WASM backend lacks
    (`Could not find an implementation for GatherBlockQuantized`). On WebGPU, keep each batch under about 2,700 tokens.
    Browsers only allow WebGPU and the download cache on `https` or `localhost`. A page opened as `http://<LAN IP>`
    falls back to WASM and downloads the model again on every visit, so share an `https` link or use Server mode.
    On phones the page asks before it downloads and shows the size.

??? question "LiteRT prints lots of log lines"
    `LiteRTEmbedder` sets the log level to ERROR. In your own code, call
    `litert_lm.set_min_log_severity(litert_lm.LogSeverity.ERROR)` before creating the engine.
