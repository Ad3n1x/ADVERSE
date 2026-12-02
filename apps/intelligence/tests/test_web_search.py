import unittest
from unittest.mock import patch

from app.engines import web_search


class MultiEngineSearchTests(unittest.TestCase):
    def test_safe_url_rejects_non_http_and_credentials(self):
        self.assertIsNone(web_search._safe_url("javascript:alert(1)"))
        self.assertIsNone(web_search._safe_url("https://user:pass@example.com/path"))
        self.assertIsNone(web_search._safe_url("http://localhost/private"))

    def test_safe_url_removes_tracking_and_fragment(self):
        self.assertEqual(
            web_search._safe_url("https://Example.com/path?utm_source=test&id=7#section"),
            "https://example.com/path?id=7",
        )

    @patch("app.engines.web_search._search_one")
    def test_results_are_merged_and_provider_provenance_is_retained(self, search_one):
        search_one.side_effect = [
            {
                "engine": "bing",
                "provider": web_search.ENGINE_LABELS["bing"],
                "results": [{
                    "title": "Example",
                    "url": "https://example.com/page",
                    "description": "Short",
                    "provider": web_search.ENGINE_LABELS["bing"],
                }],
                "status": "ok",
            },
            {
                "engine": "brave",
                "provider": web_search.ENGINE_LABELS["brave"],
                "results": [{
                    "title": "Example page",
                    "url": "https://example.com/page",
                    "description": "A longer description",
                    "provider": web_search.ENGINE_LABELS["brave"],
                }],
                "status": "ok",
            },
        ]
        response = web_search.search_major_engines(
            "example query",
            engines=["bing", "brave"],
            max_results=4,
        )
        self.assertEqual(len(response["results"]), 1)
        self.assertEqual(len(response["results"][0]["providers"]), 2)
        self.assertEqual(response["results"][0]["description"], "A longer description")
        self.assertEqual(response["meta"]["successfulEngines"], 2)
        self.assertEqual(response["meta"]["deduplicated"], 1)

    @patch("app.engines.web_search._search_one")
    def test_one_provider_failure_does_not_discard_other_results(self, search_one):
        search_one.side_effect = [
            {
                "engine": "bing",
                "provider": web_search.ENGINE_LABELS["bing"],
                "results": [],
                "status": "unavailable",
                "error": "Unavailable",
            },
            {
                "engine": "brave",
                "provider": web_search.ENGINE_LABELS["brave"],
                "results": [{
                    "title": "Working result",
                    "url": "https://example.org/",
                    "description": "",
                    "provider": web_search.ENGINE_LABELS["brave"],
                }],
                "status": "ok",
            },
        ]
        response = web_search.search_major_engines(
            "example query",
            engines=["bing", "brave"],
        )
        self.assertEqual(len(response["results"]), 1)
        self.assertEqual(response["meta"]["failedEngines"], 1)
        self.assertEqual(response["meta"]["successfulEngines"], 1)


if __name__ == "__main__":
    unittest.main()
