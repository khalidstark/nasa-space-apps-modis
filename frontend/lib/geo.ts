// Client-side shapes for drawing the area of interest on the map. The backend stays the
// source of truth for what's inside; these are only for display and zooming.

import { EARTH_RADIUS_KM } from "./grid.ts";

export type Shape = GeoJSON.Polygon | GeoJSON.MultiPolygon;
type Ring = [number, number][];

const box = (w: number, s: number, e: number, n: number): Ring => [[w, s], [e, s], [e, n], [w, n], [w, s]];

/** [w, s, e, n] as a polygon; west > east crosses 180° and becomes two parts. */
export function bboxShape([w, s, e, n]: [number, number, number, number]): Shape {
  if (w <= e) return { type: "Polygon", coordinates: [box(w, s, e, n)] };
  return { type: "MultiPolygon", coordinates: [[box(w, s, 180, n)], [box(-180, s, e, n)]] };
}

/** A geodesic circle (great-circle destinations), good enough to show a radius on the map. */
export function circleShape(lat: number, lon: number, km: number, steps = 64): Shape {
  const d = km / EARTH_RADIUS_KM, φ1 = (lat * Math.PI) / 180, λ1 = (lon * Math.PI) / 180;
  const ring: Ring = [];
  for (let i = 0; i <= steps; i++) {
    const θ = (2 * Math.PI * i) / steps;
    const φ2 = Math.asin(Math.sin(φ1) * Math.cos(d) + Math.cos(φ1) * Math.sin(d) * Math.cos(θ));
    const λ2 = λ1 + Math.atan2(Math.sin(θ) * Math.sin(d) * Math.cos(φ1), Math.cos(d) - Math.sin(φ1) * Math.sin(φ2));
    ring.push([((((λ2 * 180) / Math.PI + 540) % 360) - 180), (φ2 * 180) / Math.PI]);
  }
  return { type: "Polygon", coordinates: [ring] };
}

/** [w, s, e, n] of a shape, for fitting the map. */
export function shapeBounds(shape: Shape): [number, number, number, number] {
  const rings = shape.type === "Polygon" ? shape.coordinates : shape.coordinates.flat();
  let [w, s, e, n] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const ring of rings) for (const [x, y] of ring) {
    w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y);
  }
  return [w, s, e, n];
}
