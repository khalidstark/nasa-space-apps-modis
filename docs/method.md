# Method

How Almatafi turns MODIS and VIIRS hotspots into one record. The code is in `pipeline/almatafi/`, and the contracts are in `contracts/`.

> **Numbers below are from the mock data** (`mock-20261103`), which simulates known fires. R6 replaces them with the real FIRMS results on Nov 13 to 17.

## 1. Data

NASA FIRMS active fire detections:

| Platform | Sensor | From | Overpass (local solar time) |
|---|---|---|---|
| Terra | MODIS C6.1, 1 km | 2000-11-01 | 10:30 and 22:30 |
| Aqua | MODIS C6.1, 1 km | 2002-07-04 | 13:30 and 01:30 |
| Suomi NPP | VIIRS 375 m | 2012-01-20 | 13:30 and 01:30 |
| NOAA 20 | VIIRS 375 m | 2018-04-01 | about 50 minutes after S NPP |
| NOAA 21 | VIIRS 375 m | 2023-03-01 | between the two |

**Sources:** the standard archive for most of the record. Near real time data covers the newest months, which standard processing hasn't reached yet (about 4 months).

**Format differences:** NRT rows have no `type` column. `docs/firms-research.md` lists every format difference we found.

## 2. Cleaning (`ingest.py`, `grid.py`)

1. **Normalize:** every row is parsed strictly, and satellite and confidence spellings are normalized. Rows with bad coordinates, dates, FRP or day/night flags, or a platform before its start date, are dropped and counted in a report.
2. **Confidence:** MODIS confidence must be ≥ 30; VIIRS `low` is dropped.
3. **Static sources:** only vegetation fires are kept (`type = 0`). Cells that the archive flags as static sources (`type = 2`) in 6 or more months are masked, which also covers the NRT months, where `type` is missing.
4. **Duplicates:** exact duplicates are removed.

## 3. Common grid (`cells.py`, `grid.py`)

Every point falls in a 0.1° cell: `cell_id = row × 3600 + col`, where row = ⌊(lat + 90) × 10⌋ and col = ⌊(lon + 180) × 10⌋. A TypeScript twin of this function (`frontend/lib/grid.ts`) passes the same test vectors.

**Per cell and month,** for each platform and pass:
- `detections`: number of hotspots;
- `fire_days`: days with at least one hotspot. This is less sensitive to pixel size, because a cell either burned that day or it didn't.

## 4. Harmonization (`harmonize/`)

The target is **VIIRS S NPP equivalent** values.

### 4.1 Who stands for each month

- Months from Feb 2012 are observed by S NPP. NOAA 20 fills S NPP outages, after its own calibration to S NPP.
- Months from Jul 2002 to Jan 2012 are Aqua, converted.
- Months before Jul 2002 are Terra, converted to Aqua first.

### 4.2 Conversion steps

There are three steps: Aqua → S NPP, Terra → Aqua and NOAA 20 → S NPP. Each is fitted on the months where both platforms observed. Day and night passes are fitted separately and then added.

### 4.3 Strata

Each fit is made per 10° tile × calendar month. Where a stratum has fewer than 30 overlap cell-months, it falls back to the tile across all months, then a latitude band × month, then global × month, then global.

### 4.4 Models

| Model | Formula |
|---|---|
| M0 ratio | VIIRS = k × MODIS, with k = ΣVIIRS ÷ ΣMODIS over the stratum's overlap |
| M1 log linear | log(1 + VIIRS) = a + b × log(1 + MODIS) |
| M2 quantile mapping | each MODIS value is mapped to the VIIRS value at the same quantile of the stratum |

A mass factor keeps converted totals equal to the overlap totals, including the small fires MODIS can't see.

## 5. Validation (`harmonize/validate.py`)

| Test | Mock result |
|---|---|
| Leave one year out on the overlap, scored on 10° tile × month totals | R² 0.977 (M0), 0.971 (M2), 0.967 (M1); M0 is used |
| Break at 2012: mean yearly total after ÷ before | raw join 2.87×, harmonized 1.03× |
| Pettitt change point test | raw p = 0.0003 (break), harmonized p = 0.92 (none) |
| Against the known fires, per region (mock only) | raw join 1.7× to 11.7×, harmonized 0.97× to 1.06× |

The build writes `validation.json` (served at `/api/validation`), 4 charts and `validation.md`.

## 6. Analytics (`backend/app/analytics.py`)

For an area and a month, the count is the sum of harmonized values over the cells whose centre is inside the area.

**Baseline:** the same month from 2001 to last year, without the year being judged.

**Statistics:**
- **Percentile rank:** the share of baseline years with a lower count.
- **z score:** (count − mean) ÷ sd.
- **Status bands:** z ≥ 2 unusual, 1 to 2 above normal, ≤ −1 below normal.

**Current month:** month to date, compared with the same days of past years.

**Trend:** Sen's slope on yearly totals, with a Mann-Kendall p value.

**Small areas:** areas under 4 cells get a coarse grid warning.

## 7. Limits

- A hotspot is not a fire, and no hotspot is not proof of no fire: clouds, smoke and timing hide fires.
- The calendar counts detections, not area burned.
- **A static source's cell is left out for the whole record.** A cell flagged as a static source (gas flares, industry, volcanoes) is masked in every month from 2001 on, so a real fire in that cell is never counted.
- **The first 18 months are Terra only (2001-01 → 2002-06).** Aqua starts in July 2002. Where Terra sees few fires, single Terra months are unreliable even when the period's total is right: in the Nile Delta, where fires burn in the afternoon after Terra's 10:30 pass, Terra sees 0–4 hotspots a month, and on the mock half of those months came out as 0 against the true fires. Read 2001 and early 2002 with care there.
- The record sits on a 0.1° grid (about 10 km), so small areas are coarse.
- The conversion is learned from the overlap years, so it assumes the relation between the sensors in a region and season was the same before 2012.
