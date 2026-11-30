import unittest

from app.engines.research_analysis import analyze_research


class ResearchAnalysisTests(unittest.TestCase):
    def test_research_analysis_ranks_and_summarizes_sources(self):
        sources = [
            {
                "id": "a",
                "url": "https://example.org/report",
                "title": "Solar energy costs in 2026",
                "excerpt": "The agency announced that solar energy costs fell by 12 percent in 2026.",
                "publisher": "Example Research",
                "publishedAt": "2026-01-01",
            },
            {
                "id": "b",
                "url": "https://news.example.net/solar",
                "title": "A general technology story",
                "excerpt": "A short unrelated page about a different subject.",
                "publisher": "Example News",
            },
        ]
        result = analyze_research("solar energy costs 2026", sources)
        self.assertEqual(result["summary"]["sourceCount"], 2)
        self.assertEqual(result["rankedSources"][0]["id"], "a")
        self.assertTrue(result["claimCandidates"])
        self.assertEqual(result["summary"]["differentWebsites"], 2)

    def test_possible_duplicate_pages_are_flagged(self):
        sources = [
            {"id": "a", "url": "https://example.org/news", "title": "School announces new engineering programme", "excerpt": "The university announced a new engineering programme."},
            {"id": "b", "url": "https://example.org/news/", "title": "School announces new engineering programme", "excerpt": "The university announced a new engineering programme."},
        ]
        result = analyze_research("engineering programme", sources)
        self.assertTrue(result["possibleDuplicates"])


if __name__ == "__main__":
    unittest.main()
