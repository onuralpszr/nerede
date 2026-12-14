"""Shared fixtures. The fake embedder needs no model, so the default test run takes a few seconds."""

import zlib

import numpy as np
import pytest

import nerede
from nerede.embedders import DIM
from nerede.keywords import tokens

# Words every prompt adds ("task: search result | query: ..."). The fake ignores them so only the content counts.
PROMPT_WORDS = {"task", "query", "title", "text", "search", "result", "classification", "none"}


def word_vector(word: str) -> np.ndarray:
    return np.random.default_rng(zlib.crc32(word.encode())).standard_normal(DIM).astype(np.float32)


class FakeEmbedder:
    """Bag of words: each word gets a fixed random vector, a text is their normalized sum. Texts that share words
    land close together, which is enough to test ranking and routing without a model."""

    name = "fake"

    def embed(self, texts: list[str], batch_size: int = 32) -> np.ndarray:
        out = []
        for text in texts:
            words = [w for w in tokens(text) if w not in PROMPT_WORDS] or ["empty"]
            v = np.sum([word_vector(w) for w in words], axis=0)
            out.append(v / np.linalg.norm(v))
        return np.array(out, np.float32)

    def embed_images(self, images: list, batch_size: int = 8) -> np.ndarray:
        return self.embed(["photo"] * len(images))


@pytest.fixture(scope="session")
def fake():
    return FakeEmbedder()


@pytest.fixture(scope="session")
def api():
    """app.main with the fake embedder. The module builds its embedder at import, so get_embedder is swapped first."""
    with pytest.MonkeyPatch.context() as mp:
        mp.setattr(nerede, "get_embedder", lambda: FakeEmbedder())
        import app.main as main
    return main


@pytest.fixture
def client(api):
    from fastapi.testclient import TestClient

    return TestClient(api.app)
