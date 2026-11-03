# TEAM.md — read this before you touch anything

This file is how we stay in sync. Every work session starts and ends here.

## Rules

1. **Before you start:** `git pull`, then read this whole file (Status, Board, Log).
2. **Claim before you work:** move the task to *In progress* with your name, commit and push that change *before* writing code. If a task is already claimed, don't touch it; message the owner.
3. **Branches:** work on `yourname/short-task-name`, never directly on `main`. Open a PR; the other person gives it a quick look before merge.
4. **Stay in your area.** If you need to change something in the other person's area, ask first.
5. **Shared files** (`contracts/`, this file's Roles and Decisions) change only when both agree.
6. **Before you stop:** update the Board, add a Log entry (what you did, what's next, anything broken), push.
7. **AI assistants** (Claude, Codex, etc.) follow the same rules: read this file first, update the Board and Log at the end.

## Roles

| Person | Area | Owns |
|---|---|---|
| Khalid | Data, harmonization, backend API | `pipeline/`, `backend/`, `data/` |
| _Partner (add name)_ | Web app UI | `frontend/` |
| Both | Data contract, pitch | `contracts/`, `docs/` |

_Proposed split; edit it together on day one._

## Status

**Phase:** Building on mock data (Oct 31 to Nov 12). Real FIRMS data arrives **Nov 13**.
**Key rule for now:** mock data must use the exact FIRMS column names and formats, so on Nov 13 we only swap the data source.

## Board

Task IDs and details are in `PLAN.md` §10. Move IDs between the lists below.

### To do
- Phase 1 (Oct 31 → Nov 2): F2 (after Nov 13: it means real data)
- Phase 3 (Nov 9 → Nov 12): I1  (X = extra: X1 CI, X2 backend deploy setup, X3 demo-region cache)
- Phase 4 (Nov 13 →): R1 R2 R3 R4 R5 R6
- Phase 5 UI polish (Higgsfield etc.) and Phase 6 submission: after the MVP checklist in PLAN.md §12

### In progress
- (nothing)

### In review (PR open, merge in this order)
1. F1 data contract — PR #1
2. F4 shared `cell_id` — PR #2
3. D1 mock generator — PR #3
4. D2 ingest → clean — PR #4
5. D3 grid — PR #5
6. B1 API skeleton + AOI parsing — PR #6
7. B2 `/calendar`, `/stats`, `/hotspots` — PR #7
8. H1 overpass alignment + strata — PR #8
9. H2 conversion models + harmonized product — PR #9
10. H3 validation + automatic model choice — PR #10
11. B3a `/export` + `/validation` — PR #11
12. B3b `/search` — PR #12
13. B3c `/admin` — PR #13
14. X1 CI (GitHub Actions + lockfiles) — PR #14
15. X2 backend deploy setup (Docker + Render) — PR #15
16. X3 demo-region cache — PR #16
17. X4 mock fidelity (real FIRMS layout) — PR #17
18. X5 FIRMS download tool — PR #18
19. X6 `/nrt` live hotspots — PR #19
20. X7 OpenAPI snapshot + contract 1.1 proposals — PR #20
21. F3 frontend skeleton (Next.js) — PR #21
22. U1 + U3 + U4 explorer core — PR #22
23. U2 map, drawing, place search — PR #23
24. U5 exports, share link, offline fallback — PR #24
25. U6 landing page + Method page — PR #25
26. X8 submission drafts + docs/method.md — PR #26
27. X9 Nov 13 runbook + build script (+ bootstrap cache fix) — PR #27
28. X10 on-demand hotspots outside stored areas — PR #28
29. X11 frontend fixes from an independent review — PR #29
30. X12 explorer redesign — PR #30
31. X13 backend and pipeline bug fixes — PR #31
32. X14 harmonization v2 from the literature — PR #32
33. X15 cinematic UI (Phase 5, started early) — PR #33

Each PR is built on the one before it; after merging one, the next retargets to `main` by itself.

### Done
- [x] B2 /calendar, /stats, /hotspots on mock — Khalid (Nov 2), PR waiting for partner review (merge after B1)
- [x] B1 FastAPI skeleton + /health + /regions + AOI parsing — Khalid (Nov 2), PR waiting for partner review (merge after D3)
- [x] D3 grid: detections + fire_days, coverage, static mask — Khalid (Nov 2), PR waiting for partner review (merge after D2)
- [x] D2 ingest → clean → GeoParquet — Khalid (Nov 2), PR waiting for partner review (merge after D1)
- [x] D1 mock FIRMS generator — Khalid (Nov 2), PR waiting for partner review (merge after F4)
- [x] F4 shared `cell_id` (Python + TS) — Khalid (Nov 2), PR waiting for partner review
- [x] Private GitHub repo + README — Khalid (Oct 31)

## Decisions

- **Oct 31:** Harmonization is the core of the project; the MODIS vs VIIRS view is secondary.
- **Oct 31:** Demo regions are Río Negro / Chile (CONAE's July 2026 case) and the Nile Delta.
- **Oct 31:** No prediction chart, no gamification. Anomaly detection instead.
- **Oct 31:** Global coverage: harmonized 0.1° monthly grid for anywhere; full hotspot points for demo regions, on-demand elsewhere.
- **Oct 31:** Function first. UI polish (Higgsfield 3D scroll, tracking shots) waits until the core works on real data. globe.gl is allowed now.

## Log

_Newest first. One entry per work session._

### Nov 3 — Khalid (32)
- Did: X15, Phase 5 UI polish started early because Khalid asked for it ("change all that UI with the help of Higgsfield": the fire planet, scroll interactivity, 3D models). The Oct 31 decision said polish waits for real data; that call is now Khalid's, so it is noted here, not changed in Decisions.
  - **Globe:** a new three.js scene replaces globe.gl. A shader Earth (GIBS Blue Marble NG day, VIIRS Black Marble night, clouds, water glint, terminator, atmosphere) with bloom. The fires are **one real FIRMS week** (27 Oct to 3 Nov 2026, the public NRT 7-day files, cleaned like the pipeline): MODIS 58,127 vs VIIRS NOAA-20 300,095 detections (5.16×), Nile Delta 7 vs 88. City lights stay faint and cool so warm glows always mean fire. `scripts/globe-fires.mjs` rebuilds it; `lib/fires.test.ts` checks it against the printed numbers.
  - **3D models:** Aqua and Suomi NPP from NASA 3D Resources (meshopt + WebP, 0.65 MB), on sun-synchronous orbits with scanning swaths that light up the fires under them. Terra's NASA model points to texture files that aren't published, so it is left out.
  - **Landing story:** a sticky stage under 8 chapters. Hero, the week, a tracking shot on Aqua (MODIS), then Suomi NPP (VIIRS), the 2012 jump, the Delta. Then a scroll-scrubbed Higgsfield film dives from orbit into the Delta's straw fires and flies through the smoke into the light sections: steps with the Delta's mini calendar, the proof chart drawn on scroll, case films, portraits, FAQ, closing band.
  - **Method:** the camera tracks Aqua, then Suomi NPP; drawings for pixel size, the MODIS detection floor and overpass times; scroll reveals.
  - **Explorer:** restyled only (glass toolbar, the answer over a faint scene of the place, softer panels, glow on the heaviest months); behaviour unchanged.
  - **Transitions:** every site button leaves through the smoke and the next page clears out of it (no wipes). Lenis smooth scroll + GSAP reveals on the story pages.
  - **Higgsfield:** 8 Soul Cinema stills, a Kling 3.0 first/last-frame dive, 3 Kling 2.5 loops, **$1.42** of a $5 cap (`design/higgsfield/`). Every generated scene and portrait is labelled on the page, and the FAQ says what is real.
  - Reduced motion and no-WebGL get still images; numbers are in the HTML. 60 fps headless; the scene drops resolution by itself when frames are slow. Checked at 1440 px and 390 px. 41 frontend tests, build clean.
- Next: partner, this rewrites your area again; change anything you don't like. On Nov 13 rerun `node scripts/globe-fires.mjs` for a fresh week before the demo.
- Broken / blocked: the backend wasn't running here (port 8000 is taken by another app), so the explorer was checked on the offline demo copy only.

### Nov 3 — Khalid (31)
- Did: X14, harmonization v2, after a literature review (sources in `docs/method.md` §8).
  - **No paper builds the record we need.** None of them makes a harmonized MODIS + VIIRS *count* record from 2000 to now. The closest work is GFED5/GFED5NRT and Zheng 2026, so v2 combines their pieces. Our validation (leave one year out, Pettitt) is already stricter than what those papers report.
  - **MODIS detection floor:** the grid now splits VIIRS at the fire power MODIS needs, 4.44A + 0.52 MW by day and 4.43A + 1.01 MW by night (Sofiev and Kouznetsov 2026), tested on fire clusters because VIIRS shares a fire's FRP over its pixels.
  - **New model M3:** fires above the floor convert from MODIS by a ratio; fires below it come from each cell's own VIIRS record, scaled by the year's activity in its tile. On mock it wins leave one year out on 10° tiles (R² 0.976 vs 0.974) and clearly at 1° (0.968 vs 0.955). It also removes the Nile Delta's false zero months before 2012 (17 to 0), so small areas no longer look patchy.
  - **S-NPP has stopped (Nov 2):** NOAA-20, then NOAA-21, fill S-NPP gaps, so the record continues. New `noaa21_to_snpp` step; VIIRS to VIIRS steps are plain ratios.
  - **Calibration windows:** Aqua to S-NPP on 2012 to 2022 (Aqua's orbit drifts after), Terra to Aqua on 2003 to 2011.
  - **More validation:** 1° scores, placebo break years inside each era (0.85× to 1.08×, so 2012's 1.03× is ordinary), and the season's shape before and after 2012.
  - Method page, `docs/method.md`, `docs/submission.md` and the offline cache updated. 174 pipeline, 200 backend, 39 frontend tests.
  - An independent review of the v2 code found 5 issues, all fixed: placebo windows crossed 2012 (so they couldn't detect a step), months with no MODIS rows lost their small fires, M3 crashed with no overlap, climatology rows were counted as fallbacks, and a baseline caveat (now in method.md §7).
- Next: everything left needs Khalid's accounts (I1) or the real data (R1 to R6). On Nov 13, check that M3 still wins on real data, and check the floor coefficients against the final GMD paper.
- Broken / blocked: not done, and noted in method.md: cloud correction (needs MOD14CMQ), land cover strata (needs MCD12Q1), exact duplicate removal (FIRMS times are to the minute).

### Nov 3 — Khalid (30)
- Did: X13. An independent read-only review of `pipeline/` and `backend/` found 8 real bugs (each reproduced); all fixed with tests.
  - **Real download (high):** NOAA-20's country files are `viirs-jpss1` on FIRMS, so we would have downloaded no NOAA-20 at all. NOAA-21 and the current year have no country files, so most of 2026 was never fetched. `fetch api --country EGY` now gets this year's standard data, all of NOAA-21 and the NRT tail per country; a country with no file at all fails the run.
  - **Fake "below normal" (high):** harmonized months that no satellite observed came back as 0. The harmonize build writes `month_origins`; those months are now null, and `/stats` refuses them.
  - **NRT leaks:** volcano (type 1) and offshore (type 3) cells weren't masked, so they counted as fires in NRT months.
  - **Hotspot count vs calendar:** the panel said 1,756 hotspots while the calendar said 589, because 5 satellites see the same fires. `/hotspots` has a `platforms` filter and `by_platform` counts; the map now shows the calendar's satellite by default (589 = 589), with the others one click away.
  - **Raw MODIS doubling:** Terra + Aqua were added, so raw MODIS doubled in July 2002. Raw views now use one satellite per month.
  - **Smaller ones:** no status with fewer than 3 baseline years; holes across 180° line up with their shell (and drawn shapes wider than 180° keep their shape); live hotspots switch to NRT at each source's own standard end.
- **S-NPP has stopped:** the FIRMS FAQ says new S-NPP data ceased on Nov 2, 2026. Raw VIIRS uses NOAA-20 after October 2026, live requests skip S-NPP, and X14 handles it in the harmonization.
- 200 backend, 169 pipeline, 39 frontend tests. Contract notes in `contracts/CHANGES-1.1.md`.
- Next: X14 harmonization v2.
- Broken / blocked: the real fetch now needs about 600 API requests per country (roughly 30 minutes for three).

### Nov 3 — Khalid (29)
- Did: X12, because Khalid found the explorer hard to use.
  - **Answer first:** the top of the page is one sentence ("October 2026: 589 hotspots. Unusually high: 2.5 times a typical October, and the most for October in 26 years."), a strip with the same month in every past year, then typical value, usual range, rank, percentile, z and trend. The wording lives in `lib/verdict.ts` with 8 tests.
  - **Toolbar:** the three form panels became one row: an area menu (demo areas, search, box, point, admin), years, Harmonized/MODIS/VIIRS and Hotspots/Fire days as segmented buttons, and a Download menu.
  - **Calendar beside the map**, and a new chart of yearly raw MODIS, raw VIIRS and harmonized totals for the chosen area, so the 2012 jump shows for that place.
  - **Map fix:** CARTO's raster tiles now return an "API key required" image (the black map Khalid saw). The base is now OpenFreeMap's dark vector style (OpenStreetMap, no key) with a plain fallback; NASA Blue Marble is a toggle under the labels.
  - **Look:** warm ash surfaces, an ember ramp for fire, one cool colour for the sensor and the selection; Archivo for all text. Landing and Method pick up the same tokens.
  - Checked at 1440 px and 390 px. 36 frontend tests.
- Next: X13 bug fixes, X14 harmonization v2.
- Broken / blocked: partner, this rewrites your area again; change anything you don't like.

### Nov 3 — Khalid (28)
- Did: X11. An independent read-only review of the frontend found 10 real bugs; all are fixed.
  - **Months the backend refuses:** "To = this year" sent YYYY-12, and "From = 2000" sent 2000-01; both got a 422.
  - **Link restore:** it merged onto stale state after client-side navigation.
  - **Missing outlines:** demo regions had no outline offline, and shared admin links never showed their area (links now carry country + level).
  - **Malformed links:** a bad `shape=` crashed the page; it's now validated.
  - **Tile loader:** it slept after the last try and held slots after an abort.
  - **Keyboard:** calendar arrow keys stopped at "not observed" months.
  - **Radius limit:** the form allowed up to 2,000 km; the backend allows 1 to 500.
  - **The 180° line:** shapes crossing it zoomed out to the whole world.
  - **Two minor ones:** a failed offline-copy fetch was never retried, and the admin label used the wrong country.
  - Checked live: the bad link renders the defaults, and offline Río Negro gets its outline and map. 28 frontend tests.
- Next: everything left needs Khalid's accounts (I1) or the real data (R1–R6).

### Nov 3 — Khalid (27)
- Did: X10, the PLAN §12 MVP item "hotspot dots for demo regions and on-demand elsewhere".
  - `/api/hotspots` and hotspot exports fall back to the FIRMS area API when an area has no stored points (span ≤ 31 days, key set). FIRMS's `data_availability` decides standard vs NRT per day; no request goes out for satellites not yet flying, and each row is labelled `archive`/`nrt`. The response says `on_demand: true`, and the explorer shows "Fetched live from NASA FIRMS".
  - Reuses X6's protections (budget, box cap, byte cap, key never logged). Tested on a fake FIRMS only. 192 backend tests pass.
- Next: nothing more before Nov 13 without Khalid's accounts or real data.
- Broken / blocked: a month elsewhere costs about 28 FIRMS transactions; fine for the demo (our budget is 1,000 per 10 min).

### Nov 3 — Khalid (26)
- Did: X9.
  - **One script:** `scripts/build-data.sh mock|real [--fetch]` does the whole build: fetch, ingest, grid, harmonize, validate, admin, demo cache, `frontend/public/cache/`, and a bundle with its SHA-256. The mock run takes 35 s. The real path was rehearsed on copies of the mock files, and its bundle installs through the backend's bootstrap.
  - **Runbook:** `docs/runbook.md` covers Nov 13 step by step.
- Found and fixed two real problems on the way:
  - **Mixed sources:** a real download mixes standard and NRT files for the same year, and ingest labelled a whole run with one `source`. Running them separately would have overwritten year partitions. Ingest now has `--source auto` (the default for non-mock files), which labels each row `nrt` or `archive` from its FIRMS version string.
  - **Bootstrap cache:** it moved a real bundle's `cache/` into place and then deleted it as "missing" (from X3). It now checks before moving; there's a regression test, which fails without the fix.
  - 187 backend + 165 pipeline tests pass.
- Next: nothing left before Nov 13 that doesn't need Khalid's accounts (I1 deploy) or real data (R1–R6).
- Broken / blocked: the Mac had only 1.4 GB free at one point. I deleted my own temp files (now ~4 GB free); the disk needs space before the real download.

### Nov 3 — Khalid (25)
- Did: X8.
  - `docs/submission.md` drafts the Space Apps project page (title, summary, details, NASA data used, AI disclosure, links), the 7 slides and the 30 second video, matching the Cairo rules (30 s video or exactly 7 slides, local form first).
  - `docs/method.md` is the full method, mock numbers marked, ready for R6 to swap in the real ones.
  - `docs/registration.md` on main is now short and plain.
- Next: X9, a Nov 13 runbook with one script that runs fetch → ingest → grid → harmonize → cache → bundle, tested end to end on mock.
- Broken / blocked: every `[real]` in submission.md waits for R2.

### Nov 3 — Khalid (24)
- Did: U6.
  - **Landing page** (mockup + PLAN §14.1):
    - Hero with a globe.gl 3D globe over NASA Blue Marble (texture from GIBS in `public/img/`), showing the demo regions' real hotspots; it turns slowly unless reduced motion is on, and has a fallback without WebGL.
    - "The problem" with the raw vs harmonized chart from `validation.json`.
    - Three steps, the Río Negro case study and the Nile Delta story (each opens the explorer on its month), who it's for, and an FAQ.
  - **Method page:** the three fixes, the pipeline, the validation numbers (R², break test, Pettitt), the series chart, the MODIS-vs-VIIRS scatter, the models table, the mock-truth table, the formulas, limits and sources.
  - **Numbers in the HTML:** both pages read `public/cache/validation.json` at build time (PLAN §14.2), and say "mock data" until the data version is real.
  - Checked at 1440 px and 390 px.
- Next: I1 (deploy) needs Khalid's accounts (Render for the backend, Vercel for the frontend). Every pre-Nov 13 frontend task is in review.
- Broken / blocked: the landing and method numbers come from mock data until `public/cache/` is rebuilt from real data.

### Nov 3 — Khalid (23)
- Did: U5.
  - **Exports:** buttons in the top bar for the selected month's hotspots (CSV, GeoJSON), its 0.1° grid as a COG GeoTIFF, and the whole calendar as CSV, through `/api/export`.
  - **Share:** copies a link; the URL always holds the area, month, view, metric and years (`?region=rio-negro&month=2026-07&view=viirs`), and junk in a link is ignored.
  - **Offline fallback:** when the backend is down or asleep, the demo regions answer from `public/cache/` (a committed copy of the backend's demo cache) with a clear banner.
  - **Checked live:** shared-link restore, offline mode with the backend stopped, and all four exports (200, right content types). 24 frontend tests.
- Next: U6 landing page (globe) + Method page.
- Broken / blocked: `frontend/public/cache/` holds mock numbers; rerun `python -m app.cache` + `npm run cache` on real data before the demo.

### Nov 3 — Khalid (22)
- Did: U2.
  - **Map:** MapLibre with NASA GIBS Blue Marble imagery and GIBS place labels (no key), over a CARTO dark basemap that shows wherever a GIBS tile is slow.
  - **Hotspots and area:** the selected month's hotspots are sized and coloured by FRP; click one for its details. The area's outline is drawn and the map opens on it.
  - **Drawing:** Terra Draw polygon and box tools; a finished drawing becomes the AOI.
  - **Place search:** through `/api/search`. A place with an outline becomes a polygon AOI, a point becomes a 25 km circle.
  - **Checked live:** Río Negro Jul 2026 shows 231 detections, unusual_high, z +14.1.
- Fixes found while testing:
  - MapLibre's web worker didn't load under Turbopack; it's now served from `public/` and copied before dev/build.
  - GIBS answers 500 for empty label tiles and sometimes for imagery under load. Tiles now go through a small loader: at most 4 fetches at a time, with retries and a transparent fallback.
  - The map opens straight on the area, so no tiles are thrown away by a zoom animation.
- Next: U5 (exports, share URL, offline fallback), then U6 (landing + method).
- Broken / blocked: headless Chrome's software WebGL doesn't draw raster tiles reliably; screenshots need `--use-angle=metal`. In a normal browser it's fine.

### Nov 3 — Khalid (21)
- Did: U1 + U3 + U4 (explorer core), on the real API with mock data.
  - `/explore` has the mockup's layout: demo-region pills; area panel (box, lat/lon + radius, admin areas through `/api/admin`); year range; harmonized/raw view with the raw-data warning; detections/fire days.
  - The burning calendar is a grid of real buttons (arrow keys move, every cell has a spoken label with value and origin). It has the mockup's lightness-ordered ramp, "not observed" cells, a partial-month marker, year totals and month medians.
  - The stats panel shows count, status, median, mean ± sd, z, rank, percentile, baseline, trend and the coarse-area warning. The hotspot panel shows the month's total and the strongest fires to pick from.
  - One shared zustand selection links everything; TanStack Query caches each request.
  - Checked at 1440 px and a true 390 px phone width. 16 frontend tests.
- Next: U2 map (MapLibre + NASA GIBS imagery, hotspot dots, Terra Draw polygon/box, place search).
- Broken / blocked: headless Chrome on macOS can't go below 500 px, so phone screenshots must load the page in a 390 px iframe.

### Nov 3 — Khalid (20)
- Did: F3 frontend skeleton, since Khalid asked me to start the frontend. Next.js 16 (App Router) + TypeScript in `frontend/`, with the mockup's fonts and colour tokens in plain CSS, a shared nav and footer, and stub pages for `/`, `/explore`, `/method`. `lib/api.ts` is a typed client: request types are generated from `contracts/openapi.json` (`npm run gen:api`), response types are written from api.md, and errors use the api.md error shape. CI's `grid-ts` job became a `frontend` job: npm ci, API types up to date, lint, typecheck, tests (12), build.
- Next: U1/U3/U4 explorer core (shared state, burning calendar, stats, hotspot details), then U2 map, U5, U6.
- Broken / blocked: partner, the frontend is your area; I'm building it because Khalid asked. Take over or rewrite anything.

### Nov 3 — Khalid (19)
- Did: X7. `contracts/openapi.json` is generated from the backend (`python -m app.openapi`), and a test fails when it's stale. `contracts/CHANGES-1.1.md` lists every point where the code goes beyond or differs from the 1.0 contracts (21 items, with checkboxes) for us to agree on together. 182 backend tests pass.
- Next: frontend (Khalid's go-ahead): F3 Next.js skeleton, then U1–U6.
- Broken / blocked: CHANGES-1.1 needs both of us before it goes into the contract files.

### Nov 3 — Khalid (18)
- Did: X6 (R4 early). `POST /api/nrt` returns the last 1–10 days of hotspots for any AOI ≤ 500k km², live from the FIRMS area API (5-day requests, all NRT sources), as the same GeoJSON as `/hotspots`. Rows go through the pipeline's `clean()` and the grid filter, so live points match archive points. 15-minute cache, our own transaction budget (1,000 per 10 min), clear 502/503 errors, and the MAP_KEY never reaches a response or a log. Also made `/hotspots` features always print UTC times (a local-timezone DuckDB connection would have shifted them by 2 hours in Cairo). Tested against a fake FIRMS only. 180 backend tests pass.
- Next: X7 OpenAPI snapshot + contract 1.1 notes, then frontend (Khalid asked me to start it: U1–U6).
- Broken / blocked: needs a real MAP_KEY on the server to work (Render env var `FIRMS_MAP_KEY`).

### Nov 3 — Khalid (17)
- Did: X5. `python -m almatafi.fetch countries …` downloads the yearly country files (standard processing, no key). `… nrt --bbox …` fills the months after standard processing from the area API in 5-day requests, starting the day after `data_availability` says standard data ends, so nothing overlaps. Every file is checked (FIRMS header, 400 MB cap, FIRMS host over https only), written atomically, and logged with its SHA-256 in `manifest.json`. Reruns skip finished files; 429/5xx are retried; one bad file doesn't stop the run; the MAP_KEY never reaches logs, manifest or file names. Fetched files ingest as is (test). Tested on a fake FIRMS only, nothing downloaded. 164 pipeline tests pass.
- Next: X6 `/nrt`, X7 OpenAPI + contract 1.1 notes. On Nov 13: R1 is `fetch countries` for Egypt, Argentina, Chile, then `fetch nrt` for the demo bboxes.
- Broken / blocked: country names must be FIRMS's spelling (`United_States`); check the list on the first real run.

### Nov 3 — Khalid (16)
- Did: X4. Checked the real FIRMS formats online (API docs, the FIRMS API tutorial's real output, the yearly country file URLs); notes in `docs/firms-research.md`. The mock now looks like a real Nov 13 download: one folder per product (`modis`, `viirs-snpp`, `viirs-noaa20`, `viirs-noaa21`), and the last 4 months as NRT files (`{year}_nrt.csv`, versions `6.1NRT`/`2.0NRT`, no `type` column). NOAA-21 starts 2023-03-01 (FIRMS's date). New tests: NRT rows ingest with no fire type, and static sources stay out of the NRT months through the mask. Río Negro Jul 2026 is in the NRT part and is still flagged. 153 pipeline + 169 backend tests pass.
- Also: `docs/registration.md` on main has the Cairo registration answers. **Registration closes Sat Nov 7, 11:59 PM.** Read its "Risk" section: the guide forbids pre-completed projects.
- Next: X5 FIRMS download tool, X6 `/nrt`, X7 OpenAPI + contract 1.1 notes.
- Broken / blocked: `/nrt` days must be 1–5 (FIRMS changed it), not 1–10.

### Nov 2 — Khalid (15)
- Did: X3. `python -m app.cache` saves the real endpoint responses per demo region (6 calendars, `/stats` for all 310 months, the showcase month's hotspots) plus `validation.json` and an index in `data/cache/`: 1.7 MB, 8 s on mock. The Docker image builds it; a real data bundle without its own cache drops the mock one. Also fixed a security finding in X2 (bundle URL tokens kept out of logs) and made the image's data stage reuse the API environment, adding only matplotlib. 169 backend tests pass.
- Next: I1 with the partner: deploy the backend on Render (Khalid's account), frontend copies `data/cache/` to its public folder as the offline fallback. From Nov 13: R1–R6.
- Broken / blocked: nothing.

### Nov 2 — Khalid (14)
- Did: X2. `backend/Dockerfile` builds the API with the mock data set built in (healthy, non-root, ~120 MB of memory, 1.2 GB image). `render.yaml` is a Render blueprint (free, Frankfurt). `app/bootstrap.py` swaps in a real data bundle at start-up from `ALMATAFI_DATA_URL`, checksum first. CI now also builds and smoke-tests the image. matplotlib became an optional `plots` extra of the pipeline. 161 backend tests pass.
- Next: X3 demo-region cache. Not deployed: needs Khalid's Render account (New → Blueprint → this repo, then set the env vars).
- Broken / blocked: nothing.

### Nov 2 — Khalid (13)
- Did: X1. GitHub Actions runs the pipeline tests (150), backend tests (148) and the TypeScript grid test on every push and PR, on Python 3.12 with `uv.lock` lockfiles for both projects. All green on GitHub (about 1.5 min).
- Next: X2 backend deploy setup, X3 demo-region cache.
- Broken / blocked: nothing. Partner: when `frontend/` gets its Next.js app (F3), add a frontend job to `.github/workflows/tests.yml`.

### Nov 2 — Khalid (12)
- Did: B3c. `GET /api/admin` fetches geoBoundaries once per country and level, saves it under `data/admin/`, and makes every boundary usable as an admin AOI immediately. Downloads go only over https to geoBoundaries/GitHub hosts (redirects checked too), capped at 60 MB. Also fixed 4 security-review findings on B3a (GeoTIFF pixel cap, export point cap) and B3b (bounded simplification, rate-limit lock not held during I/O). Tested with fake servers only; nothing was downloaded. 148 backend + 150 pipeline tests pass.
- Next: every backend task before real data is done. Next up: I1 (connect the frontend, staging deploy) with the partner, then R1–R6 from Nov 13.
- Broken / blocked: before the demo, run `python -m app.admin EGY:1 ARG:1 CHL:1` once to prefetch the demo countries.

### Nov 2 — Khalid (11)
- Did: B3b. `GET /api/search` proxies Nominatim per its usage policy (identifying User-Agent, ≤ 1 request/s, 24 h cache), maps results to the api.md shape, simplifies polygons to ≤ 2,000 vertices, and turns failures into 502. Tested against a fake Nominatim only; no real requests were made. 124 backend tests pass.
- Next: B3c `/admin`.
- Broken / blocked: set `ALMATAFI_CONTACT` to a real email before the public demo (Nominatim asks for one).

### Nov 2 — Khalid (10)
- Did: B3a. `POST /api/export` (hotspots CSV/GeoJSON, calendar CSV/JSON, grid COG GeoTIFF/CSV with sum or monthly bands) and `GET /api/validation`. GeoTIFF pixels are exactly the 0.1° cells, and a test checks every pixel against the harmonized file. Calendar and grid exports add up to the `/calendar` numbers. 106 backend tests pass.
- Next: B3b `/search`, B3c `/admin`.
- Broken / blocked: GeoTIFF refuses AOIs crossing 180° (export each side).

### Nov 2 — Khalid (9)
- Did: H3. `validate.py` scores M0/M1/M2 by leave-one-year-out on tile × month totals and the build picks the best (M0 on mock, R² 0.976). It writes `validation.json` (contract §4), 4 charts and `validation.md`. Break test on mock: raw join 2.9× after 2012, harmonized 1.03×. Against the true fires per region: raw 1.7–11.6×, harmonized 0.97–1.02×. 150 pipeline + 90 backend tests pass.
- Next: B3 (`/export`, `/search`, `/admin`, `/validation`). Partner: U1–U6 can use the harmonized view now.
- Broken / blocked: nothing. Contract 1.1 additions: `validation.json` gets `unit_of_scoring`, `by_metric`, `mock_truth`.

### Nov 2 — Khalid (8)
- Did: H2. `python -m almatafi.harmonize` fits M0/M1/M2 per stratum, pass, step and metric, and writes `harmonized_monthly.parquet` and `models.parquet`, with a mass factor so converted totals keep the fires MODIS can't see. On mock, against the true fires: the raw stitched series jumps 1.9–12.6× at 2012, the harmonized one stays at 0.95–1.11× in all 6 regions. The backend's harmonized view works now: Río Negro Jul 2026 is z 6.7 against 25 baseline years. 141 pipeline tests pass.
- Next: H3 validation (leave-one-year-out by model, break test, plots), then pick the model automatically.
- Broken / blocked: default model is M1 until H3 picks by validation. `models.parquet` adds a `metric` column (contract 1.1).

### Nov 2 — Khalid (7)
- Did: H1. `almatafi/harmonize/align.py` decides which platform stands for each month (Terra → Aqua → S-NPP, NOAA-20 for S-NPP outages), lines the platforms up per cell-month, attaches the grid.md §6 strata with their fallback chain, and builds the overlap pairs for the three conversion steps. On mock: 18 Terra months, 115 Aqua, 175 S-NPP, and NOAA-20 fills exactly the planted Jul–Aug 2022 outage. 127 pipeline tests pass.
- Next: H2 conversion models, H3 validation.
- Broken / blocked: an outage is detected from coverage day counts. NOAA-20 must have observed ≥ 15% more of the month than S-NPP, because quiet days look like gaps on small areas.

### Nov 2 — Khalid (6)
- Did: B2. `/api/calendar`, `/api/stats`, `/api/hotspots` per api.md, on the mock grid and clean points. On mock: Río Negro Jul 2026 VIIRS = z 30.2, rank 1, unusual_high; Nile Delta Oct 2026 also unusual_high; Nile Delta October hotspots return in 0.06 s. 85 backend + 110 pipeline tests pass. Also fixed 2 security findings in B1's AOI parser (Infinity/NaN hang, unbounded cell scan) on PR #6.
- Next: H1/H2 must write `data/harmonized/harmonized_monthly.parquet` (with `covered_start`/`covered_end` metadata); until then the harmonized view answers 503. Frontend (U1–U4) can start calling the raw views now.
- Broken / blocked: choices the contract leaves open are listed in backend/README.md (raw fire_days across platforms, origin per month, partial-month day range). Agree on them when contracts go to 1.1.

### Nov 2 — Khalid (5)
- Did: B1. `backend/` FastAPI app with `/api/health`, `/api/regions`, the api.md error format, `meta`, CORS and settings. `app/aoi.py` turns all 5 AOI forms into one polygon with validation, geodesic area (whole Earth = 510.066M km², matches WGS84), cells by centre with the coarse fallback, antimeridian splitting and polar caps. 37 backend tests pass, and a real uvicorn run answers.
- Next: B2 `/calendar`, `/stats`, `/hotspots` on mock.
- Broken / blocked: admin AOIs read `data/admin/*.geojson`, which stays empty until B3 downloads geoBoundaries. AOI area uses the WGS84 ellipsoid, so one equator cell is 123.09 km² vs 123.64 km² in grid.md (sphere): expected, 0.4%.

### Nov 2 — Khalid (4)
- Did: D3. `python -m almatafi.grid` builds `grid_monthly`, `coverage` and `static_mask` with DuckDB (full mock: 775k points → 237k rows in 0.7 s). Finds the Delta's 2 static sources and shows the planted S-NPP outage (25/31 days in Jul 2022, 21/31 in Aug). MODIS threshold is a flag (30 vs 50). 110 tests pass.
- Next: B1 FastAPI skeleton + AOI parsing, B2 endpoints.
- Broken / blocked: coverage counts a day as observed when the platform has any hotspot anywhere. Correct for the global archive; on small areas (and the mock) quiet days look unobserved. Build coverage from global data in R3.

### Nov 2 — Khalid (3)
- Did: D2. `python -m almatafi.ingest FILES…` cleans FIRMS CSVs into GeoParquet points (`data/clean/sensor=…/year=…/`) and writes an ingest report. It reproduces the mock's `messy/expected_report.json` exactly, keeps all 875k clean mock rows (5 s), and geopandas reads the output as WGS84 points. 97 tests pass.
- Contract fixes to agree on (firms-input / data-products 1.1): `acq_datetime_utc` must be `timestamp[ms]` because Parquet has no seconds unit; a new drop key `bad_value` for unreadable confidence, brightness, scan, track or type; `point_id` text format pinned (shortest float text, ISO time with Z).
- Next: D3 grid (detections + fire_days, coverage, static mask).
- Broken / blocked: nothing. One run holds its input in memory, so the real global archive should be ingested one year at a time.

### Nov 2 — Khalid (2)
- Did: D1. `python -m almatafi.mock` writes 26 years of FIRMS-format CSVs for 6 regions (875k rows, 75 MB, 6 s), plus truth tables, messy test files with their expected ingest report, and a manifest. Planted: Río Negro Jul 2026 outbreak, Nile Delta Oct 2026 above normal, S-NPP outage Jul–Aug 2022. Same seed gives byte-identical files. Also `almatafi/platforms.py` (timelines + satellite spellings) for D2 to reuse. 47 tests pass.
- Next: D2 ingest → clean (target: reproduce `messy/expected_report.json` exactly), D3 grid.
- Broken / blocked: the mock lives in `pipeline/almatafi/mock/`, not `pipeline/mock/` as PLAN §11 sketches, so it can be imported and tested.

### Nov 2 — Khalid
- Did: F4. `pipeline/almatafi/cells.py` (cell id, centre, bounds, area, strata, plus a fast array version for pandas) and `frontend/lib/grid.ts` (same functions for the map). Both read the shared test vectors in `contracts/grid-test-vectors.json` and check every 5-decimal coordinate against exact integer maths. Python and TS agree on 2M random points.
- Run: `cd pipeline && uv run pytest` · `node --test frontend/lib/grid.test.ts` (Node 22.18+).
- Next: partner reviews the PR (especially where `grid.ts` sits in `frontend/`); then F3 skeleton, D1 mock generator.
- Broken / blocked: `uv` isn't installed on Khalid's Mac yet (`brew install uv`); tests were run in a plain venv.

### Oct 31 — Khalid (3)
- Did: researched the 2025 Global Winners; added PLAN.md §14 (site structure, case study, deliverables, keep-alive rules) and the Cairo event dates (Nov 13–14).
- Next: F1 data contract, F3 repo skeleton.
- Broken / blocked: nothing.

### Oct 31 — Khalid (2)
- Did: wrote PLAN.md (full build plan, task IDs, timeline).
- Next: F1 data contract together, F3 repo skeleton.
- Broken / blocked: hackathon dates still unknown.

### Oct 31 — Khalid
- Did: created repo, README, this file.
- Next: agree on roles, then the data contract.
- Broken / blocked: nothing.
