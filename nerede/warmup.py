"""Load each model once, either in a background warm-up at startup or on the first request that needs it, and keep
track of how far along they are so /api/health can show it.

States: off (this server cannot run it), waiting (not loaded yet), loading, ready, error.
A request that needs a model another thread is loading waits for it up to `wait_s`, then gets NotReady (the API
answers 503). A model that failed to load stays in error with a short message until the server restarts.
"""

from __future__ import annotations

import logging
import threading
import time
from collections.abc import Callable

log = logging.getLogger("uvicorn.error")  # uvicorn prints this one, so warm-up shows up next to its log lines

# What the audience reads in an error message.
LABELS = {
    "text": "text model",
    "vision": "photo model",
    "detector": "object detector",
    "audio": "sound model",
    "clips": "sound model",
    "projection": "galaxy view",
}


class NotReady(Exception):
    def __init__(self, name: str, loading: bool, error: str | None = None):
        label = LABELS.get(name, name)
        if loading:
            message = f"the {label} is still loading, try again in a few seconds"
        else:
            message = f"the {label} could not be loaded ({error}), check the server log and restart it"
        super().__init__(message)
        self.name, self.loading, self.error, self.message = name, loading, error, message


class Models:
    def __init__(self, wait_s: float = 20.0):
        self.wait_s = wait_s
        self.state: dict[str, str] = {}
        self.errors: dict[str, str] = {}
        self._values: dict[str, object] = {}
        self._cond = threading.Condition()
        self._warm_up_thread = threading.local()  # the warm-up waits as long as it takes, requests only wait_s
        self._started: float | None = None
        self._finished: float | None = None

    def add(self, name: str, available: bool = True) -> None:
        with self._cond:
            self.state.setdefault(name, "waiting" if available else "off")

    def get(self, name: str, build: Callable[[], object], wait_s: float | None = None) -> object:
        """The model called `name`, built with `build()` if nobody has built it yet. Exactly one copy is built,
        however many threads ask at the same time."""
        if wait_s is None and not getattr(self._warm_up_thread, "active", False):
            wait_s = self.wait_s
        with self._cond:
            if self.state.get(name) == "loading":
                self._cond.wait_for(lambda: self.state[name] != "loading", timeout=wait_s)
                if self.state[name] == "loading":
                    raise NotReady(name, loading=True)
            if self.state.get(name) == "ready":
                return self._values[name]
            if self.state.get(name) == "error":
                raise NotReady(name, loading=False, error=self.errors[name])
            self.state[name] = "loading"
        try:
            value = build()
        except Exception as e:
            if isinstance(e, NotReady) and e.loading:
                # A model this one needs is still loading on another thread: try again later, do not fail for good.
                with self._cond:
                    self.state[name] = "waiting"
                    self._cond.notify_all()
                raise
            log.exception("could not load %s", name)
            with self._cond:
                cause = e.error if isinstance(e, NotReady) else str(e) or type(e).__name__
                self.state[name], self.errors[name] = "error", cause[:200]
                self._cond.notify_all()
            raise NotReady(name, loading=False, error=self.errors[name]) from e
        with self._cond:
            self._values[name], self.state[name] = value, "ready"
            self._cond.notify_all()
        return value

    def warm_up(self, steps: list[tuple[str, Callable[[], object]]]) -> threading.Thread:
        """Run each step (a function that ends up calling get) in order on a background thread. A step that fails
        is reported as error and the rest still run."""

        def run():
            self._warm_up_thread.active = True
            for name, step in steps:
                if self.state.get(name) == "off":
                    continue
                try:
                    step()
                except NotReady:
                    pass  # already logged and recorded by get
                except Exception as e:  # a step that failed outside get
                    log.exception("warm-up step %s failed", name)
                    with self._cond:
                        self.state[name], self.errors[name] = "error", (str(e) or type(e).__name__)[:200]
            self._finished = time.perf_counter()
            log.info("warm-up done in %.1f s: %s", self._finished - self._started, self.state)

        self._started = time.perf_counter()
        thread = threading.Thread(target=run, name="warmup", daemon=True)
        thread.start()
        return thread

    def status(self) -> dict:
        """For /api/health: the state of each model, the error messages, and the seconds the warm-up has run."""
        with self._cond:
            out = {"models": dict(self.state), "warmup_s": None}
            if self.errors:
                out["model_errors"] = dict(self.errors)
        if self._started is not None:
            out["warmup_s"] = round((self._finished or time.perf_counter()) - self._started, 1)
        return out
