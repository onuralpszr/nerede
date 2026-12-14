import numpy as np
import pytest

from nerede.index import (
    GUIDE,
    INTENT_BOOST,
    INTENT_MIN_CONFIDENCE,
    KEYWORD_BOOST,
    Index,
    in_intent,
    load_corpus,
    truncate,
)

DOCS = [
    {"id": "baklava", "title": "Baklava", "text": "Layers of pastry with pistachio.", "category": "food"},
    {"id": "kunefe", "title": "Künefe", "text": "Hot cheese dessert with syrup.", "category": "food"},
    {"id": "galata", "title": "Galata Kulesi", "text": "A medieval stone tower with a view.", "category": "view"},
    {"id": "bilet", "title": "DevFest bilet", "text": "Tickets for the conference.", "collection": "devfest"},
    {
        "id": "eg2",
        "title": "EmbeddingGemma 2",
        "text": "An embedding model with 768 dimensions.",
        "collection": "gemma",
    },
]


@pytest.fixture
def index(fake):
    docs = [{"collection": "places", **d} for d in DOCS]
    return Index.build(fake, docs)


def ids(hits):
    return [d["id"] for _, d in hits]


def test_build_gives_unit_vectors(index):
    assert index.vectors.shape == (5, 768)
    assert np.allclose(np.linalg.norm(index.vectors, axis=1), 1, atol=1e-5)
    assert index.built_with == "fake"


def test_search_ranks_closest_first(index, fake):
    hits = index.search(fake.embed(["stone tower view"])[0], k=3)
    assert ids(hits)[0] == "galata"
    scores = [s for s, _ in hits]
    assert scores == sorted(scores, reverse=True)


@pytest.mark.parametrize(
    "collection, expected",
    [
        (None, 5),
        ("all", 5),
        (["all"], 5),
        ("places", 3),
        ("gemma", 1),
        (["devfest", "gemma"], 2),
        ("nothing", 0),
    ],
)
def test_collection_filter(index, fake, collection, expected):
    hits = index.search(fake.embed(["anything"])[0], k=10, collection=collection)
    assert len(hits) == expected
    if collection not in (None, "all", ["all"]):
        wanted = {collection} if isinstance(collection, str) else set(collection)
        assert all(d["collection"] in wanted for _, d in hits)


def test_k_limits_results(index, fake):
    assert len(index.search(fake.embed(["x"])[0], k=2)) == 2


def test_truncate_renormalizes():
    v = np.random.default_rng(0).standard_normal((4, 768)).astype(np.float32)
    for dim in (128, 256, 512, 768):
        t = truncate(v, dim)
        assert t.shape == (4, dim)
        assert np.allclose(np.linalg.norm(t, axis=1), 1, atol=1e-5)


def test_matryoshka_dim_changes_ranking():
    """Doc a matches the query in the first 128 values only, doc b in the rest. Short dims must see only the head."""
    head, tail = np.zeros(768, np.float32), np.zeros(768, np.float32)
    head[0], tail[200] = 1, 1
    a = head + 0.1 * tail
    b = 0.1 * head + tail
    index = Index([{"id": "a", "collection": "places"}, {"id": "b", "collection": "places"}], np.stack([a, b]))
    q = head + tail
    assert ids(index.search(q, k=1, dim=128)) == ["a"]
    assert ids(index.search(q, k=2, dim=768))[0] in ("a", "b")  # full dim sees both halves, no crash


def test_keyword_boost_for_short_query(index):
    boosts = index.boosts("künefe")
    assert boosts[1] == pytest.approx(KEYWORD_BOOST)
    assert boosts[0] == 0
    # Every doc gets the same vector, so only the boost can pick the winner. No Turkish letters still matches.
    index.vectors = np.tile(index.vectors[0], (len(index.docs), 1))
    assert ids(index.search(index.vectors[0], k=1, text="kunefe")) == ["kunefe"]


def test_long_query_gets_no_boost(index):
    assert not index.boosts("where can I eat künefe tonight").any()


def test_intent_boost_needs_confidence(index):
    sure = index.boosts("zzz", intent=("food", INTENT_MIN_CONFIDENCE))
    unsure = index.boosts("zzz", intent=("food", INTENT_MIN_CONFIDENCE - 0.01))
    assert list(sure) == pytest.approx([INTENT_BOOST, INTENT_BOOST, 0, 0, 0])
    assert not unsure.any()


def test_in_intent():
    assert in_intent({"collection": "gemma"}, "ai")
    assert in_intent({"collection": "devfest2025"}, "devfest")
    assert in_intent({"collection": "talks", "category": "talk"}, "devfest")
    assert not in_intent({"collection": "talks", "category": "talk"}, "ai")
    assert in_intent({"collection": "places", "category": "food"}, "food")
    assert not in_intent({"collection": "gemma", "category": "food"}, "food")


def test_talks_are_a_separate_collection(fake):
    talk = {
        "id": "talk-x",
        "title": "Agents in your cluster",
        "text": "A talk about AI agents on Kubernetes.",
        "collection": "talks",
        "category": "talk",
    }
    index = Index.build(fake, [{"collection": "places", **d} for d in DOCS] + [talk])
    q = fake.embed(["agents kubernetes talk"])[0]
    assert ids(index.search(q, k=10, collection="talks")) == ["talk-x"]
    assert "talk-x" in ids(index.search(q, k=10, collection="all"))
    assert ids(index.search(q, k=1))[0] == "talk-x"
    assert "talk-x" not in ids(index.search(q, k=10, collection=GUIDE))
    # the Router's devfest intent boosts the talks too
    assert index.boosts("zzz", intent=("devfest", INTENT_MIN_CONFIDENCE))[-1] == pytest.approx(INTENT_BOOST)


def test_images_and_photo_search(index, fake):
    assert index.search_images(fake.embed(["x"])[0]) == []
    hits = index.search_by_photo(fake.embed(["stone tower"])[0], k=3)  # no photos: text only
    assert ids(hits)[0] == "galata"
    assert all(d["collection"] == "places" for _, d in hits)

    index.images = [{"id": "galata", "file": "galata.jpg"}]
    index.image_vectors = fake.embed(["stone tower"])
    assert ids(index.search_images(fake.embed(["stone tower"])[0])) == ["galata"]
    assert ids(index.search_by_photo(fake.embed(["stone tower"])[0], k=1)) == ["galata"]


def test_save_and_load(index, tmp_path):
    index.images = [{"id": "galata", "file": "galata.jpg", "title": "Galata Kulesi"}]
    index.image_vectors = index.vectors[2:3]
    index.save(tmp_path / "i.npz")
    back = Index.load(tmp_path / "i.npz")
    assert back.docs == index.docs
    assert back.images == index.images
    assert back.built_with == "fake"
    assert np.array_equal(back.vectors, index.vectors)


def test_corpus_tags_collections():
    docs = load_corpus()
    names = {d["collection"] for d in docs}
    assert names == {*GUIDE, "talks"}
    talks = load_corpus(["talks"])
    assert len(talks) == 22
    assert all(t["category"] == "talk" and t["source"].startswith("https://devfest.istanbul/speakers/") for t in talks)
    assert len({d["id"] for d in docs}) == len(docs), "ids must be unique"
    assert {d["collection"] for d in load_corpus(["gemma"])} == {"gemma"}


def test_shipped_index_matches_corpus():
    index = Index.load()
    assert [d["id"] for d in index.docs] == [d["id"] for d in load_corpus()]
    assert index.vectors.shape == (len(index.docs), 768)
    assert len(index.images) == len(index.image_vectors)
