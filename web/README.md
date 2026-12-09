# web: the Vue UI

Vue 3 (Composition API, `<script setup>`), TypeScript, Vite, Vue Router, Vitest.

## Commands

```sh
npm install
npm run dev        # dev server with hot reload, sample data by default
npm run test:unit  # Vitest (add `-- --run` to run once)
npm run build      # vue-tsc type check, then production build to dist/
npm run lint       # oxlint + ESLint
npm run format     # Prettier
```

## npm audit

`npm audit --omit=dev` checks only what ships to the browser, and it should
report 0 vulnerabilities. The `overrides` block in package.json moves two
packages used by the test tools (js-beautify's glob and editorconfig) to fixed
versions, so a plain `npm audit` should be clean too.

Never run `npm audit fix --force` here. It "fixes" things by downgrading
packages to old major versions.

npm itself should not be a dependency of this project. Install it globally with
`npm install -g npm@11`. If `npm ls npm` lists it inside `web`, remove it with
`npm uninstall npm`.

## Sample data or your API

`.env.development` sets `VITE_USE_MOCKS=true`, so the dev server serves the fixtures in
`src/mocks/data.ts` and needs no backend. To use your API, create `.env.development.local`
(git-ignored) with `VITE_USE_MOCKS=false`. Requests to `/api` are then proxied to
`VITE_API_TARGET` (default `http://localhost:8000`). See `vite.config.ts`.

Production builds never include the sample data and always call `/api`.

## Where things are

```
src/
  api/
    types.ts       The API contract as TypeScript types (mirrors docs/PLAN.md, section 5)
    client.ts      One function per endpoint; switches between real fetch and mocks
    stages.ts      Stage order, labels, and helpers
    errors.ts      ApiError (HTTP status + the contract's `detail` message)
  mocks/
    data.ts        Sample responses, typed against types.ts
    handlers.ts    Maps API paths to sample responses, returns 404s like the server
  composables/
    useAsync.ts    Load data for a page: loading/error state, cancels stale requests
    useMeta.ts     Polls /api/meta and bumps `version` when new data is published
  components/      Reusable pieces (cards, tables, timeline, CR countdown)
  views/           One component per page, wired up in router/index.ts
  utils/format.ts  Dollar, percent and date formatting
  __tests__/       Vitest specs
```

## Ideas worth knowing in this code

- **Contract-first, typed.** `src/api/types.ts` is the API contract. The sample data is typed
  against it, so changing a field name breaks `npm run build` everywhere it's used, including
  the fixtures. If the API uses FastAPI, these types can later be generated from its OpenAPI spec.
- **`null` is not `0`.** An amount of `null` means the stage hasn't happened; `0` is a real
  zero. `formatDollars` shows `—` for null.
- **Dates without time zone bugs.** `new Date('2026-09-02')` is midnight UTC, which is Sep 1 in
  Washington. `formatDate` builds dates from their parts instead (see the test).
- **Stale request protection.** `useAsync` aborts the previous request when the route changes,
  so a slow answer for the last page can't overwrite the current one.
- **Live updates without websockets.** The ingest job updates hourly, so the UI polls the tiny
  `/api/meta` every 5 minutes (and when the tab regains focus). Pages watch `version` and reload
  only when `last_updated` actually changes.
- **Lazy routes.** Pages other than the home board are split into their own files and
  downloaded on first visit (see `router/index.ts` and the build output).
- **Neutral colors.** Increases and decreases are blue and orange rather than green and red,
  because more spending isn't inherently good or bad.

## Pages

| Route | Page | Endpoint(s) |
|---|---|---|
| `/`, `/fy/:fy` | Overview: CR countdown, 12 bill cards, recent changes | `meta`, `summary`, `changes` |
| `/fy/:fy/departments` | Department totals by stage | `departments` |
| `/fy/:fy/departments/:slug` | Accounts by stage, grouped by agency | `department`, `summary` |
| `/bills/:congress/:type/:number` | Bill timeline and text versions | `bill` |
| `/about` | Sources and known gaps | `meta` |

Sample data has full detail for two departments (`veterans-affairs`, `agriculture`) and two
bills (H.R. 9010, a placeholder MilCon-VA bill, and H.R. 6500, the CR). Other pages show the
"no sample data" state, which is also how a 404 from the real API looks.
