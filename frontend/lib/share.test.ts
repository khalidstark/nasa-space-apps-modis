import { test } from "node:test";
import assert from "node:assert/strict";
import type { Aoi } from "./api.ts";
import { decode, encode } from "./share.ts";

const base = { aoiLabel: "Nile Delta, Egypt", start: "2001-01", end: null, view: "harmonized", metric: "detections", month: "2026-10" } as const;

test("region links are short", () => {
  assert.equal(encode({ ...base, aoi: { type: "region", region_id: "nile-delta" } }), "region=nile-delta&month=2026-10");
});

test("every AOI type survives a round trip", () => {
  const polygon = { type: "Polygon", coordinates: [[[31, 30], [32, 30], [32, 31], [31, 30]]] };
  const aois: Aoi[] = [
    { type: "bbox", bbox: [29.9, 30, 32.3, 31.6] },
    { type: "point", lat: -40.8, lon: -69, radius_km: 150 },
    { type: "admin", admin_id: "EGY-ADM1-3_8" },
    { type: "polygon", geometry: polygon },
  ];
  for (const aoi of aois) {
    const s = { ...base, aoi, aoiLabel: "Kafr El Sheikh, Égypte", view: "modis" as const, metric: "fire_days" as const, end: "2020-12" };
    const back = decode(encode(s));
    assert.deepEqual(back.aoi, aoi);
    assert.equal(back.aoiLabel, "Kafr El Sheikh, Égypte");
    assert.deepEqual([back.view, back.metric, back.month, back.end], ["modis", "fire_days", "2026-10", "2020-12"]);
  }
});

test("junk in a link is ignored", () => {
  assert.deepEqual(decode("bbox=1,2,x,4&point=1,2&month=2026-13&view=evil&metric=x&region=../../etc&shape=!!!"), {});
  assert.deepEqual(decode("shape=" + btoa(JSON.stringify({ type: "Point", coordinates: [0, 0] }))), {});
});
