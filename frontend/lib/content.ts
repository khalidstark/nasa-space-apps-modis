// Build-time reads of the committed offline copy (public/cache/), so the landing and method
// pages ship their numbers in the HTML (PLAN.md §14.2: no counters that start at 0).
// Server-only: uses the file system.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Hotspots, Validation } from "./api.ts";

const CACHE = join(process.cwd(), "public", "cache");

function read<T>(name: string): T | null {
  try {
    return JSON.parse(readFileSync(join(CACHE, name), "utf8")) as T;
  } catch {
    return null;
  }
}

export type MockTruth = { metric: string; regions: { region: string; raw_jump_vs_truth: number; harmonized_jump_vs_truth: number; corr_harmonized_truth: number }[] };

export function validation(): (Validation & { mock_truth?: MockTruth }) | null {
  return read("validation.json");
}

export function isMock(dataVersion: string | undefined): boolean {
  return !dataVersion || dataVersion.startsWith("mock");
}

export type GlobePoint = { lat: number; lng: number; frp: number };

/** The demo regions' showcase-month hotspots, thinned for the landing globe. */
export function globePoints(max = 1500): GlobePoint[] {
  const pts: GlobePoint[] = [];
  for (const id of ["nile-delta", "rio-negro"]) {
    const c = read<{ hotspots: Record<string, Hotspots | null> }>(`${id}.json`);
    for (const fc of Object.values(c?.hotspots ?? {})) {
      for (const f of fc?.features ?? []) {
        pts.push({ lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], frp: f.properties.frp ?? 1 });
      }
    }
  }
  const step = Math.max(1, Math.ceil(pts.length / max));
  return pts.filter((_, i) => i % step === 0);
}
