# Nerede? 30-Minute 3D Walking Talk Design (Round 2)

**Working title:** *Walk Across Istanbul's Meaning Space: One 768D Map for Words, Photos, and Music*
**Event:** GDG DevFest Istanbul 2026 (Wyndham Grand Istanbul Levent, 19 December 2026)
**Format:** 30-minute continuous 3D walking presentation (not a classic static slide deck)
**Worktree:** `/home/onuralp/Github/nerede-talk` (local branch `talk-design`, 100% offline-ready)

---

## 1. Creative Direction (Original Modern GDG x DevFest Istanbul 2026)

Instead of generic dark neon slides or AI-looking illustrations, the entire presentation is a **continuous, sunlit-to-sunset-to-twilight 3D architectural walk across Istanbul**, powered locally by Three.js (`talk/vendor/three.module.js`) with zero external network calls.

### Core Visual Pillars

1. **Walking in 3D Through Istanbul.** Pressing Next (or using the bottom Istanbul Metro Line rail) physically glides the 3D camera with a subtle walking cadence from Eminönü Pier across Galata Bridge, up into the Unit Hypersphere, above the Bosphorus for the real 253-node vector morph, through the GDG Prompt Gates, aboard the white Istanbul ferry, into Balat and Cihangir, past the Golden Horn sunset pier, through the twilight Matryoshka glass towers, around the Hybrid Roundabout, across the Bosphorus Suspension Bridge, and into the DevFest 2026 GDG Pavilion. The speaker can also drag to look around or hold `W A S D` to walk freely at any stop, and press `H` to hide the card for a pure 3D cinema view.
2. **Original Tactile Poster Identity.** Grounded in modern Google Developer Groups colors (`#4285F4` Blue, `#EA4335` Red, `#FBBC04` Yellow, `#34A853` Green) blended directly with the DevFest Istanbul 2026 poster palette (`#F8F7F3` warm limestone paper, `#14213D` deep navy ink, `#63C5F2` sky braces, `#2B7BD6` Bosphorus sea, `#F2C14E` warm gold). Clean floating cards occupy only the left strip so more than 70% of the viewport stays open to the living 3D city.
3. **Real Photography, Real Vectors, Real Depth.** Computer vision demos use genuine Wikimedia Commons Istanbul photos already in `data/images/`. The 3D galaxy uses real 256d EmbeddingGemma 2 vectors from `app/static/index.json` projected into 3D. Every stop teaches a concrete technical mechanism (attention + pooling, why L2-normalization turns cosine into a dot product, asymmetric task prefixes, 25 tokens/sec audio encoding, 280-token vision patches, Matryoshka re-normalization, and short-query failure modes).
4. **Live Musical Storytelling.** Web Audio synthesis turns cosine angles into audible musical consonance, turns Matryoshka dimensions (768d down to 128d) into removable harmonic layers, and triggers expanding 3D sound rings across the Bosphorus water from the moving ferry.

---

## 2. The 12-Stop 30-Minute Walking Route

| Stop | Time | 3D Landmark & Lighting | Core Depth Concept | Live 3D & Interactive Beat |
| :--- | :--- | :--- | :--- | :--- |
| **01** | 00:00 | Eminönü Pier (Morning) | Why literal keyword search fails across languages | Simit cart + street cat on pier, Bosphorus Overture, Keyword vs Meaning flip |
| **02** | 02:30 | Galata Bridge (Morning) | Tokenization, self-attention context shift, and mean pooling | 5 floating 3D token cubes linked by glowing attention arches over the water |
| **03** | 05:30 | 3D Unit Hypersphere (Morning) | Why L2-normalization makes `cos(theta) = a · b` | Rotating translucent 3D unit sphere with live vector arrows + Musical Harmony chords |
| **04** | 08:30 | Aerial Bosphorus (Daylight) | Shared multilingual + multimodal semantic clusters | Real 147 docs + 106 photos morphing in 3D from `lat/lon` to EmbeddingGemma 2 PCA clusters |
| **05** | 12:00 | GDG Prompt Gates (Daylight) | Asymmetric retrieval: Query vs Document prefix, raw media bypass | Camera walks through Blue Query Arch, Green Document Arch, and Golden Media Ring |
| **06** | 14:30 | Bosphorus Ferry (Golden Sunset) | Audio embeddings: 16 kHz mono at 25 tokens/sec (up to 5.5 min) | 6-pad Istanbul Soundboard pulsing physical 3D ripples across the Bosphorus water |
| **07** | 17:30 | Balat & Cihangir Hill (Sunset) | 280-token vision patches + region crops paired with embeddings | Red Istiklal tram glides past; real repo photos with toggleable 280-token grid & clickable crops |
| **08** | 20:00 | Golden Horn Pier (Sunset) | Multimodal vector algebra: `normalize(photo + mood)` | Glowing GDG 3D trajectory arc launches across the skyline to the remixed landmark |
| **09** | 22:00 | Matryoshka Towers (Twilight) | Matryoshka loss & why re-normalizing after slicing is critical | 4 clickable translucent 3D glass towers (768d to 128d) + 4-layer musical mixer |
| **10** | 24:30 | Hybrid Roundabout (Twilight) | Where pure vectors struggle (1-word queries) & zero-shot routing | GDG 4-color roundabout lifting short queries from 0.68 to 0.86 |
| **11** | 26:30 | Bosphorus Bridge (Twilight) | Cross-runtime vector compatibility (0.98 to 0.99 agreement) | 5 glowing GDG pods race across the 3D suspension bridge at real measured latencies |
| **12** | 28:00 | DevFest 2026 Plaza (Dawn) | Live audience bilingual search & open-source Apache 2.0 takeaway | GDG Pavilion arches, live search bar, browser demo link, and Istanbul finale chord |

---

## 3. Backend Agent Handoff Spec (`/home/onuralp/Github/nerede-backend`)

The 3D walk in `talk/` runs 100% locally offline right now and automatically detects `/api/health` on the same origin. To wire live local inference into every stop, keep existing endpoints compatible and add the local endpoints below in `app/main.py`:

1. **Mount the talk deck** at `/talk` (`StaticFiles(directory=ROOT / "talk", html=True)`) and ensure `/images` serves `data/images/` (already mounted in `app/main.py`).
2. **Extend `GET /api/health`** with `"audio": bool` and `"cv": bool`.
3. **Audio Search (`POST /api/search/audio`)**:
   - Accept raw audio bytes (16 kHz WAV/OGG/MP3) or `?preset=<id>` (`vapur`, `tram`, `ney`, `tea`, `fasil`, `rain`) with `k=3`, `dim=256`.
   - Embed via `TorchEmbedder(modalities=("text", "audio"))` with no text prefix and return `{ "mode": "audio", "backend": ..., "ms": ..., "results": [...] }`.
4. **Vision Analyze (`POST /api/vision/analyze`)**:
   - Accept an uploaded JPEG/PNG/WebP image, run lightweight object/region detection plus EmbeddingGemma 2 vision embedding on the whole scene and top crops, and return `{ "ms": ..., "scene_results": [...], "detections": [...] }`.
   - Fallback: `talk/deck.js` already falls back to existing `POST /api/search/image` when `cv` is false!
5. **Existing `GET /api/search?q=...&k=3&dim=256`** already powers Stop 12 live bilingual search automatically.

---

## 4. Files Included Locally in `talk/`

- `talk/index.html` : Full-viewport 3D walking stage, Modern GDG poster HUD, Metro rail, speaker notes.
- `talk/world3d.js` : Handcrafted Three.js 3D architectural Istanbul world, walking camera, dynamic sky moods, real 253-node galaxy, ferry sound ripples, Matryoshka towers, and bridge runtime race.
- `talk/deck.css` : Modern GDG x DevFest Istanbul 2026 poster theme.
- `talk/deck.js` : 12-stop interactive tour, live depth modules, and FastAPI hooks with offline fallbacks.
- `talk/audio.js` : Local Web Audio acoustic and musical synthesizer.
- `talk/fonts.css` : Offline self-hosted `Outfit` and `JetBrains Mono`.
- `talk/AGENT_FEEDBACK.md` : Two-way integration feedback and live contract alignment with `/home/onuralp/Github/nerede-backend`.
- `talk/data/galaxy_3d.json` : Real 3D PCA projection built from `app/static/index.json`.
- `talk/data/live.json` : Real measured EmbeddingGemma 2 outputs synced from `scripts/data/export_talk_cache.py`.
- `talk/vendor/three.module.js` & `three.core.js` : Local bundled Three.js (MIT license, zero CDN).
