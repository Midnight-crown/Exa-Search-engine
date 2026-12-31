from __future__ import annotations

import os
from pathlib import Path
from typing import Literal, Optional
from urllib.parse import urlparse

from dotenv import load_dotenv
from exa_py import Exa
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

# Load backend/.env locally (ignored in production where env vars are injected)
ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)

app = FastAPI(title="Recipe Search Engine API", version="1.0.0")

# CORS configuration for local Vite dev server & future deployed frontend
raw_origins = os.getenv("CORS_ORIGINS", "*").strip()
allowed_origins = (
    ["*"]
    if raw_origins == "*"
    else [o.strip() for o in raw_origins.split(",") if o.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=300)
    num_results: int = Field(default=5, ge=1, le=50)
    search_type: Literal["keyword", "neural", "auto"] = Field(default="auto")
    include_domains: list[str] = Field(
        default_factory=lambda: ["tiktok.com", "instagram.com"]
    )
    exclude_domains: list[str] = Field(default_factory=list)


class SearchResultItem(BaseModel):
    id: str
    title: str
    url: str
    platform: str
    snippet: Optional[str] = None
    published_date: Optional[str] = None
    author: Optional[str] = None
    image: Optional[str] = None
    favicon: Optional[str] = None


class SearchResponse(BaseModel):
    query: str
    search_type: str
    total_returned: int
    results: list[SearchResultItem]


def _normalize_domain(raw: str) -> str:
    """Clean user-supplied domains or URLs down to hostnames (e.g. tiktok.com)."""
    cleaned = raw.strip().lower()
    if not cleaned:
        return ""
    if "://" in cleaned:
        parsed = urlparse(cleaned)
        host = parsed.netloc or parsed.path
    else:
        host = cleaned.split("/")[0]
    if host.startswith("www."):
        host = host[4:]
    return host


def _detect_platform(url: str) -> str:
    host = urlparse(url).netloc.lower()
    if "tiktok.com" in host:
        return "tiktok"
    if "instagram.com" in host:
        return "instagram"
    return "web"


def _extract_snippet(result: object) -> Optional[str]:
    highlights = getattr(result, "highlights", None)
    if highlights and isinstance(highlights, list):
        joined = " … ".join(
            h.strip() for h in highlights if isinstance(h, str) and h.strip()
        )
        if joined:
            return joined
    text = getattr(result, "text", None)
    if isinstance(text, str) and text.strip():
        compact = " ".join(text.split())
        return compact[:420] + ("…" if len(compact) > 420 else "")
    summary = getattr(result, "summary", None)
    if isinstance(summary, str) and summary.strip():
        return summary.strip()
    return None


def _get_exa_client() -> Exa:
    api_key = os.getenv("EXA_API_KEY", "").strip()
    if not api_key or api_key == "your_exa_api_key_here":
        raise HTTPException(
            status_code=500,
            detail="EXA_API_KEY is missing. Add your key to backend/.env and restart the server.",
        )
    return Exa(api_key=api_key)


@app.get("/api/health")
def health_check() -> dict[str, object]:
    api_key = os.getenv("EXA_API_KEY", "").strip()
    return {
        "status": "ok",
        "exa_configured": bool(api_key and api_key != "your_exa_api_key_here"),
    }


@app.post("/api/search", response_model=SearchResponse)
def search_recipes(payload: SearchRequest) -> SearchResponse:
    exa = _get_exa_client()

    include_clean = [
        d for d in (_normalize_domain(x) for x in payload.include_domains) if d
    ]
    exclude_clean = [
        d for d in (_normalize_domain(x) for x in payload.exclude_domains) if d
    ]

    if include_clean and exclude_clean:
        include_clean = [d for d in include_clean if d not in exclude_clean]

    search_kwargs: dict[str, object] = {
        "num_results": payload.num_results,
        "type": payload.search_type,
        "contents": {
            "text": {"max_characters": 600},
            "highlights": {"num_sentences": 2},
        },
    }
    if include_clean:
        search_kwargs["include_domains"] = include_clean
    if exclude_clean:
        search_kwargs["exclude_domains"] = exclude_clean

    try:
        response = exa.search(payload.query, **search_kwargs)
    except Exception as first_err:
        try:
            search_kwargs.pop("contents", None)
            response = exa.search(payload.query, **search_kwargs)
        except Exception as err:
            raise HTTPException(
                status_code=502, detail=f"Exa search failed: {err}"
            ) from first_err

    items: list[SearchResultItem] = []
    seen_urls: set[str] = set()
    for idx, res in enumerate(getattr(response, "results", []) or []):
        url = getattr(res, "url", None) or ""
        if not url or url in seen_urls:
            continue
        seen_urls.add(url)

        title = (getattr(res, "title", None) or "").strip() or url
        items.append(
            SearchResultItem(
                id=str(getattr(res, "id", None) or f"res-{idx}-{hash(url)}"),
                title=title,
                url=url,
                platform=_detect_platform(url),
                snippet=_extract_snippet(res),
                published_date=getattr(res, "published_date", None),
                author=getattr(res, "author", None),
                image=getattr(res, "image", None),
                favicon=getattr(res, "favicon", None),
            )
        )

    return SearchResponse(
        query=payload.query,
        search_type=payload.search_type,
        total_returned=len(items),
        results=items,
    )


# Production single-service convenience: serve built React app if frontend/dist exists
FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"
if FRONTEND_DIST.exists():
    app.mount(
        "/",
        StaticFiles(directory=str(FRONTEND_DIST), html=True),
        name="frontend",
    )
