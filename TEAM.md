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

### To do
- [ ] Data contract: FIRMS MODIS and VIIRS columns + our output formats (`contracts/`) — both
- [ ] Mock data generator: Río Negro + Nile Delta, 2000–2026, seasonal pattern, VIIRS ~3–5× MODIS, planted July 2026 spike — Khalid
- [ ] Frontend project setup (Next.js + MapLibre + charts) — Partner
- [ ] Backend setup (FastAPI + DuckDB) — Khalid
- [ ] API on mock data: `/calendar`, `/stats`, `/hotspots`, `/export` — Khalid
- [ ] Design: name, logo, palette, fonts, wireframes — Partner
- [ ] Map: draw polygon, bounding box, lat/lon input — Partner
- [ ] Burning calendar heatmap (years × months), linked to map and charts — Partner
- [ ] Anomaly + percentile panel, trend chart, hotspot details panel — Partner
- [ ] Exports: CSV, GeoJSON, GeoTIFF — Khalid (API) + Partner (buttons)
- [ ] Harmonization method, tested on mock data (recover the planted gap) — Khalid
- [ ] "How we harmonized" page + data limitations page — both
- [ ] Deploy a test version — both
- [ ] **Nov 13:** download real FIRMS archives, clean, harmonize, switch API to real data — Khalid

### In progress
_(nothing yet)_

### Done
- [x] Private GitHub repo + README — Khalid (Oct 31)

## Decisions

- **Oct 31:** Harmonization is the core of the project; the MODIS vs VIIRS view is secondary.
- **Oct 31:** Demo regions are Río Negro / Chile (CONAE's July 2026 case) and the Nile Delta.
- **Oct 31:** No prediction chart, no gamification. Anomaly detection instead.

## Log

_Newest first. One entry per work session._

### Oct 31 — Khalid
- Did: created repo, README, this file.
- Next: agree on roles, then the data contract.
- Broken / blocked: nothing.
