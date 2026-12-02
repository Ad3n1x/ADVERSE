from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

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


def _search_one(engine: str, query: str, max_results: int, region: str) -> dict[str, Any]:
    try:
        rows = DDGS(timeout=12).text(
            query,
            region=region,
            safesearch="moderate",
            max_results=max_results,
            backend=engine,
        )
        results = []
        for row in rows or []:
            url = str(row.get("href") or row.get("url") or "").strip()
            if not url.startswith(("https://", "http://")):
                continue
            results.append({
                "title": str(row.get("title") or "Untitled search result")[:240],
                "url": url[:2048],
                "description": str(row.get("body") or row.get("snippet") or "")[:1200],
                "publisher": "",
                "provider": ENGINE_LABELS[engine],
            })
        return {"engine": engine, "provider": ENGINE_LABELS[engine], "results": results}
    except Exception:
        return {
            "engine": engine,
            "provider": ENGINE_LABELS[engine],
            "results": [],
            "error": "This search engine is temporarily unavailable or rate-limited.",
        }


def search_major_engines(
    query: str,
    engines: list[str] | None = None,
    max_results: int = 6,
    region: str = "wt-wt",
) -> dict[str, Any]:
    selected = list(dict.fromkeys(engines or DEFAULT_ENGINES))
    selected = [engine for engine in selected if engine in ENGINE_LABELS][:len(ENGINE_LABELS)]
    if not selected:
        return {"engines": [], "results": [], "errors": []}

    results_by_engine: dict[str, dict[str, Any]] = {}
    with ThreadPoolExecutor(max_workers=min(4, len(selected))) as executor:
        futures = {
            executor.submit(_search_one, engine, query, max_results, region): engine
            for engine in selected
        }
        for future in as_completed(futures):
            engine = futures[future]
            try:
                results_by_engine[engine] = future.result()
            except Exception:
                results_by_engine[engine] = {
                    "engine": engine,
                    "provider": ENGINE_LABELS[engine],
                    "results": [],
                    "error": "This search engine is temporarily unavailable.",
                }

    ordered = [results_by_engine[engine] for engine in selected]
    return {
        "engines": ordered,
        "results": [item for group in ordered for item in group["results"]],
        "errors": [
            {"provider": group["provider"], "error": group["error"]}
            for group in ordered if group.get("error")
        ],
        "provider": "DDGS multi-engine search",
    }
