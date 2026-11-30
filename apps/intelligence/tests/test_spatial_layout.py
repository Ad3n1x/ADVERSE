import unittest

from app.engines.spatial_layout import build_spatial_layout


class SpatialLayoutTests(unittest.TestCase):
    def test_layout_returns_one_position_per_item(self):
        nodes = [{"id": "a"}, {"id": "b"}, {"id": "c"}]
        links = [{"source": "a", "target": "b"}, {"source": "b", "target": "c"}]
        result = build_spatial_layout(nodes, links, seed=5)
        self.assertEqual([item["id"] for item in result], ["a", "b", "c"])
        self.assertTrue(all(all(isinstance(item[key], float) for key in ("x", "y", "z")) for item in result))

    def test_single_item_is_at_origin(self):
        result = build_spatial_layout([{"id": "solo"}], [])
        self.assertEqual(result[0], {"id": "solo", "x": 0.0, "y": 0.0, "z": 0.0})


if __name__ == "__main__":
    unittest.main()
