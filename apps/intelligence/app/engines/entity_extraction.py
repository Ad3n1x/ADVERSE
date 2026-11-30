from __future__ import annotations

import re
from urllib.parse import urlsplit

GENERIC = {
    "according to", "read more", "click here", "terms of service",
    "privacy policy", "all rights reserved", "home page",
}
NAME_PATTERN = re.compile(
    r"\b(?:[A-Z][A-Za-z0-9&.'-]+)(?:\s+(?:of|and|the|for|[A-Z][A-Za-z0-9&.'-]+)){1,4}\b"
)


def extract_entity_candidates(sources: list[dict]) -> list[dict]:
    found: dict[str, dict] = {}
    for source in sources:
        url = str(source.get("url") or "")
        try:
            host = urlsplit(url).hostname or ""
            host = host.removeprefix("www.").casefold()
            if host:
                item = found.setdefault(host, {"name": host, "type": "website", "sourceIds": []})
                source_id = str(source.get("id") or url)
                if source_id not in item["sourceIds"]:
                    item["sourceIds"].append(source_id)
        except ValueError:
            pass

        text = str(source.get("title") or "") + ". " + str(source.get("excerpt") or "")
        for match in NAME_PATTERN.findall(text):
            name = re.sub(r"\s+", " ", match).strip(" .,:;")
            if name.casefold() in GENERIC or len(name) < 4:
                continue
            key = name.casefold()
            item = found.setdefault(key, {"name": name, "type": "name candidate", "sourceIds": []})
            source_id = str(source.get("id") or url)
            if source_id not in item["sourceIds"]:
                item["sourceIds"].append(source_id)

    return sorted(found.values(), key=lambda item: (-len(item["sourceIds"]), item["name"].casefold()))[:40]
