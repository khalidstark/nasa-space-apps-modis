"use client";

// Selected month against its history (U4): count, status, median, mean ± sd, z, percentile.

import type { ApiError, Stats } from "@/lib/api";
import { STATUS, fmt, monthLabel } from "@/lib/format";

type Props = { stats?: Stats; loading: boolean; error: ApiError | null; month: string | null; unit: string };

export default function StatsPanel({ stats, loading, error, month, unit }: Props) {
  if (!month) {
    return <div className="box"><h2>Selected month</h2><p className="hint">Click a month in the calendar.</p></div>;
  }
  return (
    <div className="box" aria-live="polite" aria-busy={loading}>
      <h2>Selected month</h2>
      {error && <p className="error">{error.message}</p>}
      {!error && !stats && <p className="hint">Loading {monthLabel(month)}…</p>}
      {stats && <Body stats={stats} unit={unit} stale={loading} />}
    </div>
  );
}

function Body({ stats, unit, stale }: { stats: Stats; unit: string; stale: boolean }) {
  const b = stats.baseline;
  const status = stats.status ? STATUS[stats.status] : null;
  const aoi = stats.meta.aoi;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, opacity: stale ? 0.6 : 1 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
        <span className="big">{fmt(stats.value)}</span>
        <span className="muted">in <strong style={{ color: "var(--text)" }}>{monthLabel(stats.month)}</strong></span>
      </div>
      <span className="muted" style={{ fontSize: 13, marginTop: -8 }}>{unit}</span>
      {status && <span className="status" style={{ background: status.bg, color: status.ink }}>{status.label}</span>}
      {stats.partial && (
        <p className="hint" style={{ fontSize: 13 }}>
          Month in progress: compared with days 1–{stats.partial.days_observed} of the same month in past years.
        </p>
      )}
      <dl className="kv">
        <dt>Median for this month</dt><dd>{fmt(b.median, 1)}</dd>
        <dt>Mean ± sd</dt><dd>{fmt(b.mean, 1)} ± {fmt(b.sd, 1)}</dd>
        <dt>Anomaly (z-score)</dt><dd>{stats.z === null ? "–" : `${stats.z > 0 ? "+" : ""}${fmt(stats.z, 1)}`}</dd>
        <dt>Times the median</dt><dd>{stats.ratio_to_median === null ? "–" : `${fmt(stats.ratio_to_median, 1)}×`}</dd>
        <dt>Rank</dt><dd>{stats.rank === null ? "–" : `${stats.rank} of ${b.n_years + 1}`}</dd>
      </dl>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }} className="muted">
          <span>Percentile rank</span>
          <span className="mono" style={{ color: "var(--text)" }}>{stats.percentile === null ? "–" : `${fmt(stats.percentile)}%`}</span>
        </div>
        <div className="bar" role="presentation"><div style={{ width: `${stats.percentile ?? 0}%` }} /></div>
      </div>
      <p className="hint" style={{ fontSize: 13 }}>
        Baseline: the same month in {b.years[0]}–{b.years[1]} ({b.n_years} years, this year left out).
        {stats.trend?.sen_slope_per_year != null && (
          <> Long-term trend in yearly totals: {stats.trend.sen_slope_per_year > 0 ? "+" : ""}
            {fmt(stats.trend.sen_slope_per_year, 1)} per year
            {stats.trend.p_value != null && ` (p = ${fmt(stats.trend.p_value, 2)})`}.</>
        )}
      </p>
      {aoi?.coarse_warning && (
        <p className="warn">This area covers fewer than 4 grid cells (about 10 km each), so the numbers are coarse.</p>
      )}
    </div>
  );
}
