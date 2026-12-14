"""The talk endpoints (app/talk.py). Fast tests use fakes; `pytest -m slow` runs the real audio, vision and detector
models on the bundled clips and photos."""

import io
import subprocess
import sys
import wave

import numpy as np
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from nerede.audio import RATE, decode
from nerede.index import DATA, ROOT
from tests.conftest import FakeEmbedder

PHOTO = DATA / "query_images" / "kediler.jpg"


def wav_bytes(seconds: float = 1.0, rate: int = 44100, channels: int = 2) -> bytes:
    t = np.arange(int(seconds * rate)) / rate
    x = (0.3 * np.sin(2 * np.pi * 440 * t) * 32767).astype("<i2")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(channels)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(np.repeat(x, channels).tobytes())
    return buf.getvalue()


class FakeDetector:
    name = "fake-detector"

    def __call__(self, image, min_conf=0.5, max_boxes=6):
        return [{"label": "cat", "label_tr": "kedi", "confidence": 0.9, "box": [0.1, 0.2, 0.5, 0.6]}][:max_boxes]


@pytest.fixture
def talk(api, monkeypatch):
    import app.talk as talk
    from nerede.warmup import Models

    monkeypatch.setattr(api, "models", Models())  # no cached models between tests
    return talk


@pytest.fixture
def tc(talk):
    app = FastAPI()
    app.include_router(talk.router)
    talk.mount_talk(app)
    return TestClient(app)


@pytest.fixture
def fakes(talk, api, monkeypatch):
    """Fake audio encoder, detector and vision model."""
    rng = np.random.default_rng(0)
    monkeypatch.setattr(talk, "_embed_audio", lambda waves: FakeEmbedder().embed(["sound"] * len(waves)))
    monkeypatch.setattr(talk, "audio_model", lambda: FakeEmbedder())
    monkeypatch.setattr(
        talk, "clip_vectors", lambda: {"vectors": {c: rng.standard_normal(768) for c in talk.clips}, "mean": None}
    )
    monkeypatch.setattr(talk, "detector", FakeDetector)
    monkeypatch.setattr(talk, "has_audio", True)
    monkeypatch.setattr(talk, "has_cv", True)
    monkeypatch.setattr(api, "has_vision", True)
    monkeypatch.setattr(api, "vision", FakeEmbedder)


def test_decode_wav_to_16k_mono():
    x = decode(wav_bytes(1.0, 44100, 2))
    assert x.dtype == np.float32 and x.ndim == 1
    assert abs(len(x) - RATE) < 5
    with pytest.raises(ValueError):
        decode(wav_bytes(0.01))


def test_similarity(tc):
    r = tc.post("/api/similarity", json={"a": "balık ekmek", "b": "balık ekmek"})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["score"] == pytest.approx(1, abs=1e-3) and body["angle_deg"] < 3
    assert {"ms", "dim", "backend"} <= set(body)
    far = tc.post("/api/similarity", json={"a": "kedi", "b": "köprü", "dim": 128}).json()
    assert far["score"] < 0.5 and far["dim"] == 128
    assert tc.post("/api/similarity", json={"a": "", "b": "x"}).status_code == 422
    assert tc.post("/api/similarity", json={"a": "a", "b": "b", "dim": 64}).status_code == 422


def test_remix_text_and_place(tc):
    r = tc.post("/api/remix", json={"base_place_id": "galata-kulesi", "add_text": "gece", "subtract_text": "kalabalık"})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["formula"] == 'Galata Kulesi (photo) + 0.65·"gece" - 0.35·"kalabalık"'
    assert [t["weight"] for t in body["terms"]] == [1.0, 0.65, -0.35]
    assert len(body["results"]) == 6 and "galata-kulesi" not in [d["id"] for d in body["results"]]
    assert body["photos"]


def test_remix_errors(tc):
    assert tc.post("/api/remix", json={"base_place_id": "nope"}).status_code == 404
    assert tc.post("/api/remix", json={"subtract_text": "x"}).status_code == 400
    assert tc.post("/api/remix", json={"base_place_id": "moda", "base_image_preset": "cay"}).status_code == 400


def test_remix_with_photo_and_sound(tc, fakes):
    body = {"base_image_preset": "kediler.jpg", "add_audio_preset": "marti", "add_text": "deniz"}
    r = tc.post("/api/remix", json=body)
    assert r.status_code == 200, r.text
    assert "sound:marti" in r.json()["formula"]
    assert tc.post("/api/remix", json={"add_audio_preset": "ney"}).status_code == 404


def test_audio_presets_are_served(tc, talk):
    presets = tc.get("/api/audio/presets").json()["presets"]
    assert {p["id"] for p in presets} >= {"vapur", "tram", "tea", "rain"}
    assert all(p["license"] and p["source"].startswith("https://commons.wikimedia.org/") for p in presets)
    r = tc.get(presets[0]["url"])
    assert r.status_code == 200 and r.content[:4] == b"RIFF"
    assert len(r.content) < 300_000


def test_audio_search(tc, fakes):
    r = tc.post("/api/search/audio", params={"preset": "vapur", "k": 3})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["mode"] == "audio" and body["clip"] == "vapur"
    assert len(body["results"]) == 3 and all(d["collection"] == "places" for d in body["results"])
    assert body["photos"]
    r = tc.post("/api/search/audio", params={"q": "gece"}, content=wav_bytes())
    assert r.status_code == 200, r.text
    assert r.json()["seconds"] == pytest.approx(1.0, abs=0.01)


def test_audio_search_errors(tc, fakes, talk):
    assert tc.post("/api/search/audio", params={"preset": "ney"}).status_code == 404
    assert tc.post("/api/search/audio").status_code == 400
    assert tc.post("/api/search/audio", content=b"not audio at all").status_code == 415
    assert tc.post("/api/search/audio", content=b"\0" * (talk.MAX_BYTES + 1)).status_code == 413


def test_vision_analyze(tc, fakes):
    r = tc.post("/api/vision/analyze", params={"preset": "kediler", "k": 2})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["detector"] == "fake-detector" and body["image_size"] == [800, 533]
    assert len(body["scene_results"]) == 2
    (det,) = body["detections"]
    assert det["id"] == "det_0" and det["label_tr"] == "kedi" and det["color"].startswith("#")
    assert len(det["box"]) == 4 and len(det["matches"]) == 2
    r = tc.post("/api/vision/analyze", content=PHOTO.read_bytes())
    assert r.status_code == 200 and r.json()["preset"] is None


def test_vision_analyze_errors(tc, fakes):
    assert tc.post("/api/vision/analyze", params={"preset": "../index/istanbul"}).status_code == 404
    assert tc.post("/api/vision/analyze", content=b"not a photo").status_code == 400
    assert tc.get("/api/vision/presets").json()["presets"][0]["url"].startswith("/query_images/")


def test_without_torch_media_is_501(tc, talk, api, monkeypatch):
    monkeypatch.setattr(talk, "has_audio", False)
    monkeypatch.setattr(talk, "has_cv", False)
    monkeypatch.setattr(api, "has_vision", False)
    assert tc.post("/api/search/audio", params={"preset": "vapur"}).status_code == 501
    assert tc.post("/api/vision/analyze", params={"preset": "kediler"}).status_code == 501
    assert tc.post("/api/remix", json={"base_image_preset": "cay"}).status_code == 501
    assert tc.post("/api/remix", json={"add_audio_preset": "tea"}).status_code == 501
    assert tc.post("/api/remix", json={"add_text": "çay"}).status_code == 200
    assert talk.talk_health() == {"audio": False, "cv": False}


def test_router_imports_without_torch():
    code = "import sys; sys.modules['torch'] = None; import app.talk as t; assert not t.has_audio and not t.has_cv"
    subprocess.run([sys.executable, "-c", code], cwd=ROOT, check=True)


def test_talk_folder_is_mounted(talk, tmp_path, monkeypatch):
    (tmp_path / "index.html").write_text("<html>deck</html>")
    monkeypatch.setattr(talk, "TALK", tmp_path)
    app = FastAPI()
    talk.mount_talk(app)
    client = TestClient(app)
    assert client.get("/talk", follow_redirects=False).headers["location"] == "/talk/"
    assert "deck" in client.get("/talk/").text


# ---------- real models ----------


@pytest.fixture(scope="module")
def real(api):
    """app.main with the real torch text embedder in place of the fake."""
    from nerede.embedders import TorchEmbedder

    with pytest.MonkeyPatch.context() as mp:
        mp.setattr(api, "embedder", TorchEmbedder())
        yield api


@pytest.mark.slow
def test_real_similarity(tc, real):
    close = tc.post("/api/similarity", json={"a": "balık ekmek", "b": "fish sandwich"}).json()["score"]
    far = tc.post("/api/similarity", json={"a": "balık ekmek", "b": "Topkapı Palace"}).json()["score"]
    assert close > 0.75 > far


@pytest.mark.slow
def test_real_audio_matches_its_label(talk):
    """Each clip is closer to its own caption than to the others (5 of 6 at the time of writing)."""
    from nerede.audio import AUDIO

    names = ["vapur", "tram", "tea", "rain", "marti"]
    captions = ["a ship horn", "a tram bell", "pouring tea into a glass", "rain falling", "seagulls calling"]
    vectors = talk._embed_audio([decode((AUDIO / f"{n}.wav").read_bytes()) for n in names])
    scores = vectors @ talk.audio_model().embed(captions).T
    assert (scores.argmax(axis=1) == np.arange(len(names))).sum() >= 4


@pytest.mark.slow
def test_real_audio_search(tc, real):
    body = tc.post("/api/search/audio", params={"preset": "tram", "k": 5}).json()
    assert {"istiklal", "taksim", "nostaljik-tramvay", "tunel"} & {d["id"] for d in body["results"]}


@pytest.mark.slow
def test_real_vision_analyze_finds_the_cat(tc, real):
    body = tc.post("/api/vision/analyze", params={"preset": "kediler", "k": 3}).json()
    cats = [d for d in body["detections"] if d["label"] == "cat"]
    assert cats and cats[0]["confidence"] > 0.9
    assert cats[0]["matches"][0]["id"] == "kediler"
