from __future__ import annotations

from urllib.parse import urlsplit


def summarize_evidence(sources: list[dict], duplicate_groups: list[dict]) -> dict:
    domains = set()
    dated = 0
    for source in sources:
        try:
            host = (urlsplit(str(source.get("url") or "")).hostname or "").casefold()
            if host:
                domains.add(host.removeprefix("www."))
        except ValueError:
            pass
        if source.get("publishedAt"):
            dated += 1

    count = len(sources)
    independent = len(domains)
    return {
        "sourceCount": count,
        "differentWebsites": independent,
        "sourcesWithDates": dated,
        "possibleDuplicatePairs": len(duplicate_groups),
        "shortSummary": (
            f"{count} sources from {independent} different websites; "
            f"{dated} include a publication date; "
            f"{len(duplicate_groups)} possible repeated pairs to review."
        ),
        "notice": "These checks describe the collected material. They do not prove that a source or claim is true.",
    }
