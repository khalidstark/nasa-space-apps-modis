# pipeline

Python package `almatafi`: FIRMS ingest, gridding, harmonization, validation.

```
uv sync
uv run pytest
uv run python -m almatafi.mock          # writes data/raw/mock/ (about 75 MB, 6 s)
```

## Mock data (until Nov 13)

`python -m almatafi.mock` writes FIRMS archive CSVs that follow `contracts/firms-input.md` exactly. Same seed, same bytes for everyone.

```
data/raw/mock/
├── modis/2000.csv … 2026.csv    Terra + Aqua, archive layout
├── viirs/2012.csv … 2026.csv    S-NPP (N), NOAA-20 (N20), NOAA-21 (N21)
├── truth/events.csv.gz          every simulated fire: region, location, start, days, peak FRP
├── truth/monthly.csv            fires started and burning days per region and month
├── messy/{modis,viirs}_2016.csv one year with known faults and odd spellings
├── messy/expected_report.json   the ingest report D2 must produce for those files
└── manifest.json                seed, end date, regions, planted events, row counts, SHA-256
```

How it works: fires are simulated first per region (season, trend, yearly noise, fire size). Each satellite then observes them at its own overpass time through shared clouds, a random viewing angle and its pixel size. MODIS misses small fires; VIIRS sees them and splits big ones into several pixels. That makes VIIRS ÷ MODIS about 3.5–4.5 in most regions and about 12 in the Nile Delta (small farm fires), which is what harmonization has to learn per stratum.

| Region | Season peak | What's planted |
|---|---|---|
| `nile-delta` | Oct–Nov (rice straw) | Oct 2026 above normal (z > 2) |
| `rio-negro` | Dec–Mar | Jul 2026 winter outbreak, far above any July |
| `amazon`, `central-africa`, `northern-australia`, `california` | various | none; for testing "anywhere" |

Also built in: 2 static industrial sources in the Delta (`type = 2`), an S-NPP outage 2022-07-26 → 2022-08-10 (NOAA-20 must fill it), unpadded `acq_time`, real platform start dates.

Options: `--seed`, `--end YYYY-MM-DD` (default 2026-10-31; future dates refused), `--regions nile-delta,rio-negro`, `--messy-year 0` to skip messy files.
