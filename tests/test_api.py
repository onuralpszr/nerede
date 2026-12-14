"""The FastAPI app with the fake embedder: input checks, response shape and error codes."""

import pytest

from nerede.index import DATA
from tests.conftest import FakeEmbedder

PHOTO = DATA / "query_images" / "kiz-kulesi.jpg"


def test_health(client, api):
    body = client.get("/api/health").json()
    assert body["ok"] is True
    assert body["backend"] == "fake"
    assert set(body["collections"]) == {"places", "devfest", "devfest2025", "gemma", "talks"}
    assert body["photos"] == len(api.index.images)


def test_search_shape(client):
    body = client.get("/api/search", params={"q": "baklava", "k": 3, "dim": 256}).json()
    assert body["query"] == "baklava"
    assert body["dim"] == 256
    assert body["mode"] == "hybrid"
    assert len(body["results"]) == 3
    top = body["results"][0]
    assert {"score", "id", "title", "text", "collection", "photo"} <= set(top)


def test_search_point_only_when_asked(client):
    assert "query_vector_3d" not in client.get("/api/search", params={"q": "baklava"}).json()
    point = client.get("/api/search", params={"q": "baklava", "point": "true"}).json()["query_vector_3d"]
    assert point is None or len(point) == 3


@pytest.mark.parametrize(
    "collections", [["places"], ["gemma"], ["devfest", "devfest2025"], ["places", "gemma"], ["talks"]]
)
def test_search_collections(client, collections):
    body = client.get("/api/search", params={"q": "nerede", "k": 20, "collection": collections}).json()
    assert body["results"]
    assert {r["collection"] for r in body["results"]} <= set(collections)


@pytest.mark.parametrize("mode", ["hybrid", "vector"])
def test_search_modes(client, mode):
    assert client.get("/api/search", params={"q": "tatlı", "mode": mode}).json()["mode"] == mode


@pytest.mark.parametrize(
    "params",
    [
        {},
        {"q": ""},
        {"q": "   "},
        {"q": "x" * 501},
        {"q": "a", "k": 0},
        {"q": "a", "k": 21},
        {"q": "a", "dim": 64},
        {"q": "a", "dim": 1024},
        {"q": "a", "collection": "nope"},
        {"q": "a", "mode": "keyword"},
    ],
)
def test_search_rejects_bad_input(client, params):
    assert client.get("/api/search", params=params).status_code == 422


def test_photos(client, api):
    body = client.get("/api/photos", params={"q": "tower", "k": 5, "dim": 128}).json()
    assert len(body["results"]) == min(5, len(api.index.images))
    assert {"score", "id", "file", "title"} <= set(body["results"][0])
    assert client.get("/api/photos", params={"q": "a", "k": 41}).status_code == 422


def test_static_page_is_served(client):
    r = client.get("/")
    assert r.status_code == 200
    assert "html" in r.headers["content-type"]


@pytest.fixture
def vision(api, monkeypatch):
    monkeypatch.setattr(api, "has_vision", True)
    monkeypatch.setattr(api, "vision", FakeEmbedder)


def test_image_search(client, vision):
    r = client.post("/api/search/image", params={"k": 3, "q": "kule"}, content=PHOTO.read_bytes())
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["mode"] == "image"
    assert len(body["results"]) == 3
    assert all(d["collection"] == "places" for d in body["results"])
    assert body["photos"]


def test_image_search_rejects_non_image(client, vision):
    assert client.post("/api/search/image", content=b"not a photo").status_code == 400
    assert client.post("/api/search/image", content=b"").status_code == 400


def test_image_search_rejects_large_body(client, vision, api):
    r = client.post("/api/search/image", content=b"\0" * (api.MAX_PHOTO_BYTES + 1))
    assert r.status_code == 413


def test_image_search_checks_params(client, vision):
    assert client.post("/api/search/image", params={"k": 0}, content=PHOTO.read_bytes()).status_code == 422


def test_image_search_without_torch(client, api, monkeypatch):
    monkeypatch.setattr(api, "has_vision", False)
    assert client.post("/api/search/image", content=PHOTO.read_bytes()).status_code == 501
