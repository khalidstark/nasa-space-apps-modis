# Frontend

Next.js (App Router) + TypeScript. Layout and colours follow the UI mockup (`~/projects/nasa-ui-mockup`, not in the repo).

```
npm install
npm run dev          # http://localhost:3000, talks to the API at NEXT_PUBLIC_API_URL (default http://localhost:8000)
npm test             # node --test: lib/grid.ts against contracts/grid-test-vectors.json, lib/api.ts
npm run lint && npm run typecheck && npm run build
```

Run the backend next to it: `cd ../backend && uv run uvicorn app.main:app --reload`. Its default CORS origin is `http://localhost:3000`.

| Path | What |
|---|---|
| `app/` | pages: `/` landing, `/explore` explorer, `/method` method |
| `components/` | UI pieces |
| `lib/api.ts` | typed API client; request types from `lib/api-types.ts`, response types written from `contracts/api.md` |
| `lib/api-types.ts` | generated from `contracts/openapi.json` with `npm run gen:api`; CI fails if it's stale |
| `lib/grid.ts` | the 0.1° grid (twin of `pipeline/almatafi/cells.py`) |

Styling is plain CSS with the mockup's tokens (`app/globals.css`) rather than Tailwind: the mockup is already written that way, and it keeps one less build tool.
