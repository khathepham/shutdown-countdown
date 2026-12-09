# shutdown-countdown

Tracks federal appropriations by department: what the President requested, what the House and
Senate committees and floors approved, and what became law, with dollar amounts at each stage.
Data comes from Congress.gov, GovInfo and OMB.

The full plan, including the reasoning behind each choice and the API contract, is in
[docs/PLAN.md](docs/PLAN.md).

## How it fits together

```
ingest job (Python, hourly) ──writes──► database ◄──reads── API server ◄──/api──► Vue UI
```

| Folder | What | Who |
|---|---|---|
| `web/` | Vue 3 + TypeScript UI | Claude, reviewed by Kha |
| `ingest/` | Scheduled job pulling from Congress.gov, GovInfo, OMB | Kha |
| `api/` | Read-only API server | Kha |
| `db/` | Schema and migrations | Kha |

Only `web/` exists so far.

## Getting started

### Frontend (works today, with sample data)

You need Node.js 22.18+ or 24.12+ and npm 11 or newer.
(npm 10.9 crashes on this dependency tree with "Cannot read properties of null (reading 'edgesOut')";
`npm install -g npm@11` fixes it.)

```sh
cd web
npm install
npm run dev        # http://localhost:5173, using sample data
npm run test:unit  # unit tests
npm run build      # type-check and production build
```

### Backend (yours to build)

- Python 3.12 or newer.
- PostgreSQL (if you choose it): for local development,
  `docker run --name approps-db -e POSTGRES_PASSWORD=dev -p 5432:5432 -d postgres:17`.
- A free api.data.gov key for Congress.gov and GovInfo. Keep it in an environment variable
  (for example `CONGRESS_API_KEY`) and out of this repo, which is public.

### Connecting the UI to your API

1. Run your API server on port 8000 with routes under `/api` (see docs/PLAN.md, section 5).
2. In `web/.env.development.local` (git-ignored), set `VITE_USE_MOCKS=false`.
3. Restart `npm run dev`. The dev server forwards `/api` to `http://localhost:8000`.
