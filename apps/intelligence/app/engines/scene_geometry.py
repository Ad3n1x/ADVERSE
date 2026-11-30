from __future__ import annotations

import numpy as np
import trimesh


def build_scene_geometry(nodes: list[dict], links: list[dict]) -> dict:
    """Build a lightweight 3D mesh scene and return its size and bounds."""
    scene = trimesh.Scene()
    point_by_id = {
        str(node["id"]): np.asarray([node["x"], node["y"], node["z"]], dtype=float)
        for node in nodes
    }

    for index, node in enumerate(nodes):
        sphere = trimesh.creation.icosphere(subdivisions=1, radius=2.0)
        sphere.apply_translation(point_by_id[str(node["id"])])
        scene.add_geometry(sphere, geom_name=f"item-{index}", node_name=f"item-{index}")

    connection_meshes = 0
    for index, link in enumerate(links):
        start = point_by_id.get(str(link["source"]))
        end = point_by_id.get(str(link["target"]))
        if start is None or end is None:
            continue
        direction = end - start
        length = float(np.linalg.norm(direction))
        if length < 0.001:
            continue
        mesh = trimesh.creation.cylinder(radius=0.22, height=length, sections=6)
        transform = trimesh.geometry.align_vectors([0, 0, 1], direction)
        if transform is None:
            transform = np.eye(4)
        transform[:3, 3] = (start + end) / 2
        mesh.apply_transform(transform)
        scene.add_geometry(mesh, geom_name=f"connection-{index}", node_name=f"connection-{index}")
        connection_meshes += 1

    bounds = scene.bounds
    return {
        "engine": "trimesh",
        "itemMeshes": len(nodes),
        "connectionMeshes": connection_meshes,
        "geometryCount": len(scene.geometry),
        "bounds": bounds.tolist() if bounds is not None else [],
    }
