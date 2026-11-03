# backend

FastAPI app implementing `contracts/api.md`. Reads the files the pipeline writes under `data/`.

```
uv sync
uv run pytest
uv run uvicorn app.main:app --reload      # http://localhost:8000/api/health · docs at /api/docs
```

Settings (environment variables):

| Variable | Default | |
|---|---|---|
| `ALMATAFI_DATA_DIR` | `../data` | where `clean/`, `grid/`, `harmonized/`, `admin/` live |
| `ALMATAFI_CORS_ORIGINS` | `http://localhost:3000` | comma list; add the Vercel URL when deployed |
| `FIRMS_MAP_KEY` | none | FIRMS API key for `/nrt`; stays on the server |

## Areas of interest (`app/aoi.py`)

All five AOI forms (polygon, bbox, point + radius, admin, region) become one polygon. On that polygon:
- **Checks:** at most 2,000 vertices, valid shape, latitudes in range, radius 1–500 km.
- **Area:** geodesic area on WGS84.
- **Cells:** the 0.1° cells whose centre is inside. If fewer than 4, it uses the cells it touches and sets `coarse_warning`.
- **Antimeridian:** shapes crossing 180° are split, and their bbox is written with west > east (RFC 7946). Longitudes past ±180 (as MapLibre can produce) are folded back.
- **Poles:** a circle around a pole is closed along the pole, so it keeps its true size.

Endpoints then call `aoi.check_area(LIMIT_GRID_KM2 | LIMIT_POINTS_KM2, "…")` for the size limits. Admin shapes are read from `data/admin/*.geojson` (features with an `admin_id` property); B3 fills that folder from geoBoundaries.
