from __future__ import annotations

import re

STOP_WORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how",
    "in", "into", "is", "it", "of", "on", "or", "that", "the", "this", "to",
    "was", "what", "when", "where", "which", "who", "why", "with",
}


def tokenize(value: str) -> list[str]:
    words = re.findall(r"[\w'-]{2,}", str(value or "").casefold(), flags=re.UNICODE)
    return [word for word in words if word not in STOP_WORDS]


def analyze_query(query: str) -> dict:
    text = re.sub(r"\s+", " ", str(query or "")).strip()
    quoted = re.findall(r'"([^"]{2,100})"|\'([^\']{2,100})\'', text)
    phrases = [left or right for left, right in quoted]
    return {
        "cleanQuery": text[:500],
        "terms": tokenize(text)[:40],
        "phrases": phrases[:8],
    }
