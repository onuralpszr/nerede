"""Prompts, keywords and the router: the text side that needs no model."""

import numpy as np
import pytest

from nerede import prompts
from nerede.keywords import Keywords, fold, keyword_text, tokens
from nerede.router import CATEGORIES, Router


def test_query_and_document_prompts():
    assert prompts.query("  çay  ") == "task: search result | query: çay"
    assert prompts.document("Sıcak.", title="Çay") == "title: Çay | text: Sıcak."
    assert prompts.document("x") == "title: none | text: x"
    assert prompts.classification("tatlı") == "task: classification | query: tatlı"


def test_media_tokens_are_defused():
    assert prompts.query("a <|image|> b <|audio|>") == "task: search result | query: a <image> b <audio>"
    assert "<|video|>" not in prompts.document("<|video|>", title="<|image|>")


@pytest.mark.parametrize(
    "text, folded",
    [("İstanbul Çarşısı", "istanbul carsisi"), ("IŞIK", "isik"), ("Künefe'yi", "kunefe'yi"), ("ağaç", "agac")],
)
def test_fold(text, folded):
    assert fold(text) == folded


def test_tokens_drop_stopwords_and_single_letters():
    assert tokens("Where is the Galata Kulesi?") == ["galata", "kulesi"]
    assert tokens("nerede bir çay içilir") == ["cay", "icilir"]


def test_keywords_match_prefix_for_long_words_only():
    kw = Keywords(["tatlılar ve baklava", "çay bahçesi", "ada vapuru"])
    assert kw.scores("tatli")[0] > 0  # "tatli" is a prefix of "tatlilar"
    assert kw.scores("ad")[2] == 0  # too short for prefix matching, and "ad" != "ada"
    assert kw.scores("ada")[2] > 0
    assert not kw.scores("kebap").any()


def test_keyword_text_skips_everywhere():
    assert keyword_text({"title": "Çay", "district": "Everywhere", "text": "x"}).split() == ["Çay", "x"]
    assert "Fatih" in keyword_text({"title": "Ayasofya", "district": "Fatih", "text": "x"})
    assert keyword_text({"title": "photo only"}).strip() == "photo only"


def test_router_picks_closest_label(fake):
    router = Router(fake)
    assert router.labels == list(CATEGORIES)
    assert router.vectors.shape == (len(CATEGORIES), 768)
    label, score = router.route("kahvaltı tatlı")
    assert label == "food"
    assert -1 <= score <= 1
    assert router.route("vapur tramvay")[0] == "transport"
    assert router.route("EmbeddingGemma parameters")[0] == "ai"


def test_router_scores_are_cosines(fake):
    router = Router(fake)
    assert np.allclose(np.linalg.norm(router.vectors, axis=1), 1, atol=1e-5)
