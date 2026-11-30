from __future__ import annotations

import re
from difflib import SequenceMatcher
from urllib.parse import urlsplit, urlunsplit


def _clean(value: str) -> str:
    return re.sub(r"\W+", " ", str(value or "").casefold()).strip()


def _url_key(value: str) -> str:
    try:
        parsed = urlsplit(str(value or ""))
        host = parsed.netloc.casefold().removeprefix("www.")
        path = parsed.path.rstrip("/")
        return urlunsplit((parsed.scheme.casefold(), host, path, "", ""))
    except ValueError:
        return ""


def find_possible_duplicates(sources: list[dict], threshold: float = 0.88) -> list[dict]:
    groups = []
    for left in range(len(sources)):
        a = sources[left]
        a_id = str(a.get("id") or a.get("url") or left)
        a_url = _url_key(a.get("url", ""))
        a_text = _clean(str(a.get("title") or "") + " " + str(a.get("excerpt") or ""))
        for right in range(left + 1, len(sources)):
            b = sources[right]
            b_id = str(b.get("id") or b.get("url") or right)
            b_url = _url_key(b.get("url", ""))
            b_text = _clean(str(b.get("title") or "") + " " + str(b.get("excerpt") or ""))
            same_url = bool(a_url and a_url == b_url)
            similarity = SequenceMatcher(None, a_text, b_text).ratio() if a_text and b_text else 0.0
            if same_url or similarity >= threshold:
                groups.append({
                    "firstId": a_id,
                    "secondId": b_id,
                    "similarity": round(1.0 if same_url else similarity, 3),
                    "reason": "same page address" if same_url else "very similar title or text",
                })
    return groups
