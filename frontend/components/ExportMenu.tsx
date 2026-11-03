"use client";

// Exports and the share link (U5).

import { useState } from "react";
import { ApiError, type ExportRequest } from "@/lib/api";
import { download } from "@/lib/download";
import { monthDays } from "@/lib/format";
import { sensorsFor } from "@/lib/queries";
import { useSelection } from "@/lib/store";

type Item = { id: string; label: string; title: string; body: () => ExportRequest | null };

export default function ExportMenu({ latest }: { latest: string | null }) {
  const s = useSelection();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const monthRange = s.month ? monthDays(s.month) : null;
  const lastMonth = s.end ?? latest ?? s.month ?? s.start;
  const items: Item[] = [
    { id: "csv", label: "CSV", title: "Hotspots of the selected month, as CSV",
      body: () => monthRange && { aoi: s.aoi, what: "hotspots", format: "csv", start: monthRange[0], end: monthRange[1], sensors: sensorsFor(s.view) } },
    { id: "geojson", label: "GeoJSON", title: "Hotspots of the selected month, as GeoJSON",
      body: () => monthRange && { aoi: s.aoi, what: "hotspots", format: "geojson", start: monthRange[0], end: monthRange[1], sensors: sensorsFor(s.view) } },
    { id: "geotiff", label: "GeoTIFF", title: "The selected month on the 0.1° grid, as a Cloud-Optimized GeoTIFF",
      body: () => s.month === null ? null : { aoi: s.aoi, what: "grid", format: "geotiff", start: s.month, end: s.month, view: s.view, metric: s.metric } },
    { id: "calendar", label: "Calendar CSV", title: "Every month of the calendar, as CSV",
      body: () => ({ aoi: s.aoi, what: "calendar", format: "csv", start: s.start, end: lastMonth, view: s.view, metric: s.metric }) },
  ];

  async function run(item: Item) {
    const body = item.body();
    if (!body) return setMsg("Pick a month in the calendar first.");
    setBusy(item.id);
    setMsg(null);
    try {
      await download(body);
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : "The export failed.");
    } finally {
      setBusy(null);
    }
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setMsg("Link copied.");
    } catch {
      setMsg("Copy the address bar to share this view.");
    }
    setTimeout(() => setMsg(null), 2500);
  }

  return (
    <div className="exports">
      <span className="muted" style={{ fontSize: 13 }}>Export</span>
      {items.map((it) => (
        <button key={it.id} type="button" className="chip-btn" title={it.title} disabled={busy !== null} onClick={() => run(it)}>
          {busy === it.id ? "…" : it.label}
        </button>
      ))}
      <button type="button" className="chip-btn" onClick={share} aria-label="Copy a link to this view">Share</button>
      <span role="status" className="export-msg">{msg}</span>
    </div>
  );
}
