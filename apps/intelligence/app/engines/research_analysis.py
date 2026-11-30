from __future__ import annotations

from urllib.parse import urlsplit

from .claim_analysis import extract_claim_candidates
from .duplicate_detection import find_possible_duplicates
from .entity_extraction import extract_entity_candidates
from .evidence_analysis import summarize_evidence
from .query_analysis import analyze_query
from .relevance_ranking import rank_sources


def analyze_research(query: str, sources: list[dict]) -> dict:
    query_info = analyze_query(query)
    ranked = rank_sources(query, sources)
    duplicate_pairs = find_possible_duplicates(sources)
    entities = extract_entity_candidates(sources)
    claims = extract_claim_candidates(sources)
    evidence_summary = summarize_evidence(sources, duplicate_pairs)

    duplicate_by_id = {}
    for pair in duplicate_pairs:
        duplicate_by_id.setdefault(pair["secondId"], pair["firstId"])

    ranked_sources = []
    for item in ranked:
        source = next((candidate for candidate in sources if str(candidate.get("id") or candidate.get("url") or "") == item["id"]), {})
        try:
            domain = (urlsplit(str(source.get("url") or "")).hostname or "").removeprefix("www.")
        except ValueError:
            domain = ""
        ranked_sources.append({
            **item,
            "domain": domain,
            "possibleDuplicateOf": duplicate_by_id.get(item["id"]),
        })

    return {
        "query": query_info,
        "rankedSources": ranked_sources,
        "possibleDuplicates": duplicate_pairs[:40],
        "entityCandidates": entities,
        "claimCandidates": claims,
        "summary": evidence_summary,
        "limits": [
            "Relevance scores only help sort the results; they are not truth or trust scores.",
            "Similar pages are marked as possible duplicates, not confirmed copies.",
            "Names and claims are suggestions for review, not verified facts.",
        ],
    }
