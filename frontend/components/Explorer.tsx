"use client";

// The explorer (U1): filters on the left, map in the middle, the selected month and hotspot
// on the right, the burning calendar underneath. Everything reads the shared selection.

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { api, type ApiError, type Region } from "@/lib/api";
import { monthLabel } from "@/lib/format";
import { bboxShape, circleShape, type Shape } from "@/lib/geo";
import { decode, encode } from "@/lib/share";
import { useCalendar, useHotspots, useRegions, useStats } from "@/lib/queries";
import { DEFAULT, useSelection } from "@/lib/store";
import AreaPanel from "./AreaPanel";
import Brand from "./Brand";
import Calendar from "./Calendar";
import ExportMenu from "./ExportMenu";
import HotspotPanel from "./HotspotPanel";
import StatsPanel from "./StatsPanel";
import "./explorer.css";

// MapLibre needs the browser, so the map is only rendered on the client.
const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="map map-placeholder"><p className="hint">Loading the map…</p></div>,
});

type RegionInfo = Pick<Region, "region_id" | "name" | "country" | "default_month" | "bbox"> & { geometry?: Region["geometry"] };

// Built in, so the pills and the map still work when /api/regions can't be reached.
const FALLBACK_REGIONS: RegionInfo[] = [
  { region_id: "nile-delta", name: "Nile Delta", country: "Egypt", default_month: "2026-10", bbox: [29.9, 30.0, 32.3, 31.6] },
  { region_id: "rio-negro", name: "Río Negro", country: "Argentina", default_month: "2026-07", bbox: [-71.8, -41.8, -68.0, -39.5] },
];

const regionShape = (r: RegionInfo): Shape => r.geometry ?? bboxShape(r.bbox);

// The calendar starts in 2001 (Terra's first full year). "To" this year means the newest month.
const THIS_YEAR = new Date().getUTCFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 2001 + 1 }, (_, i) => 2001 + i);

const UNIT_NOTE = {
  harmonized: "harmonized (VIIRS S-NPP-equivalent)",
  modis: "raw MODIS (Terra + Aqua)",
  viirs: "raw VIIRS S-NPP",
} as const;

export default function Explorer() {
  const s = useSelection();
  const regions = useRegions();
  const cal = useCalendar(s.aoi, s.start, s.end, s.view, s.metric);
  const stats = useStats(s.aoi, s.month, s.view, s.metric);
  const hotspots = useHotspots(s.aoi, s.month, s.view);

  // A month outside the calendar (new area, raw VIIRS before 2012) falls back to the newest one.
  const data = cal.data;
  const observed = useMemo(() => (data ? data.years.flatMap((y, i) => data.matrix[i]
    .map((v, m) => (v === null ? null : `${y}-${String(m + 1).padStart(2, "0")}`))).filter((x): x is string => x !== null) : []), [data]);
  useEffect(() => {
    if (!data || cal.isPlaceholderData) return;
    if (observed.length && (s.month === null || !observed.includes(s.month))) s.selectMonth(observed[observed.length - 1]);
  }, [observed, cal.isPlaceholderData]); // eslint-disable-line react-hooks/exhaustive-deps

  // The URL holds the view (U5): read it once, then keep it up to date.
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const shared = decode(window.location.search);
    if (!shared.aoi) return;
    const a = shared.aoi;
    const region = a.type === "region" ? FALLBACK_REGIONS.find((r) => r.region_id === a.region_id) : undefined;
    const shape: Shape | null = region ? regionShape(region)
      : a.type === "bbox" ? bboxShape(a.bbox as [number, number, number, number])
      : a.type === "point" ? circleShape(a.lat, a.lon, a.radius_km)
      : a.type === "polygon" ? (a.geometry as unknown as Shape) : null;
    // Start from the defaults: a link only lists what differs from them, and the store
    // survives client-side navigation.
    s.replace({ ...DEFAULT, ...shared, aoiLabel: region ? `${region.name}, ${region.country}` : shared.aoiLabel, shape, hotspot: null });
    if (a.type === "admin" && shared.adminRef) {
      const { country, level } = shared.adminRef;
      api.admin(country, level).then((doc) => {
        const f = doc.features.find((x) => x.properties.admin_id === a.admin_id);
        const now = useSelection.getState();
        if (f && now.aoi.type === "admin" && now.aoi.admin_id === a.admin_id) now.replace({ shape: f.geometry });
      }).catch(() => { /* the data still loads; only the outline is missing */ });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!restored.current) return;
    const q = encode(s);
    if (`?${q}` !== window.location.search) window.history.replaceState(null, "", `?${q}`);
  }, [s.aoi, s.aoiLabel, s.start, s.end, s.view, s.metric, s.month]); // eslint-disable-line react-hooks/exhaustive-deps

  // Region outlines arrive with /api/regions; fill in the shape if the page started without one.
  useEffect(() => {
    const r = regions.data?.regions.find((x) => s.aoi.type === "region" && x.region_id === s.aoi.region_id);
    if (r && !s.shape) s.replace({ shape: r.geometry });
  }, [regions.data, s.aoi]); // eslint-disable-line react-hooks/exhaustive-deps

  const offline = [cal.data, stats.data, hotspots.data].some((d) => d && "offline" in d && d.offline);
  const regionList = regions.data?.regions ?? FALLBACK_REGIONS;
  const activeRegion = s.aoi.type === "region" ? s.aoi.region_id : null;

  return (
    <div className="explorer">
      <header className="topbar">
        <Brand size={26} />
        <div className="pills" role="group" aria-label="Demo regions">
          {regionList.map((r) => (
            <button key={r.region_id} type="button" className="pill" aria-pressed={activeRegion === r.region_id}
                    onClick={() => s.setAoi({ type: "region", region_id: r.region_id }, `${r.name}, ${r.country}`,
                                             { month: r.default_month, shape: regionShape(r) })}>
              {r.name}, {r.country}
            </button>
          ))}
        </div>
        <ExportMenu latest={observed.at(-1) ?? null} />
      </header>
      {offline && (
        <p className="warn offline" role="status">
          The server isn&apos;t answering, so you&apos;re seeing the saved copy of this demo region. Other areas, months
          and exports come back when it does.
        </p>
      )}

      <div className="main">
        <aside className="rail" aria-label="Filters">
          <AreaPanel />
          <div className="box">
            <h2>Years</h2>
            <div className="grid2">
              <label className="field">From
                <select value={Math.max(2001, Number(s.start.slice(0, 4)))} onChange={(e) => s.setRange(`${e.target.value}-01`, s.end)}>
                  {YEARS.map((y) => <option key={y} value={y} disabled={s.end !== null && `${y}` > s.end.slice(0, 4)}>{y}</option>)}
                </select>
              </label>
              <label className="field">To
                <select value={s.end ? s.end.slice(0, 4) : "newest"}
                        onChange={(e) => s.setRange(s.start, e.target.value === "newest" || Number(e.target.value) >= THIS_YEAR
                          ? null : `${e.target.value}-12`)}>
                  <option value="newest">Newest</option>
                  {YEARS.filter((y) => y < THIS_YEAR).map((y) => <option key={y} value={y} disabled={`${y}` < s.start.slice(0, 4)}>{y}</option>)}
                </select>
              </label>
            </div>
          </div>
          <div className="box">
            <h2>Data</h2>
            <fieldset className="radios">
              <legend className="sr-only">Data view</legend>
              {([["harmonized", "Harmonized (recommended)"], ["modis", "Raw MODIS only"], ["viirs", "Raw VIIRS only"]] as const).map(([v, label]) => (
                <label key={v} className="radio">
                  <input type="radio" name="view" value={v} checked={s.view === v} onChange={() => s.setView(v)} />{label}
                </label>
              ))}
            </fieldset>
            <fieldset className="radios">
              <legend className="sr-only">Count</legend>
              {([["detections", "Hotspot detections"], ["fire_days", "Fire days (cell-days)"]] as const).map(([v, label]) => (
                <label key={v} className="radio">
                  <input type="radio" name="metric" value={v} checked={s.metric === v} onChange={() => s.setMetric(v)} />{label}
                </label>
              ))}
            </fieldset>
            <Link href="/method" style={{ fontSize: 14 }}>How harmonization works →</Link>
          </div>
        </aside>

        <section className="mapcol" aria-label="Map">
          <MapView hotspots={hotspots.data} loading={hotspots.isFetching} />
        </section>

        <aside className="side" aria-label="Details">
          <StatsPanel stats={stats.data} loading={stats.isFetching} error={stats.error as ApiError | null}
                      month={s.month} unit={cal.data?.unit ?? ""} />
          <HotspotPanel data={hotspots.data} loading={hotspots.isFetching} error={hotspots.error as ApiError | null}
                        selected={s.hotspot} onSelect={s.selectHotspot} />
        </aside>
      </div>

      <section className="calwrap" aria-label="Burning activity calendar">
        <div className="cal">
          <div className="calhead">
            <h2>Burning activity calendar</h2>
            <span className="muted" style={{ fontSize: 14 }}>
              {s.aoiLabel} · monthly {s.metric === "detections" ? "hotspot counts" : "fire days"}, {UNIT_NOTE[s.view]}.
              {s.month && <> Selected: <strong style={{ color: "var(--text)" }}>{monthLabel(s.month)}</strong>.</>}
            </span>
          </div>
          {s.view !== "harmonized" && (
            <p className="warn" role="note">
              Raw view: MODIS and VIIRS counts are not comparable across 2012, when VIIRS started seeing 3–5× more
              hotspots for the same fires. Switch back to Harmonized to compare years.
            </p>
          )}
          {cal.error && <p className="error" role="alert">{(cal.error as ApiError).message}</p>}
          {!cal.data && !cal.error && <div className="cal-skeleton" aria-busy="true">Loading the calendar…</div>}
          {cal.data && (
            <div className="cal-body" style={{ opacity: cal.isPlaceholderData ? 0.5 : 1 }}>
              <Calendar data={cal.data} selected={s.month} onSelect={s.selectMonth} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
