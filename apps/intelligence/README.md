# ADVERSE Python intelligence service

This service helps ADVERSE sort and review research results, and arrange connected items in 3D. The website still uses React and Three.js to display the map; Python calculates the positions and builds a matching 3D scene.

## What it uses

- **NetworkX + NumPy:** places connected items in a 3D layout.
- **Trimesh:** builds 3D shapes for items and their connections.
- **Python research checks:** sort results, flag possible duplicates, find name candidates, and collect statements worth reviewing.

The research checks are suggestions only. A high score does not mean a page or claim is true.
- **FastAPI:** lets the existing Node.js API request a layout.

The 3D layout receives item IDs and connection IDs only. The research review receives public page titles, links, short previews and dates. It does not receive account details or private user data.

## Run it on Windows

From this folder:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:ADVERSE_ENGINE_KEY = "use-a-long-local-secret"
uvicorn app.main:app --reload --port 8000
```

Then set these values in the Node API environment:

```env
INTELLIGENCE_SERVICE_URL=http://localhost:8000
INTELLIGENCE_SERVICE_KEY=use-the-same-local-secret
```

Keep the key private. Do not commit it to GitHub.

## Tests

```powershell
python -m compileall -q app
python -m unittest discover -s tests -v
```

## Limits

The layout endpoint accepts up to 160 items and 500 connections per request. This keeps the 3D calculation manageable on the hosting service. The Render free service may sleep when unused; the first request after a quiet period can take longer while it starts.
