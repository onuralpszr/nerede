"""Audio for EmbeddingGemma 2: decode a clip to 16 kHz mono and embed it. Audio gets no task prompt.

WAV is decoded with the standard library. Other formats (MP3, OGG, WebM from a browser recorder) go through ffmpeg
when it is installed. The bundled clips live in data/audio, with credits in data/audio/clips.jsonl.
"""

from __future__ import annotations

import io
import shutil
import subprocess
import wave

import numpy as np

from nerede.index import DATA, read_jsonl

RATE = 16000
MAX_SECONDS = 30  # the model takes ~5.5 minutes, but a demo query does not need more than this
AUDIO = DATA / "audio"
CLIPS = AUDIO / "clips.jsonl"


def load_clips() -> list[dict]:
    """Bundled clips whose file is present."""
    if not CLIPS.exists():
        return []
    return [c for c in read_jsonl(CLIPS) if (AUDIO / c["file"]).exists()]


def resample(x: np.ndarray, rate: int, target: int = RATE) -> np.ndarray:
    if rate == target:
        return x
    try:
        from math import gcd

        from scipy.signal import resample_poly  # comes with sentence-transformers, filters before downsampling

        g = gcd(rate, target)
        return resample_poly(x, target // g, rate // g).astype(np.float32)
    except ImportError:
        n = int(len(x) * target / rate)
        return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def _read_wav(data: bytes) -> np.ndarray:
    with wave.open(io.BytesIO(data)) as w:
        width, channels, rate = w.getsampwidth(), w.getnchannels(), w.getframerate()
        raw = w.readframes(w.getnframes())
    if width == 1:
        x = (np.frombuffer(raw, np.uint8).astype(np.float32) - 128) / 128
    elif width == 2:
        x = np.frombuffer(raw, "<i2").astype(np.float32) / 32768
    elif width == 4:
        x = np.frombuffer(raw, "<i4").astype(np.float32) / 2**31
    else:
        raise ValueError(f"{8 * width}-bit WAV is not supported")
    return resample(x.reshape(-1, channels).mean(axis=1), rate)


def _ffmpeg(data: bytes) -> np.ndarray:
    cmd = ["ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-t", str(MAX_SECONDS), "-ac", "1", "-ar", str(RATE)]
    out = subprocess.run([*cmd, "-f", "f32le", "pipe:1"], input=data, capture_output=True, timeout=30)
    if out.returncode or not out.stdout:
        raise ValueError(out.stderr.decode(errors="replace").strip() or "ffmpeg could not decode the audio")
    return np.frombuffer(out.stdout, np.float32)


def can_decode_any() -> bool:
    """WAV always works; MP3, OGG and WebM need ffmpeg."""
    return shutil.which("ffmpeg") is not None


def decode(data: bytes) -> np.ndarray:
    """Any supported audio file as bytes, to a float32 16 kHz mono waveform (at most MAX_SECONDS)."""
    if data[:4] == b"RIFF" and data[8:12] == b"WAVE":
        x = _read_wav(data)
    elif can_decode_any():
        x = _ffmpeg(data)
    else:
        raise ValueError("only WAV can be decoded without ffmpeg")
    x = x[: RATE * MAX_SECONDS]
    if len(x) < RATE // 10:
        raise ValueError("audio is shorter than 0.1 s")
    return x


def embed_audio(embedder, waveforms: list[np.ndarray], batch_size: int = 4) -> np.ndarray:
    """Needs TorchEmbedder(modalities=("text", "audio")). Takes 16 kHz mono float32 waveforms."""
    out = embedder.model.encode(
        [{"array": w, "sampling_rate": RATE} for w in waveforms], batch_size=batch_size, convert_to_numpy=True
    )
    return out / np.linalg.norm(out, axis=-1, keepdims=True)
