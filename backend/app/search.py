"""GET /api/search: place search through Nominatim (api.md §2.8).

Follows the Nominatim usage policy: an identifying User-Agent, at most 1 request per second
(all requests share one lock), and results cached for 24 hours.
"""

from __future__ import annotations

import threading
import time
from collections import OrderedDict
from typing import Callable

import httpx
import shapely
from fastapi import APIRouter, Query, Request
from shapely.geometry import mapping, shape

from app.errors import ApiError
from app.meta import build_meta

router = APIRouter(prefix="/api")

CACHE_TTL_S = 24 * 3600
CACHE_MAX = 2000
MIN_INTERVAL_S = 1.0
MAX_VERTICES = 2000


class Nominatim:
    def __init__(self, url: str, user_agent: str, transport: httpx.BaseTransport | None = None,
                 clock: Callable[[], float] = time.monotonic, sleep: Callable[[float], None] = time.sleep):
        self.url = url
        self.client = httpx.Client(transport=transport, timeout=10.0, headers={"User-Agent": user_agent})
        self.clock, self.sleep = clock, sleep
        self.lock = threading.Lock()
        self.last_request = -MIN_INTERVAL_S
        self.cache: OrderedDict[tuple, tuple[float, list]] = OrderedDict()

    def search(self, q: str, limit: int) -> list[dict]:
        key = (" ".join(q.lower().split()), limit)
        with self.lock:
            hit = self.cache.get(key)
            if hit and hit[0] > self.clock():
                self.cache.move_to_end(key)
                return hit[1]
            wait = self.last_request + MIN_INTERVAL_S - self.clock()
            if wait > 0:
                self.sleep(wait)
            self.last_request = self.clock()
            try:
                r = self.client.get(self.url, params={"q": q, "format": "jsonv2", "limit": limit,
                                                      "polygon_geojson": 1, "polygon_threshold": 0.001})
                r.raise_for_status()
                raw = r.json()
                if not isinstance(raw, list):
                    raise ValueError("unexpected response")
                results = [_place(item) for item in raw]
            except (httpx.HTTPError, ValueError, KeyError, TypeError):
                raise ApiError(502, "upstream_error", "Place search is unavailable right now; try again shortly.",
                               {"upstream": "nominatim"}) from None
            self.cache[key] = (self.clock() + CACHE_TTL_S, results)
            if len(self.cache) > CACHE_MAX:
                self.cache.popitem(last=False)
            return results


def _vertices(geom) -> int:
    return int(shapely.get_num_coordinates(geom))


def _simplified(geometry: dict | None) -> dict | None:
    """Polygons only (the UI offers a radius for points), at most 2 000 vertices."""
    if not geometry or geometry.get("type") not in ("Polygon", "MultiPolygon"):
        return None
    geom = shape(geometry)
    if not geom.is_valid:
        geom = shapely.make_valid(geom)
    tolerance = 0.0005
    while _vertices(geom) > MAX_VERTICES:
        geom = geom.simplify(tolerance, preserve_topology=True)
        tolerance *= 2
    return mapping(geom) if geom.geom_type in ("Polygon", "MultiPolygon") else None


def _place(item: dict) -> dict:
    south, north, west, east = (float(v) for v in item["boundingbox"])  # Nominatim order
    display = item["display_name"]
    return {
        "name": item.get("name") or display.split(",")[0],
        "display_name": display,
        "kind": item.get("addresstype") or item.get("type"),
        "centroid": [float(item["lon"]), float(item["lat"])],
        "bbox": [west, south, east, north],
        "geometry": _simplified(item.get("geojson")),
    }


@router.get("/search")
def search(request: Request, q: str = Query(min_length=1, max_length=200),
           limit: int = Query(default=5, ge=1, le=10)):
    if not q.strip():
        raise ApiError(400, "bad_request", "q is empty.")
    results = request.app.state.search.search(q.strip(), limit)
    return {"results": results, "meta": build_meta(request.app.state.data.data_version())}
