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
- **Before Nov 13** (bugs from the PR #1 review, pipeline, Khalid's area): X16 archive (SP) and NRT copies of a hotspot both survive ingest, so overlap weeks double-count · X17 `data_version` is date-only, so two builds on one day share a version. Details: `docs/reviews/pr-01-f1-contracts.md`
- Phase 5 UI polish (Higgsfield etc.) and Phase 6 submission: after the MVP checklist in PLAN.md §12

### In progress
- (nothing)

### In review (PR open, merge in this order)
1. F1 data contract — PR #1 · plus X15 contract 1.0.1 text fixes on branch `claude/project-checkout-ijjqao` (PR #1 with `main` merged in, so the TEAM.md conflict is resolved; no PR opened yet). Contract change: needs both to agree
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

From PR #2 on, each PR is built on the one before it; after merging one, the next retargets to `main` by itself. PR #1 is separate (branched from `main`, touches only `contracts/`, `PLAN.md`, `TEAM.md`), so it can merge before or after #2.

### Done
- [x] Private GitHub repo + README — Khalid (Oct 31)

## Decisions

- **Oct 31:** Harmonization is the core of the project; the MODIS vs VIIRS view is secondary.
- **Oct 31:** Demo regions are Río Negro / Chile (CONAE's July 2026 case) and the Nile Delta.
- **Oct 31:** No prediction chart, no gamification. Anomaly detection instead.
- **Oct 31:** Global coverage: harmonized 0.1° monthly grid for anywhere; full hotspot points for demo regions, on-demand elsewhere.
- **Oct 31:** Function first. UI polish (Higgsfield 3D scroll, tracking shots) waits until the core works on real data. globe.gl is allowed now.

## Log

_Newest first. One entry per work session._

### Nov 3 — Claude
- Did: reviewed PR #1 (two passes, ~28 findings, each checked against the code at the top of the stack). Merged `main` into PR #1 to fix the TEAM.md conflict. X15: contract 1.0.1 fixes the wrong worked examples and brings the text in line with what the code already does. Added X16 and X17 to the Board. Wrote `docs/reviews/pr-01-f1-contracts.md` with the findings still to check, by PR.
- Next: partner OKs the contract change; review PR #2 (F4 `cell_id`) and check finding #16 (Python vs TS rounding) there.
- Broken / blocked: nothing. Note: the stack's later PRs don't include `contracts/*.md` (PR #2 was branched from `main`, not PR #1), but nothing conflicts.

### Nov 1 — Khalid
- Did: F1 data contract: `contracts/README.md`, `firms-input.md`, `grid.md` (cell_id + test vectors + strata), `data-products.md`, `api.md` (10 endpoints, AOI forms, errors, shareable URL).
- Next: partner reviews the PR; then F3 repo skeleton / F4 cell_id implementation.
- Broken / blocked: FIRMS column names and enum spellings are from the docs and still need checking on the first real file.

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
