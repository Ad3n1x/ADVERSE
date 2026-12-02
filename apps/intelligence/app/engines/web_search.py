from __future__ import annotations

import re
import threading
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any
from urllib.parse import urlsplit, urlunsplit

from ddgs import DDGS


ENGINE_LABELS = {
    "bing": "Bing Search (DDGS)",
    "brave": "Brave Search (DDGS)",
    "duckduckgo": "DuckDuckGo Search (DDGS)",
    "mojeek": "Mojeek Search (DDGS)",
    "yahoo": "Yahoo Search (DDGS)",
    "yandex": "Yandex Search (DDGS)",
}
DEFAULT_ENGINES = tuple(ENGINE_LABELS)
MAX_QUERY_LENGTH = 300
MAX_RESULTS_PER_ENGINE = 10
ENGINE_TIMEOUT_SECONDS = 12
CIRCUIT_COOLDOWN_SECONDS = 90
MAX_FAILURES_BEFORE_OPEN = 3

# Process-local protection. It prevents repeatedly calling a provider that is
# clearly failing; it is deliberately not presented as a global health signal.
_circuit_lock = threading.Lock()
_circuit_state: dict[str, dict[str, float | int]] = {
    name: {"failures": 0, "open_until": 0.0} for name in DEFAULT_ENGINES
}


def _safe_url(value: Any) -> str | None:
    raw = str(value or "").strip()
    if len(raw) > 2048 or not raw.startswith(("https://", "http://")):
        return None
    try:
        parsed = urlsplit(raw)
        if not parsed.hostname or parsed.username or parsed.password:
            return None
        host = parsed.hostname.lower().rstrip(".")
        if host in {"localhost", "localhost.localdomain"} or host.endswith(".localhost") or host.endswith(".local"):
            return None
        if re.search(r"[\x00-\x20<>\"{}|\\^]", raw):
            return None
        # Strip fragments and common tracking parameters, retaining meaningful query values.
        tracking = re.compile(r"^(utm_.+|gclid|dclid|fbclid|msclkid|yclid|mc_cid|mc_eid)$", re.I)
        query_parts = [
            part for part in parsed.query.split("&")
            if part and not tracking.match(part.split("=", 1)[0])
        ]
        return urlunsplit((parsed.scheme.lower(), parsed.netloc.lower(), parsed.path or "/", "&".join(query_parts), ""))
    except Exception:
        return None


def _circuit_open(engine: str) -> bool:
    with _circuit_lock:
        state = _circuit_state[engine]
        if float(state["open_until"]) > time.monotonic():
            return True
        if float(state["open_until"]) > 0:
            state["open_until"] = 0.0
            state["failures"] = 0
        return False


def _record_success(engine: str) -> None:
    with _circuit_lock:
        _circuit_state[engine] = {"failures": 0, "open_until": 0.0}


def _record_failure(engine: str) -> None:
    with _circuit_lock:
        state = _circuit_state[engine]
        failures = int(state["failures"]) + 1
        state["failures"] = failures
        if failures >= MAX_FAILURES_BEFORE_OPEN:
            state["open_until"] = time.monotonic() + CIRCUIT_COOLDOWN_SECONDS


def _search_one(engine: str, query: str, max_results: int, region: str) -> dict[str, Any]:
    if _circuit_open(engine):
        return {
            "engine": engine,
            "provider": ENGINE_LABELS[engine],
            "results": [],
            "status": "circuit_open",
            "error": "Temporarily paused after repeated provider failures.",
        }

    try:
        rows = DDGS(timeout=ENGINE_TIMEOUT_SECONDS).text(
            query,
            region=region,
            safesearch="moderate",
            max_results=max_results,
            backend=engine,
        )
        results = []
        seen = set()
        for row in rows or []:
            url = _safe_url((row or {}).get("href") or (row or {}).get("url"))
            if not url or url in seen:
                continue
            seen.add(url)
            title = re.sub(r"\s+", " ", str(row.get("title") or "Untitled search result")).strip()[:240]
            description = re.sub(r"\s+", " ", str(row.get("body") or row.get("snippet") or "")).strip()[:1200]
            results.append({
                "title": title or "Untitled search result",
                "url": url,
                "description": description,
                "publisher": "",
                "provider": ENGINE_LABELS[engine],
            })
            if len(results) >= max_results:
                break
        _record_success(engine)
        return {
            "engine": engine,
            "provider": ENGINE_LABELS[engine],
            "results": results,
            "status": "ok" if results else "empty",
        }
    except Exception as exc:
        # Avoid retrying explicit rate-limit and access-denied responses.
        message = str(exc).lower()
        throttled = any(term in message for term in ("429", "rate limit", "too many requests", "403", "forbidden", "captcha"))
        if not throttled:
            try:
                time.sleep(0.25)
                rows = DDGS(timeout=ENGINE_TIMEOUT_SECONDS).text(
                    query,
                    region=region,
                    safesearch="moderate",
                    max_results=max_results,
                    backend=engine,
                )
                results = []
                seen = set()
                for row in rows or []:
                    url = _safe_url((row or {}).get("href") or (row or {}).get("url"))
                    if not url or url in seen:
                        continue
                    seen.add(url)
                    results.append({
                        "title": re.sub(r"\s+", " ", str(row.get("title") or "Untitled search result")).strip()[:240],
                        "url": url,
                        "description": re.sub(r"\s+", " ", str(row.get("body") or row.get("snippet") or "")).strip()[:1200],
                        "publisher": "",
                        "provider": ENGINE_LABELS[engine],
                    })
                    if len(results) >= max_results:
                        break
                _record_success(engine)
                return {
                    "engine": engine,
                    "provider": ENGINE_LABELS[engine],
                    "results": results,
                    "status": "ok" if results else "empty",
                    "retried": True,
                }
            except Exception:
                pass
        _record_failure(engine)
        return {
            "engine": engine,
            "provider": ENGINE_LABELS[engine],
            "results": [],
            "status": "rate_limited" if throttled else "unavailable",
            "error": "This provider is unavailable or rate-limited; other engines will continue.",
        }


def search_major_engines(
    query: str,
    engines: list[str] | None = None,
    max_results: int = 6,
    region: str = "wt-wt",
) -> dict[str, Any]:
    query = re.sub(r"\s+", " ", str(query or "")).strip()[:MAX_QUERY_LENGTH]
    if len(query) < 2:
        return {"engines": [], "results": [], "errors": [], "provider": "DDGS multi-engine search"}

    requested = list(dict.fromkeys(engines or DEFAULT_ENGINES))
    selected = [engine for engine in requested if engine in ENGINE_LABELS][:len(ENGINE_LABELS)]
    if not selected:
        return {"engines": [], "results": [], "errors": [], "provider": "DDGS multi-engine search"}

    max_results = max(1, min(MAX_RESULTS_PER_ENGINE, int(max_results)))
    region = str(region or "wt-wt")[:12]
    results_by_engine: dict[str, dict[str, Any]] = {}
    with ThreadPoolExecutor(max_workers=min(6, len(selected))) as executor:
        futures = {
            executor.submit(_search_one, engine, query, max_results, region): engine
            for engine in selected
        }
        for future in as_completed(futures):
            engine = futures[future]
            try:
                results_by_engine[engine] = future.result()
            except Exception:
                _record_failure(engine)
                results_by_engine[engine] = {
                    "engine": engine,
                    "provider": ENGINE_LABELS[engine],
                    "results": [],
                    "status": "unavailable",
                    "error": "This provider is unavailable; other engines will continue.",
                }

    ordered = [results_by_engine[engine] for engine in selected]
    merged: dict[str, dict[str, Any]] = {}
    for group in ordered:
        for item in group["results"]:
            url = item["url"]
            existing = merged.get(url)
            if existing:
                existing["providers"] = list(dict.fromkeys(existing["providers"] + [item["provider"]]))
                if len(item["description"]) > len(existing["description"]):
                    existing["description"] = item["description"]
                if len(item["title"]) > len(existing["title"]):
                    existing["title"] = item["title"]
            else:
                merged[url] = {**item, "providers": [item["provider"]]}

    errors = [
        {"provider": group["provider"], "status": group["status"], "error": group.get("error")}
        for group in ordered if group["status"] in {"unavailable", "rate_limited", "circuit_open"}
    ]
    return {
        "engines": ordered,
        "results": list(merged.values()),
        "errors": errors,
        "provider": "DDGS multi-engine search",
        "meta": {
            "requestedEngines": len(selected),
            "successfulEngines": sum(group["status"] in {"ok", "empty"} for group in ordered),
            "failedEngines": len(errors),
            "deduplicated": sum(len(group["results"]) for group in ordered) - len(merged),
            "note": "Engine availability and index coverage vary. Provider overlap is possible; this is not exhaustive whole-web coverage.",
        },
    }
