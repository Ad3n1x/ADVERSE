from __future__ import annotations

import re


CLAIM_CUES = {
    "announced", "reported", "said", "confirmed", "published", "opened",
    "closed", "launched", "approved", "rejected", "increased", "decreased",
    "reached", "cost", "requires", "includes", "began", "ended",
}


def extract_claim_candidates(sources: list[dict]) -> list[dict]:
    candidates: dict[str, dict] = {}
    for source in sources:
        source_id = str(source.get("id") or source.get("url") or "")
        text = str(source.get("excerpt") or "")
        sentences = re.split(r"(?<=[.!?])\s+", text)
        for sentence in sentences:
            clean = re.sub(r"\s+", " ", sentence).strip(" -•")
            words = re.findall(r"\b[\w'-]+\b", clean)
            if not 7 <= len(words) <= 45:
                continue
            lower = clean.casefold()
            if not any(cue in lower for cue in CLAIM_CUES) and not re.search(r"\d", clean):
                continue
            key = re.sub(r"\W+", " ", lower).strip()
            if len(key) < 24:
                continue
            item = candidates.setdefault(key, {"text": clean[:600], "sourceIds": [], "type": "claim candidate"})
            if source_id and source_id not in item["sourceIds"]:
                item["sourceIds"].append(source_id)

    return sorted(candidates.values(), key=lambda item: (-len(item["sourceIds"]), item["text"]))[:30]
