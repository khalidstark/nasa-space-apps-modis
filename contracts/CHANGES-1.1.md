# Proposed contract 1.1

Everything the code does that the 1.0 contracts (PR #1) don't say, or say differently. Collected from the TEAM.md log and code comments, Nov 3. **Nothing here is agreed yet** (TEAM.md rule 5): go through it together, tick what you accept, then fold it into the contract files and bump them to 1.1.

`contracts/openapi.json` is the exact shape of every request and response today. It is generated from the backend (`cd backend && python -m app.openapi`), and a test fails when it is out of date.

## firms-input.md

- [ ] **NRT files have no `type` column.** That covers the area API and the NRT part of an archive download. The country API adds a first column `country_id`. Ingest already accepts both. (docs/firms-research.md)
- [ ] **Version strings.** Standard: `6.1` (MODIS), `2` (VIIRS). NRT: `6.1NRT`, `2.0NRT`.
- [ ] **NOAA-21 starts 2023-03-01**, not 04-01, per the FIRMS download page.
- [ ] **New drop key `bad_value`.** It covers unreadable confidence, brightness, scan, track or type, and is checked after `platform_out_of_range`, before `duplicate`.
- [ ] **Run IDs in a clash.** When two ingest runs start in the same second, the second report gets a `-2` suffix.

## data-products.md

- [ ] **`acq_datetime_utc` is `timestamp[ms, UTC]`,** not `[s]`: Parquet has no seconds unit. Values are still whole seconds.
- [ ] **`point_id` format.** The first 16 hex characters of SHA-1 of `platform|lat|lon|acq_datetime_utc`, with lat/lon as Python's shortest float text and the time as ISO 8601 with `Z`. The live `/nrt` points use the same ids.
- [ ] **`models.parquet` gets a `metric` column** (`detections` / `fire_days`), because each metric has its own fit.
- [ ] **`harmonized_monthly.parquet` metadata.** `covered_start`, `covered_end` (`YYYY-MM`), `model`, `data_version`.
- [ ] **`validation.json` additions.** `unit_of_scoring` (tile × month totals), `by_metric`, and `mock_truth` (mock runs only).

## grid.md

- [ ] **Last fallback stratum.** After `g-m{MM}` comes `g-mall` (global, all months).
- [ ] **Coverage comes from detections.** A platform observed a day when it has any hotspot anywhere. That's right on the global archive and wrong on small areas, so R3 must build coverage from global data.
- [ ] **AOI areas use the WGS84 ellipsoid.** An equator cell is 123.09 km², against 123.64 km² on grid.md's sphere (0.4%).

## api.md

- [ ] **`/nrt`:**
  - `days` stays 1–10; FIRMS allows 5 per request, so the backend splits.
  - New fields `include_filtered` and `limit`, as in `/hotspots`.
  - The response adds `source: "nrt"` and `meta.fetched_at`.
  - Errors: 503 `upstream_busy` when our transaction budget is spent; 502 `upstream_error` on FIRMS failures.
- [ ] **Raw `fire_days`.** Fire days can't be added across platforms, so each cell takes its best platform and pass: a lower bound.
- [ ] **Harmonized `origin` per month.** The origin carrying most of the value in the AOI. With no rows, it follows the era: Terra before 2002-07, Aqua before 2012-02, S-NPP after.
- [ ] **Partial current month.** `days_observed` is the last UTC day with any hotspot. Past years are scaled by their own share of filtered detections on days 1..N.
- [ ] **Status when the baseline sd is 0.** `z` is `null`, and `status` compares the value with the mean.
- [ ] **Export caps:**
  - GeoTIFF ≤ 30M pixels; CSV ≤ 5M rows.
  - ≤ 200k points in a hotspot export; ≤ 120 bands.
  - The GeoTIFF refuses AOIs crossing 180°: export each side.
- [ ] **`/search`.** Polygons are simplified to ≤ 2,000 vertices; failures are 502.
- [ ] **`/admin`.** It downloads only from geoBoundaries/GitHub hosts and is capped at 60 MB per file.

## PLAN.md (not a contract, but out of date)

- §7 `/nrt` says "days (1–10)": still true for our API; FIRMS's own limit is 5.
- §10 Phase 6: the Cairo final submission is a **30-second video or exactly 7 slides**, with no live pitch (docs/registration.md).
- §11: the mock lives in `pipeline/almatafi/mock/`, the downloader in `pipeline/almatafi/fetch.py`.
