"""Model loading: one copy, progress states, 503 while loading or after an error. Fakes only, except the last test."""

import json
import os
import socket
import subprocess
import sys
import threading
import time
import urllib.request

import pytest

from nerede.index import DATA, ROOT
from nerede.warmup import Models, NotReady

PHOTO = DATA / "query_images" / "kiz-kulesi.jpg"


def slow_build(gate: threading.Event, calls: list):
    def build():
        calls.append(1)
        gate.wait(5)
        return "model"

    return build


def test_get_builds_once_for_many_threads():
    models, gate, calls = Models(), threading.Event(), []
    build = slow_build(gate, calls)
    results = []
    threads = [threading.Thread(target=lambda: results.append(models.get("m", build))) for _ in range(5)]
    for t in threads:
        t.start()
    time.sleep(0.1)
    assert models.status()["models"] == {"m": "loading"}
    gate.set()
    for t in threads:
        t.join()
    assert results == ["model"] * 5
    assert len(calls) == 1
    assert models.status()["models"] == {"m": "ready"}


def test_waiting_too_long_says_still_loading():
    models, gate = Models(wait_s=0.05), threading.Event()
    threading.Thread(target=models.get, args=("audio", slow_build(gate, []))).start()
    time.sleep(0.05)
    with pytest.raises(NotReady, match="sound model is still loading") as e:
        models.get("audio", lambda: "second copy")
    assert e.value.loading
    gate.set()


def test_dependency_still_loading_is_not_an_error():
    """The clip vectors need the sound model. If a request finds it still loading, the clips go back to waiting."""
    models, gate = Models(wait_s=0.05), threading.Event()
    threading.Thread(target=models.get, args=("audio", slow_build(gate, []))).start()
    time.sleep(0.05)
    with pytest.raises(NotReady, match="still loading"):
        models.get("clips", lambda: models.get("audio", lambda: "second copy"))
    assert models.state["clips"] == "waiting"
    gate.set()
    assert models.get("clips", lambda: models.get("audio", lambda: "second copy")) == "model"


def test_warm_up_waits_for_a_model_a_request_is_loading():
    models, gate = Models(wait_s=0.01), threading.Event()
    threading.Thread(target=models.get, args=("audio", slow_build(gate, []))).start()
    time.sleep(0.05)
    thread = models.warm_up([("clips", lambda: models.get("clips", lambda: models.get("audio", lambda: "x")))])
    time.sleep(0.1)
    gate.set()
    thread.join()
    assert models.state == {"audio": "ready", "clips": "ready"}


def test_failure_is_reported_and_not_retried():
    models, calls = Models(), []

    def broken():
        calls.append(1)
        raise OSError("no such file")

    for _ in range(2):
        with pytest.raises(NotReady, match="could not be loaded") as e:
            models.get("vision", broken)
        assert not e.value.loading
    assert len(calls) == 1
    status = models.status()
    assert status["models"] == {"vision": "error"}
    assert status["model_errors"] == {"vision": "no such file"}


def test_warm_up_runs_steps_in_order():
    models, order = Models(), []
    for name in ("text", "vision", "audio"):
        models.add(name)
    models.add("detector", available=False)
    assert models.status() == {
        "models": {"text": "waiting", "vision": "waiting", "audio": "waiting", "detector": "off"},
        "warmup_s": None,
    }

    def step(name, fail=False):
        def build():
            order.append(name)
            if fail:
                raise RuntimeError("boom")

        return name, lambda: models.get(name, build)

    models.warm_up([step("text"), step("vision", fail=True), step("detector"), step("audio")]).join()
    assert order == ["text", "vision", "audio"]
    status = models.status()
    assert status["models"] == {"text": "ready", "vision": "error", "audio": "ready", "detector": "off"}
    assert status["warmup_s"] >= 0


def test_health_shows_models(client):
    body = client.get("/api/health").json()
    assert body["models"]["text"] == "ready"
    assert body["warmup_s"] is None  # warm-up is off in tests
    assert {"ok", "backend", "vision", "audio", "cv"} <= set(body)


@pytest.mark.parametrize("state, message", [("loading", "still loading"), ("error", "could not be loaded")])
def test_photo_search_answers_503(client, api, monkeypatch, state, message):
    models = Models(wait_s=0.01)
    models.state["vision"], models.errors["vision"] = state, "out of memory"
    monkeypatch.setattr(api, "models", models)
    monkeypatch.setattr(api, "has_vision", True)
    r = client.post("/api/search/image", content=PHOTO.read_bytes())
    assert r.status_code == 503
    assert message in r.json()["detail"]
    assert ("retry-after" in r.headers) == (state == "loading")


def test_sound_search_answers_503_while_loading(client, api, monkeypatch):
    import app.talk as talk

    models = Models(wait_s=0.01)
    models.state["clips"] = "loading"
    monkeypatch.setattr(api, "models", models)
    monkeypatch.setattr(talk, "has_audio", True)
    preset = next(iter(talk.clips), None)
    if preset is None:
        pytest.skip("no bundled clips")
    r = client.post("/api/search/audio", params={"preset": preset})
    assert r.status_code == 503
    assert r.json()["detail"] == "the sound model is still loading, try again in a few seconds"


def health(port: int) -> dict:
    with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=5) as r:
        return json.load(r)


@pytest.mark.slow
def test_real_warm_up_reaches_ready():
    """Starts the server with NEREDE_WARMUP=1, checks it answers searches while loading, then waits for every model."""
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    env = {**os.environ, "NEREDE_WARMUP": "1", "NEREDE_BACKEND": "torch"}
    cmd = [sys.executable, "-m", "uvicorn", "app.main:app", "--port", str(port)]
    server = subprocess.Popen(cmd, cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        deadline = time.time() + 120
        while True:
            try:
                first = health(port)
                break
            except OSError:
                assert time.time() < deadline, "server did not start"
                time.sleep(0.5)
        url = f"http://127.0.0.1:{port}/api/search?q=k%C4%B1z%20kulesi&k=1"
        with urllib.request.urlopen(url, timeout=30) as r:
            assert json.load(r)["results"][0]["id"] == "kiz-kulesi"
        deadline = time.time() + 600
        status = health(port)
        while {"waiting", "loading"} & set(status["models"].values()):
            assert time.time() < deadline, status
            time.sleep(1)
            status = health(port)
        assert first["warmup_s"] is not None
        assert set(status["models"].values()) <= {"ready", "off"}, status
        assert status["models"]["vision"] == status["models"]["audio"] == "ready"
    finally:
        server.terminate()
        server.wait(30)
