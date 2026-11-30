from __future__ import annotations

import networkx as nx
import numpy as np


def build_spatial_layout(nodes: list[dict], links: list[dict], seed: int = 23) -> list[dict]:
    """Place connected research items in a balanced 3D layout."""
    graph = nx.Graph()
    ids = [str(node["id"]) for node in nodes]
    graph.add_nodes_from(ids)

    known = set(ids)
    for link in links:
        source = str(link["source"])
        target = str(link["target"])
        if source in known and target in known and source != target:
            graph.add_edge(source, target)

    if len(ids) == 1:
        points = np.zeros((1, 3), dtype=float)
    else:
        positions = nx.spring_layout(
            graph,
            dim=3,
            seed=seed,
            iterations=55,
            scale=100,
        )
        points = np.asarray([positions[item_id] for item_id in ids], dtype=float)
        points -= points.mean(axis=0)
        distances = np.linalg.norm(points, axis=1)
        furthest = float(distances.max()) if len(distances) else 0.0
        if furthest > 0:
            points = points / furthest * 110.0

    return [
        {
            "id": item_id,
            "x": round(float(point[0]), 3),
            "y": round(float(point[1]), 3),
            "z": round(float(point[2]), 3),
        }
        for item_id, point in zip(ids, points)
    ]
