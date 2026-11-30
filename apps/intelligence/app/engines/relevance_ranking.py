from __future__ import annotations

import math
from collections import Counter

from .query_analysis import analyze_query, tokenize


def rank_sources(query: str, sources: list[dict]) -> list[dict]:
    query_data = analyze_query(query)
    terms = query_data["terms"]
    documents = [
        tokenize(" ".join(str(source.get(key) or "") for key in ("title", "excerpt", "publisher")))
        for source in sources
    ]
    count = len(documents)
    if not count:
        return []
    average_length = sum(map(len, documents)) / max(1, count)
    document_frequency = Counter(term for document in documents for term in set(document))
    ranked = []

    for source, document in zip(sources, documents):
        frequencies = Counter(document)
        score = 0.0
        for term in terms:
            frequency = frequencies.get(term, 0)
            if not frequency:
                continue
            inverse = math.log(1 + (count - document_frequency[term] + 0.5) / (document_frequency[term] + 0.5))
            denominator = frequency + 1.2 * (0.25 + 0.75 * len(document) / max(1.0, average_length))
            score += inverse * frequency * 2.2 / denominator
        title_terms = set(tokenize(source.get("title", "")))
        score += sum(0.35 for term in terms if term in title_terms)
        ranked.append({
            "id": str(source.get("id") or source.get("url") or ""),
            "relevanceScore": round(score, 4),
        })

    return sorted(ranked, key=lambda item: item["relevanceScore"], reverse=True)
