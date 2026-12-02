from __future__ import annotations

import hmac
import os
from typing import Annotated, Literal

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from .engines.scene_geometry import build_scene_geometry
from .engines.spatial_layout import build_spatial_layout
from .engines.research_analysis import analyze_research

app = FastAPI(
    title="ADVERSE Python intelligence service",
    docs_url=None,
    redoc_url=None,
)


class GraphItem(BaseModel):
    id: str = Field(min_length=1, max_length=160)
    kind: str = Field(default="item", max_length=40)


class GraphConnection(BaseModel):
    source: str = Field(min_length=1, max_length=160)
    target: str = Field(min_length=1, max_length=160)


class LayoutRequest(BaseModel):
    nodes: list[GraphItem] = Field(min_length=1, max_length=160)
    links: list[GraphConnection] = Field(default_factory=list, max_length=500)

class ResearchSource(BaseModel):
    id: str = Field(min_length=1, max_length=2048)
    url: str = Field(min_length=1, max_length=2048)
    title: str = Field(default="", max_length=500)
    excerpt: str = Field(default="", max_length=2000)
    publisher: str = Field(default="", max_length=240)
    publishedAt: str | None = Field(default=None, max_length=40)


class ResearchAnalysisRequest(BaseModel):
    query: str = Field(min_length=2, max_length=500)
    sources: list[ResearchSource] = Field(min_length=1, max_length=24)


@app.get("/health")
def health():
    return {"ok": True, "service": "adverse-python-intelligence"}


@app.post("/v1/layout")
def create_layout(
    payload: LayoutRequest,
    engine_key: Annotated[str | None, Header(alias="X-ADVERSE-ENGINE-KEY")] = None,
):
    expected_key = os.getenv("ADVERSE_ENGINE_KEY", "")
    if not expected_key:
        raise HTTPException(status_code=503, detail="Python service key is not configured.")
    if not engine_key or not hmac.compare_digest(engine_key, expected_key):
        raise HTTPException(status_code=401, detail="Not allowed.")

    nodes = [item.model_dump() for item in payload.nodes]
    links = [item.model_dump() for item in payload.links]
    ids = [item["id"] for item in nodes]
    if len(ids) != len(set(ids)):
        raise HTTPException(status_code=422, detail="Map item IDs must be unique.")

    positions = build_spatial_layout(nodes, links)
    scene = build_scene_geometry(positions, links)
    return {
        "nodes": positions,
        "scene": scene,
        "message": "3D positions created.",
    }

@app.post("/v1/analyze")
def analyze_sources(
    payload: ResearchAnalysisRequest,
    engine_key: Annotated[str | None, Header(alias="X-ADVERSE-ENGINE-KEY")] = None,
):
    expected_key = os.getenv("ADVERSE_ENGINE_KEY", "")
    if not expected_key:
        raise HTTPException(status_code=503, detail="3D service key is not configured.")
    if not engine_key or not hmac.compare_digest(engine_key, expected_key):
        raise HTTPException(status_code=401, detail="Not allowed.")

    sources = [item.model_dump() for item in payload.sources]
    return analyze_research(payload.query, sources)


class GoogleSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=300)
    maxResults: int = Field(default=8, ge=1, le=10)
    region: str = Field(default="ng", min_length=2, max_length=8)


@app.post("/v1/search/google")
def google_web_search(
    payload: GoogleSearchRequest,
    engine_key: Annotated[str | None, Header(alias="X-ADVERSE-ENGINE-KEY")] = None,
):
    expected_key = os.getenv("ADVERSE_ENGINE_KEY", "")
    if not expected_key:
        raise HTTPException(status_code=503, detail="Python service key is not configured.")
    if not engine_key or not hmac.compare_digest(engine_key, expected_key):
        raise HTTPException(status_code=401, detail="Not allowed.")

    # Google scraping is an optional discovery signal, not a source-verification step.
    try:
        from googlesearch import search
        results = []
        for item in search(
            payload.query,
            num_results=payload.maxResults,
            lang="en",
            region=payload.region,
            advanced=True,
            sleep_interval=1,
        ):
            url = str(getattr(item, "url", "") or "").strip()
            if not url.startswith(("https://", "http://")):
                continue
            results.append({
                "title": str(getattr(item, "title", "") or "Untitled Google result")[:240],
                "url": url[:2048],
                "description": str(getattr(item, "description", "") or "")[:1200],
                "publisher": "",
                "provider": "Google Search (googlesearch-python)",
            })
            if len(results) >= payload.maxResults:
                break
        return {
            "results": results,
            "provider": "Google Search (googlesearch-python)",
            "count": len(results),
            "note": "Unofficial public search extraction. Results may be incomplete or unavailable due to rate limits; relevance does not establish source credibility.",
        }
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Google search is temporarily unavailable or rate-limited.",
        ) from exc


class MultiEngineSearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=300)
    engines: list[Literal["bing", "brave", "duckduckgo", "mojeek", "yahoo", "yandex"]] = Field(
        default=["bing", "brave", "duckduckgo", "mojeek", "yahoo", "yandex"],
        min_length=1,
        max_length=6,
    )
    maxResults: int = Field(default=6, ge=1, le=10)
    region: str = Field(default="wt-wt", min_length=2, max_length=12)


@app.post("/v1/search/engines")
def search_major_web_engines(
    payload: MultiEngineSearchRequest,
    engine_key: Annotated[str | None, Header(alias="X-ADVERSE-ENGINE-KEY")] = None,
):
    expected_key = os.getenv("ADVERSE_ENGINE_KEY", "")
    if not expected_key:
        raise HTTPException(status_code=503, detail="Python service key is not configured.")
    if not engine_key or not hmac.compare_digest(engine_key, expected_key):
        raise HTTPException(status_code=401, detail="Not allowed.")

    from .engines.web_search import search_major_engines

    return search_major_engines(
        payload.query,
        engines=payload.engines,
        max_results=payload.maxResults,
        region=payload.region,
    )
