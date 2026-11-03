"use client";

// The explorer map (U2): NASA GIBS imagery (no key needed), the area of interest, the selected
// month's hotspots (click one for details), and drawing a polygon or box with Terra Draw.

import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, MapLayerMouseEvent } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { TerraDraw, TerraDrawPolygonMode, TerraDrawRectangleMode, TerraDrawRenderMode } from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import type { Hotspots } from "@/lib/api";
import { monthLabel } from "@/lib/format";
import { shapeBounds, type Shape } from "@/lib/geo";
import { useSelection } from "@/lib/store";

const GIBS = "gibs://gibs.earthdata.nasa.gov/wmts/epsg3857/best";
maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs"); // see scripts/copy-worker.mjs

// GIBS tiles go through this loader: a few at a time, retried with backoff (MapLibre never
// retries a failed tile), and a tile that keeps failing is drawn transparent instead of
// logging an error. GIBS answers 500 for empty label tiles, which is the usual case.
const BLANK = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0)).buffer;
const MAX_FETCHES = 4;
let active = 0;
const queue: (() => void)[] = [];
async function slot<T>(job: () => Promise<T>): Promise<T> {
  if (active >= MAX_FETCHES) await new Promise<void>((r) => queue.push(r));
  active++;
  try { return await job(); } finally { active--; queue.shift()?.(); }
}
maplibregl.addProtocol("gibs", (params, abort) => slot(async () => {
  const url = `https://${params.url.slice("gibs://".length)}`;
  const tries = url.endsWith(".png") ? 2 : 6; // empty label tiles always fail; imagery is worth waiting for
  for (let attempt = 0; attempt < tries; attempt++) {
    try {
      const res = await fetch(url, { signal: abort.signal });
      if (res.ok) return { data: await res.arrayBuffer() };
      if (res.status < 500) break;
    } catch (e) {
      // GIBS's 500s carry no CORS header, so the browser reports them as a network error.
      if (abort.signal.aborted) throw e;
    }
    if (attempt === tries - 1) break; // no wait after the last try
    // The wait holds a slot, so stop it as soon as MapLibre no longer wants the tile.
    await new Promise<void>((resolve, reject) => {
      const t = setTimeout(resolve, Math.min(4000, 400 * 2 ** attempt) + Math.random() * 300);
      abort.signal.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("aborted", "AbortError")); }, { once: true });
    });
  }
  return { data: BLANK };
}));
const EMPTY: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

const STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    // A dependable dark basemap under the NASA imagery: where a GIBS tile is slow or fails,
    // the map shows this instead of a hole.
    carto: {
      type: "raster", tileSize: 256, maxzoom: 18,
      tiles: ["a", "b", "c"].map((h) => `https://${h}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}.png`),
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>',
    },
    relief: {
      type: "raster", tileSize: 256, maxzoom: 8,
      tiles: [`${GIBS}/BlueMarble_ShadedRelief_Bathymetry/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg`],
      attribution: '<a href="https://earthdata.nasa.gov/gibs">NASA GIBS</a> Blue Marble · fires: <a href="https://firms.modaps.eosdis.nasa.gov/">NASA FIRMS</a>',
    },
    labels: { type: "raster", tileSize: 256, maxzoom: 13, tiles: [`${GIBS}/Reference_Labels_15m/default/GoogleMapsCompatible_Level13/{z}/{y}/{x}.png`] },
    aoi: { type: "geojson", data: EMPTY },
    hotspots: { type: "geojson", data: EMPTY },
  },
  layers: [
    { id: "carto", type: "raster", source: "carto" },
    { id: "relief", type: "raster", source: "relief", paint: { "raster-brightness-max": 0.55, "raster-saturation": -0.35 } },
    { id: "labels", type: "raster", source: "labels", minzoom: 4, paint: { "raster-opacity": 0.85 } },
    { id: "aoi-fill", type: "fill", source: "aoi", paint: { "fill-color": "#4C8DFF", "fill-opacity": 0.08 } },
    { id: "aoi-line", type: "line", source: "aoi", paint: { "line-color": "#4C8DFF", "line-width": 2, "line-dasharray": [3, 2.5] } },
    {
      id: "hotspots", type: "circle", source: "hotspots",
      paint: {
        // Bigger and brighter with fire radiative power.
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 4, ["interpolate", ["linear"], ["get", "frp"], 0, 1.5, 50, 3.5],
                          10, ["interpolate", ["linear"], ["get", "frp"], 0, 4, 50, 9]],
        "circle-color": ["interpolate", ["linear"], ["get", "frp"], 0, "#E0605A", 10, "#FF7A1A", 50, "#FCE3A0"],
        "circle-opacity": 0.9,
        "circle-stroke-color": "#1A0F05", "circle-stroke-width": 0.5,
      },
    },
    {
      id: "hotspot-selected", type: "circle", source: "hotspots", filter: ["==", ["get", "point_id"], ""],
      paint: { "circle-radius": 9, "circle-color": "rgba(0,0,0,0)", "circle-stroke-color": "#FFFFFF", "circle-stroke-width": 2.5 },
    },
  ],
};

type Props = { hotspots?: Hotspots; loading: boolean };
type Tool = "none" | "polygon" | "rectangle";

export default function MapView({ hotspots, loading }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const draw = useRef<TerraDraw | null>(null);
  const [ready, setReady] = useState(false);
  // The shape the map opened on; a different one (a shared link restored a moment later) still gets fitted.
  const opened = useRef<Shape | null | undefined>(undefined);
  const [tool, setTool] = useState<Tool>("none");
  const { shape, aoiLabel, month, hotspot, setAoi, selectHotspot } = useSelection();

  // Create the map once.
  useEffect(() => {
    if (!el.current) return;
    const start = useSelection.getState().shape;
    opened.current = start;
    const m = new maplibregl.Map({
      container: el.current, style: STYLE, maxZoom: 12,
      // Open straight on the area: no zoom animation, so no tiles fetched and thrown away.
      ...(start ? { bounds: shapeBounds(start) as [number, number, number, number], fitBoundsOptions: { padding: 40, maxZoom: 10 } }
                : { center: [0, 20] as [number, number], zoom: 1.5 }),
      attributionControl: { compact: true }, dragRotate: false, pitchWithRotate: false,
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    // style.load, not load: load waits for every tile, and GIBS tiles can be slow.
    m.once("style.load", () => {
      const td = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map: m }),
        modes: [
          new TerraDrawPolygonMode({ styles: { fillColor: "#4C8DFF", fillOpacity: 0.15, outlineColor: "#4C8DFF", closingPointColor: "#FF7A1A" } }),
          new TerraDrawRectangleMode({ styles: { fillColor: "#4C8DFF", fillOpacity: 0.15, outlineColor: "#4C8DFF" } }),
          new TerraDrawRenderMode({ modeName: "static", styles: {} }),
        ],
      });
      td.start();
      td.setMode("static");
      draw.current = td;
      setReady(true);
    });
    m.on("click", "hotspots", (e: MapLayerMouseEvent) => {
      const f = e.features?.[0];
      if (!f || f.geometry.type !== "Point") return;
      const [lon, lat] = f.geometry.coordinates;
      const p = f.properties as Record<string, unknown>;
      // MapLibre flattens null properties away; put them back.
      selectHotspot({
        point_id: String(p.point_id), sensor: p.sensor as "MODIS" | "VIIRS", platform: String(p.platform),
        acq_datetime_utc: String(p.acq_datetime_utc), daynight: p.daynight as "D" | "N",
        frp: (p.frp as number) ?? null, confidence_class: p.confidence_class as "low" | "nominal" | "high",
        confidence_pct: (p.confidence_pct as number) ?? null, fire_type: (p.fire_type as number) ?? null,
        brightness_k: (p.brightness_k as number) ?? null, scan_km: (p.scan_km as number) ?? null,
        track_km: (p.track_km as number) ?? null, cell_id: Number(p.cell_id), source: String(p.source), lon, lat,
      });
    });
    m.on("mouseenter", "hotspots", () => { m.getCanvas().style.cursor = "pointer"; });
    m.on("mouseleave", "hotspots", () => { m.getCanvas().style.cursor = ""; });
    map.current = m;
    return () => { draw.current?.stop(); m.remove(); map.current = null; draw.current = null; };
  }, [selectHotspot]);

  // A finished drawing becomes the area of interest.
  useEffect(() => {
    const td = draw.current;
    if (!ready || !td) return;
    const onFinish = (id: string | number) => {
      const f = td.getSnapshotFeature(id);
      if (f && f.geometry.type === "Polygon") {
        const geometry = { type: "Polygon", coordinates: f.geometry.coordinates } as GeoJSON.Polygon;
        setAoi({ type: "polygon", geometry: geometry as unknown as Record<string, unknown> },
               tool === "rectangle" ? "Drawn box" : "Drawn area", { shape: geometry });
      }
      td.clear();
      td.setMode("static");
      setTool("none");
    };
    td.on("finish", onFinish);
    return () => td.off("finish", onFinish);
  }, [ready, tool, setAoi]);

  // Area outline + zoom to it.
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    (m.getSource("aoi") as GeoJSONSource).setData(shape ? { type: "Feature", geometry: shape, properties: {} } : EMPTY);
    if (shape && shape !== opened.current) fit(m, shape);
    opened.current = undefined;
  }, [ready, shape]);

  // Hotspots of the selected month.
  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    (m.getSource("hotspots") as GeoJSONSource).setData(hotspots ?? EMPTY);
  }, [ready, hotspots]);

  useEffect(() => {
    const m = map.current;
    if (!ready || !m) return;
    m.setFilter("hotspot-selected", ["==", ["get", "point_id"], hotspot?.point_id ?? ""]);
  }, [ready, hotspot]);

  function pick(t: Tool) {
    const td = draw.current;
    if (!td) return;
    const next = tool === t ? "none" : t;
    td.clear();
    td.setMode(next === "none" ? "static" : next);
    setTool(next);
  }

  return (
    <div className="map">
      <div ref={el} className="map-canvas" role="region" aria-label={`Map of ${aoiLabel}`} />
      <div className="maptools" role="group" aria-label="Draw an area">
        <button type="button" aria-pressed={tool === "polygon"} aria-label="Draw a polygon" title="Draw a polygon: click to add points, click the first point to finish" onClick={() => pick("polygon")} disabled={!ready}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7 L12 3 L20 8 L17 19 L6 18 Z" /></svg>
        </button>
        <button type="button" aria-pressed={tool === "rectangle"} aria-label="Draw a box" title="Draw a box: click two corners" onClick={() => pick("rectangle")} disabled={!ready}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="1" /></svg>
        </button>
        {shape && (
          <button type="button" aria-label="Zoom to the area" title="Zoom to the area" onClick={() => map.current && fit(map.current, shape)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
          </button>
        )}
      </div>
      <div className="maplabel">
        {aoiLabel}{month && <> · <strong>{monthLabel(month, false)}</strong></>}
        {loading && <span className="muted"> · loading…</span>}
        {hotspots && !loading && <span className="muted"> · {hotspots.features.length.toLocaleString("en-US")} hotspots</span>}
      </div>
      {tool !== "none" && (
        <div className="maphelp" role="status">
          {tool === "polygon" ? "Click to add points; click the first point to finish." : "Click one corner, then the opposite corner."}
          {" "}<button type="button" className="linkish" onClick={() => pick(tool)}>Cancel</button>
        </div>
      )}
      <div className="maplegend" aria-hidden="true">
        <span><i className="dot" />Hotspot (bigger = more fire power)</span>
        <span><i className="dash" />Your area</span>
      </div>
    </div>
  );
}

function fit(m: maplibregl.Map, shape: Shape) {
  const [w, s, e, n] = shapeBounds(shape);
  m.fitBounds([[w, s], [e, n]], { padding: 40, maxZoom: 10, duration: 600 });
}
