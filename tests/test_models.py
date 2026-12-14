"""Real models, slow: run with `uv run pytest -m slow`. The first run downloads them from Hugging Face."""

import numpy as np
import pytest

from nerede import Index, get_embedder, query
from nerede.index import DATA
from nerede.router import Router

pytestmark = pytest.mark.slow

QUERIES = [
    ("Atatürk nerede öldü", "dolmabahce"),
    ("Mimar Sinan'ın en ünlü camisi", "suleymaniye"),
    ("Medusa başlı sütunlar nerede", "yerebatan"),
    ("underground water reservoir with Medusa heads", "yerebatan"),
    ("mosque with six minarets and blue tiles", "sultanahmet-camii"),
]


@pytest.fixture(scope="module")
def index():
    return Index.load()


@pytest.fixture(scope="module")
def torch_embedder():
    return get_embedder("torch:cpu")


@pytest.fixture(scope="module")
def litert_embedder():
    return get_embedder("litert")


@pytest.fixture(params=["torch_embedder", "litert_embedder"])
def embedder(request):
    return request.getfixturevalue(request.param)


@pytest.mark.parametrize("text, gold", QUERIES)
def test_query_finds_the_place(embedder, index, text, gold):
    hits = index.search(embedder.embed([query(text)])[0], k=3, collection="places")
    assert gold in [d["id"] for _, d in hits]


def test_collections_answer_their_own_questions(embedder, index):
    q = embedder.embed([query("DevFest bileti ne kadar?")])[0]
    assert index.search(q, k=1)[0][1]["collection"].startswith("devfest")
    q = embedder.embed([query("EmbeddingGemma kaç dili destekliyor?")])[0]
    assert index.search(q, k=1)[0][1]["collection"] == "gemma"


def test_short_dims_still_work(embedder, index):
    q = embedder.embed([query("Kız Kulesi")])[0]
    for dim in (128, 256, 512):
        assert "kiz-kulesi" in [d["id"] for _, d in index.search(q, k=3, dim=dim, text="Kız Kulesi")]


def test_router(embedder):
    router = Router(embedder)
    assert router.route("nerede kahvaltı yapabilirim")[0] == "food"
    assert router.route("metro ve tramvay")[0] == "transport"
    assert router.route("en güzel manzara")[0] == "view"


def test_torch_and_litert_agree(torch_embedder, litert_embedder):
    texts = [query("Boğaz'da gün batımı"), query("where to eat baklava"), "title: Çay | text: Ince belli bardakta."]
    a, b = torch_embedder.embed(texts), litert_embedder.embed(texts)
    assert a.shape == b.shape == (3, 768)
    cosines = np.sum(a * b, axis=1)
    assert cosines.min() > 0.97, cosines


def test_photo_finds_the_place(index):
    vision = get_embedder("torch:cpu", modalities=("text", "image"))
    vector = vision.embed_images([str(DATA / "query_images" / "kiz-kulesi.jpg")])[0]
    assert "kiz-kulesi" in [d["id"] for _, d in index.search_by_photo(vector, k=3)]
