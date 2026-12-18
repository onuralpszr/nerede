# Nerede? 30-Minute 3D Walking Talk Design

**Title:** *Walk Across Istanbul's Meaning Space: One 768D Map for Words, Photos, and Music*
**Event:** GDG DevFest Istanbul 2026 (Wyndham Grand Istanbul Levent, 19 December 2026)
**Worktree:** `/home/onuralp/Github/nerede-talk` (local branch `talk-design`, fully offline-ready)

## 1. Visual Direction: Living 3D Istanbul City Walk

The presentation is a continuous sunlit-to-sunset-to-twilight-to-dawn 3D walk through Istanbul, powered locally by Three.js (`talk/vendor/three.module.js`) with zero external network calls.

### Key Elements

1. **Detailed 3D Istanbul City.** Rolling hills of Fatih, Beyoglu, Uskudar, and Levent populated with instanced terraced Istanbul houses (terracotta hipped, gabled, and flat roofs, window facades, bay windows, chimneys), multi-dome Ottoman mosques (Yeni Cami, Suleymaniye, Ayasofya, Blue Mosque) with multi-balcony minarets, Galata Bridge with fishermen, the Eminonu simit cart and street cat, Sehir Hatlari ferry, Maiden's Tower, Galata Tower, Istiklal nostalgic red tram, 15 July Martyrs Bridge, and the Levent skyline with **Wyndham Grand Istanbul Levent** as the DevFest 2026 Conf Point.
2. **Real Photography and Real Model Outputs.** Every slide features a credited Wikimedia Commons Istanbul photo from `data/images/`, plus framed street postcards in the 3D scene. All offline fallback metrics and search outputs come from real EmbeddingGemma 2 measurements in `talk/data/live.json` and `talk/data/galaxy_3d.json`.
3. **Interactive 3D ML Installations.** Floating token attention cubes over Galata Bridge, a glass 768D Unit Hypersphere with live cosine vectors, the 254-node EmbeddingGemma 2 PCA morph galaxy, expanding Bosphorus sound ripples, multimodal remix arcs, clickable Matryoshka glass towers, a 4-color routing roundabout, and a 5-runtime bridge race.
4. **Full Code Walkthrough and Local Audio.** Every stop includes a numbered code tab from `scripts/demo/nerede_in_one_file.py` plus a full-code screen before the closing slide, paired with a unified `Sound` toggle backed by local Web Audio synthesis (`talk/audio.js`).

## 2. Files in `talk/`

- `talk/index.html` : Full-viewport 3D canvas, cover, About Me speaker screen, 12 stops, a big picture architecture screen, Ask DevFest, full code screen, closing overlay, official GDG mark, Metro rail, and speaker notes.
- `talk/gdg-mark.svg` and `talk/speaker.jpg` : Local offline official GDG bracket mark and speaker portrait.
- `scripts/draw/make_skyline.py` and `app/static/` : Enhanced pixel-art Istanbul live demo with animated sun/moon/stars, GDG-lit Bosphorus Bridge, Levent skyline, gliding nostalgic tram, simit cart and cat, steaming ferry, and Maiden's Tower lighthouse beacon.
- `talk/world3d.js` : Full procedural 3D Istanbul city, PBR canvas textures, people, mosques, ferry, tram, bridges, Levent Conf Point, real photo postcards, and interactive 3D ML installations.
- `talk/deck.css` : DevFest Istanbul 2026 styling with desktop projector scale and mobile bottom sheet.
- `talk/deck.js` : Cover, 12 interactive stops, full runnable code screen, closing screen, and live FastAPI wiring with `live.json` fallbacks.
- `talk/audio.js` : Local Web Audio synthesis for ambient music, chords, sound cues, and Matryoshka harmonic layers.
- `talk/fonts.css` : Self-hosted `Outfit` and `JetBrains Mono`.
- `talk/data/galaxy_3d.json` and `talk/data/live.json` : Real 3D PCA projection and recorded model outputs.
- `talk/vendor/three.module.js` and `three.core.js` : Bundled Three.js 0.187.0 (zero CDN).
- `scripts/demo/nerede_in_one_file.py` : Complete runnable single-file script matching the numbered slide code tabs.
