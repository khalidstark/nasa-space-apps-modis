import { test } from "node:test";
import assert from "node:assert/strict";
import { bboxShape, circleShape, shapeBounds } from "./geo.ts";

test("bbox shapes, including across 180°", () => {
  assert.deepEqual(bboxShape([29.9, 30, 32.3, 31.6]), {
    type: "Polygon", coordinates: [[[29.9, 30], [32.3, 30], [32.3, 31.6], [29.9, 31.6], [29.9, 30]]],
  });
  const split = bboxShape([179, -10, -179, 10]);
  assert.equal(split.type, "MultiPolygon");
  assert.deepEqual(shapeBounds(split), [-180, -10, 180, 10]);
});

test("a 111 km circle at the equator spans about 1° each way", () => {
  const [w, s, e, n] = shapeBounds(circleShape(0, 0, 111.195));
  for (const [got, want] of [[w, -1], [s, -1], [e, 1], [n, 1]]) assert.ok(Math.abs(got - want) < 1e-3, `${got} vs ${want}`);
  const ring = (circleShape(-40.8, -69, 150) as GeoJSON.Polygon).coordinates[0];
  assert.deepEqual(ring[0], ring[ring.length - 1]);
});
