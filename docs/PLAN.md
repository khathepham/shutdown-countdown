# Appropriations Tracker: Plan

A website that shows, for each fiscal year, where every department's funding stands: what the President proposed, what the House and Senate committees and floors approved, and what became law, with the dollar amounts at each stage, kept current from official government sources.

This plan is meant to teach as well as direct. Each section says what we chose, why, and what we gave up.

Status: revision 4 (Dec 24, 2026).

- Revision 4: competing proposals. Every amount now belongs to one version of one bill (or to the President's request), so House, Senate, omnibus and CR figures sit side by side and never overwrite each other. See section 6a. The API contract changes are additive, so the current UI keeps working.
- Revision 3: adds the department list and change feed shapes to the API contract. The Vue UI is in progress on the `ui-scaffold` branch.
- Revision 2: a backend API server reading from your own database replaces the static-JSON approach. Kha builds the ingest job, database and API; Claude builds the Vue UI for Kha's review.

---

## 1. Architecture: three pieces around one database

```
  ┌──────────────────┐   writes   ┌────────────┐   reads   ┌──────────────┐   JSON   ┌──────────┐
  │ Ingest job       │──────────► │  Database  │ ◄──────── │  API server  │ ◄──────► │  Vue UI  │
  │ (Python, hourly) │            │            │           │  (Python)    │  /api/*  │ (browser)│
  └──────────────────┘            └────────────┘           └──────────────┘          └──────────┘
   Congress.gov, GovInfo, OMB                                read-only
            Kha                        Kha                       Kha                    Claude
```

- **Ingest job:** runs on a schedule, fetches from the government sources, parses bill text, writes to the database. It is the only thing that writes.
- **Database:** the single source of truth.
- **API server:** answers the Vue app's requests by reading the database. It never calls Congress.gov or GovInfo itself.
- **Vue UI:** calls the API and renders pages.

### Why split the job from the server

It's tempting to have the API server fetch from Congress.gov when a page is requested. Keeping them apart is better here:

- **The API key stays in one place**, the job, and never reaches the browser or the request path.
- **Rate limits stay predictable.** Visitors never trigger government API calls, so traffic can't burn through the ~5,000 requests/hour key limit.
- **Slow work happens offline.** Parsing a large omnibus XML takes seconds; nobody waits on it.
- **Each piece fails alone.** If Congress.gov is down, the site keeps serving the last good data, and the job retries next hour.
- **Each piece is simple to test.** The job is "sources in, rows out". The server is "rows in, JSON out".

### What the server buys us over static files (revision 1's approach)

Real queries: filter accounts by agency, compare fiscal years, page through a change log, search account names. Later, user features such as alerts. The cost is one more process to run and keep patched.

### "Live" in practice

The job runs hourly (more often near a funding deadline) and asks Congress.gov only for bills changed since its last run. The API exposes a last-updated time; the UI checks it every few minutes and refreshes when it moves.

---

## 2. Who builds what

| Piece | Owner | Notes |
|---|---|---|
| Ingest job (fetching, classifying bills, parsing amounts) | **Kha** | Claude can review on request |
| Database schema and migrations | **Kha** | |
| API server | **Kha** | |
| **API contract** (endpoints and JSON shapes, section 5) | **Claude drafts, Kha decides** | This is the seam between our halves, so we agree it before either side builds against it |
| Vue UI | **Claude** | Built against mock data matching the contract, then pointed at your server. Kha reviews each piece |
| Hosting and deploy | **Kha's call** | Section 9 |

Because the contract comes first, we can work in parallel: I build the UI on mock data while you build the backend, and they meet once your server answers the first endpoint.

---

## 3. Stack choices (recommendations; yours to decide)

### API server: FastAPI (recommended) or Flask

- **FastAPI:** you declare response shapes as Pydantic models; it validates them and publishes an OpenAPI spec with interactive docs at `/docs`. That spec can generate TypeScript types for the UI, so the contract is enforced in code on both sides. It's async-first, but plain `def` handlers work fine for this.
- **Flask:** you already know it from work, so less new material. Response shapes are up to you, and contract docs are written by hand.

The learning tradeoff: FastAPI teaches typed APIs and schema-first design; Flask lets you spend your learning budget on the data side instead.

### Database: PostgreSQL (recommended) or SQLite

- **PostgreSQL:** the job and the server are separate processes, likely separate containers, and Postgres is built for that. You'll learn real-world features worth knowing: `NUMERIC`/`BIGINT` for money, constraints, indexes, `EXPLAIN`, `JSONB` for raw source payloads, and migrations. Runs easily as a container in your homelab.
- **SQLite:** a single file, no server. One writer and several readers is fine in WAL mode. Simplest to start, with a migration to Postgres later if needed.

### Data access: start with SQL, add an ORM only if it helps

Suggested path: write the schema as plain SQL migrations first, so you learn the database itself. Then choose between keeping raw SQL (psycopg) or adopting SQLAlchemy 2.0, with Alembic for migrations.

### Money

Store dollar amounts as **integers (BIGINT dollars)**, never floats. Floats can't represent many decimal values exactly, and sums drift. Bill text amounts are whole dollars; OMB's are thousands of dollars, so multiply by 1,000 on load.

### Running it

A `docker-compose.yml` with four services fits your homelab: `db` (Postgres), `api`, `ingest` (cron-style scheduler, or a systemd timer on the host), and `web` (nginx serving the built Vue files and proxying `/api` to the API server). The same setup can move to a cloud host later.

---

## 4. Where the data comes from

| Source | What it gives us | Structured dollar amounts? | Access |
|---|---|---|---|
| **Congress.gov API v3** (Library of Congress) | Bill list, titles, actions (dates, votes), text versions, committee reports, public law numbers | No | Free api.data.gov key, about 5,000 requests/hour, JSON or XML, paged with `limit` (max 250) and `offset` |
| **GovInfo bill text** (GPO), bulk XML | Full text of each version (reported, passed, enrolled). Appropriations bills carry `bill-type="appropriations"` and use `<appropriations-major>` (department), `<appropriations-intermediate>` (agency or account), `<appropriations-small>` (sub-heading), each with a `<header>` and a `<text>` holding the dollar amount | **Yes, inside prose** | Bulk files are public; GovInfo API uses the same api.data.gov key |
| **GovInfo BILLSTATUS** bulk XML/JSON | The same status data, one file per bill: actions with `actionCode` and `type`, `textVersions`, `laws`, `committeeReports`, `recordedVotes` | No | Public bulk download, no key |
| **OMB Public Budget Database** (on GovInfo as `BUDGET-2027-DB`) | The President's request: budget authority by agency, bureau and account, by year, flagged Discretionary or Mandatory (`budauth.xlsx`, thousands of dollars) | **Yes, cleanly** | Public download, once a year |
| **CRS Appropriations Status Table** on Congress.gov | The best human-made stage summary, including subcommittee markups | No | Web page only. Use to check results, not as a source |
| **House and Senate Appropriations Committee sites** | Subcommittee markup dates, summaries, topline totals | Toplines only | Web pages, no API |
| **USAspending.gov API** | Money made available and spent after enactment | Yes | No key. Later phase |

### The hard part: the dollar figures

Status is structured. **Dollar amounts by account are the real work**, and this is the part of your half most worth slowing down on:

1. **They live in legal prose.** "Salaries and expenses: For necessary expenses of ..., $1,517,455,000, to remain available until September 30, 2028, of which $10,000,000 shall be ..." The first figure is usually the appropriation, but "of which" amounts, transfers, rescissions, limitations and advance appropriations look the same. Parse with rules, store a confidence flag per figure, and check subcommittee totals against the committees' published toplines.
2. **There's no shared account ID.** OMB has account codes; bill text has only headings. Matching them takes name matching plus a hand-kept crosswalk file.
3. **Departments don't line up with bills.** The Forest Service (Agriculture) is funded in the Interior bill; FDA (HHS) is in the Agriculture bill. A department view sums accounts across bills.
4. **Continuing resolutions have no account amounts.** A CR funds "at last year's rate" through a date, with exceptions. Show it as a status, not as figures.

**Subcommittee markups** aren't in Congress.gov, because the bill is introduced only once the full committee reports it. For v1, enter those dates by hand from the committee sites.

---

## 5. API contract (draft for your review)

Conventions:

- All routes under `/api`. JSON only.
- Amounts are **integer dollars**; `null` means that stage hasn't happened, which is different from `0`.
- Dates are ISO 8601 (`2026-09-02`); timestamps are UTC with `Z`.
- Stages use these exact strings: `request`, `house_subcommittee`, `house_committee`, `house_passed`, `senate_subcommittee`, `senate_committee`, `senate_passed`, `final_passage`, `enacted`.
- Errors return a status code and `{"detail": "..."}`.
- Every amount carries enough to link back to its source document.

### Endpoints

| Method and path | Returns | Used by |
|---|---|---|
| `GET /api/meta` | Last update time, fiscal years available, current fiscal year | Every page (header, refresh check) |
| `GET /api/fy/{fy}/summary` | The 12 subcommittees with furthest stage, toplines by stage, and CR status | Home board |
| `GET /api/fy/{fy}/departments` | Departments with totals by stage | Department list |
| `GET /api/fy/{fy}/departments/{slug}` | One department's accounts, with an amount per stage | Department page |
| `GET /api/bills/{congress}/{type}/{number}` | One bill: titles, subcommittees covered, action timeline, text versions | Bill page |
| `GET /api/fy/{fy}/changes?since=...&limit=...` | Recent changes, newest first | "What changed" feed |

### Example: `GET /api/meta`

```json
{
  "last_updated": "2026-12-08T14:00:12Z",
  "current_fy": 2027,
  "fiscal_years": [2026, 2027]
}
```

### Example: `GET /api/fy/2027/summary`

```json
{
  "fy": 2027,
  "cr": { "active": true, "through": "2026-12-11", "law": "P.L. 119-103" },
  "subcommittees": [
    {
      "slug": "agriculture",
      "name": "Agriculture, Rural Development, FDA",
      "furthest_stage": "house_passed",
      "stages": {
        "house_committee": { "date": "2026-04-29", "detail": "35-25" },
        "house_passed": { "date": "2026-06-04", "detail": "213-210" }
      },
      "toplines": { "request": null, "house_committee": 26300000000, "house_passed": 26300000000 },
      "bills": [{ "congress": 119, "type": "hr", "number": 0, "chamber": "house" }]
    }
  ]
}
```

(Values in examples are illustrative. Bill numbers are placeholders.)

### Example: `GET /api/fy/2027/departments/veterans-affairs`

```json
{
  "fy": 2027,
  "slug": "veterans-affairs",
  "name": "Department of Veterans Affairs",
  "totals": { "request": 0, "house_committee": 0, "house_passed": 0 },
  "accounts": [
    {
      "id": 1234,
      "agency": "Veterans Health Administration",
      "name": "Medical Services",
      "subcommittee": "milcon-va",
      "amounts": {
        "request":        { "amount": 0, "source_url": "...", "confidence": "high", "version_id": 11 },
        "house_committee":{ "amount": 0, "source_url": "...", "confidence": "medium", "version_id": 42 },
        "house_passed":   null
      },
      "other_versions": [
        { "version_id": 37, "stage": "house_committee", "label": "H.R. 0 as reported (earlier vehicle)",
          "date": "2026-04-21", "amount": 0, "source_url": "...", "confidence": "medium" }
      ],
      "prior_year_enacted": 0
    }
  ]
}
```

### Example: `GET /api/bills/119/hr/0`

```json
{
  "congress": 119, "type": "hr", "number": 0,
  "title": "Military Construction, Veterans Affairs, and Related Agencies Appropriations Act, 2027",
  "fy": 2027, "kind": "regular", "subcommittees": ["milcon-va"],
  "congress_gov_url": "...",
  "timeline": [
    { "date": "2026-04-21", "stage": "house_committee", "text": "Reported by the Committee on Appropriations", "detail": "H. Rept. 119-...", "source_url": "..." }
  ],
  "text_versions": [ { "code": "rh", "date": "2026-04-21", "xml_url": "...", "pdf_url": "..." } ]
}
```

### Example: `GET /api/fy/2027/departments`

```json
{
  "fy": 2027,
  "departments": [
    { "slug": "veterans-affairs", "name": "Department of Veterans Affairs",
      "totals": { "request": 0, "house_committee": 0, "house_passed": 0 } }
  ]
}
```

### Example: `GET /api/fy/2027/changes?limit=5`

```json
{
  "fy": 2027,
  "changes": [
    { "at": "2026-09-02T18:30:00Z",
      "summary": "Continuing resolution through Dec 11 signed into law.",
      "bill": { "congress": 119, "type": "hr", "number": 6500, "chamber": "house" },
      "stage": "enacted" }
  ]
}
```

A bill's `kind` is one of `regular`, `minibus`, `omnibus`, `cr`, `supplemental`. A timeline entry's `stage` is `null` for actions that don't move the bill to a new stage (e.g. "Received in the Senate").

Each value in `amounts` is the **headline** version for that stage (section 6a says how it is picked) and names it with `version_id`. `other_versions` lists every other version that set an amount for the account, newest first; it is empty when there is only one. Both fields are additions, so a client that ignores them still works.

The summary's `cr` stays the CR in force (or `{"active": false}`). An added `crs` array lists every CR for the fiscal year, oldest first: `{ "bill": {...}, "through": "2026-12-11", "rule": "prior_year_rate", "law": "P.L. 119-103", "enacted_on": "2026-09-30" }`.

The TypeScript version of every shape above is in `web/src/api/types.ts`. If you go with FastAPI, your Pydantic models and that file should describe the same thing; later we can generate the TypeScript from your OpenAPI spec so they can't drift.

Questions for you on the contract: should `departments/{slug}` include prior-year enacted (it needs last year's enrolled bills parsed too)? And do you want the change feed in v1 or later?

---

## 6. Data model (your half; a starting point)

The core idea: **every amount belongs to one stage of one bill text** (or to the OMB request).

| Stage | Source |
|---|---|
| `request` | OMB Public Budget Database |
| `house_subcommittee` | Entered by hand (date only) |
| `house_committee` | Text version `rh` + "reported" action |
| `house_passed` | Text version `eh` + floor vote action |
| `senate_subcommittee` | Entered by hand (date only) |
| `senate_committee` | Text version `rs` |
| `senate_passed` | Text version `es` / `eas` |
| `final_passage` | Text version `enr` |
| `enacted` | "Became Public Law" action + `enr` text |

Tables:

- **fiscal_year**: `fy`, status note.
- **subcommittee**: 12 canonical rows with House and Senate names.
- **measure**: congress, type, number, title, fiscal year, kind (`regular`, `minibus`, `omnibus`, `cr`, `supplemental`). Unique on (congress, type, number).
- **measure_subcommittee**: which subcommittees a bill covers; an omnibus covers several, one per division.
- **stage_event**: measure, stage, date, detail, source URL.
- **text_version**: measure, version code, date, XML URL, fetched-at, content hash. Unique on (measure, code).
- **version**: one set of numbers someone proposed or enacted. Fiscal year, stage, date, label, source URL, and either a text_version (for bill text) or kind `request` (for the President's budget). A text version maps to exactly one version row.
- **department / agency / account**: the account tree by normalized name, with an optional OMB account code from the crosswalk.
- **amount**: version, account, amount (BIGINT), confidence, source URL. Unique on (version, account). Stage and fiscal year come from the version, so two bills at the same stage can't collide.
- **continuing_resolution**: measure, fiscal year, through date, rule (e.g. `prior_year_rate`), base fiscal year, enacted on. A new row each time a CR is extended.
- **ingest_run** and **change**: when the job ran and what it changed; this feeds `/api/meta` and the change feed.

### 6a. Competing proposals

Several sets of numbers exist for the same account at once: the President's request, the House bill, the Senate bill, sometimes a second House vehicle (a minibus that folds in a bill that already passed), and finally an omnibus or a CR. The rule is: **store every version, never overwrite, and pick a headline only when reading.**

- **Storing.** Each text version of each bill becomes one `version` row, and every dollar figure parsed from it is an `amount` on that version. The OMB request is one more version with stage `request`. Nothing is updated in place, so the history is always there.
- **Picking the headline.** For each account and stage, the API shows the version with the latest date. For `final_passage` and `enacted`, a version from a measure that became law always wins. Write this as one SQL query (a `DISTINCT ON (account, stage) ... ORDER BY date DESC` in Postgres) rather than storing a "current" flag that the job must keep in sync.
- **Omnibus and minibus bills.** An omnibus is one measure covering several subcommittees through its divisions (`measure_subcommittee`). Its `enr` text produces final amounts for accounts that earlier standalone bills also covered; those earlier House and Senate versions stay as they were.
- **CRs.** A CR doesn't restate account amounts; it says "keep spending at last year's rate through a date". Store that rule in `continuing_resolution`, not copies of numbers. The few accounts a CR sets explicitly (its "anomalies") are stored as amounts on the CR's version. The UI shows a CR as a banner and a date, plus last year's enacted amount as the effective level.
- **The UI.** Department and account views keep four columns: Request, House, Senate, Final. Each shows its headline version; when `other_versions` isn't empty, a small "2 other versions" link opens the list. The bill page already shows each bill's own text versions.

Two habits worth building in early: make the job **idempotent** (running it twice changes nothing, thanks to the unique keys and content hashes), and keep the **raw source payload** (e.g. a `JSONB` column or saved files) so you can re-parse later without re-downloading.

---

## 7. The Vue UI (my half)

**Stack:** Vue 3 with the Composition API, Vite, Vue Router. Pinia only if pages need shared state. TypeScript recommended, so the API contract's shapes are checked at build time (generated from FastAPI's OpenAPI spec if you choose FastAPI).

**Pages:**

1. **Home (fiscal year board):** 12 subcommittee cards with stage progress, toplines, and a banner for the current CR and its end date.
2. **Department page:** accounts as rows, stages as columns (Request, House Cmte, House Passed, Senate Cmte, Senate Passed, Enacted), with the change against the request and last year. Each figure links to its source.
3. **Bill page:** action timeline with dates and votes, links to Congress.gov and each text version.
4. **About the data:** sources, last update, known gaps.

**Components:** `StageProgress`, `StageTimeline`, `AmountCell`, `AccountTable`, `CrBanner`, `LastUpdated`.

**Working against your server before it exists:** the UI has a mock mode serving fixture JSON that matches section 5. In development, Vite proxies `/api` to your local server once it's up, so switching is one setting.

**How you'll review:** I'll build one page at a time, each with a short note on how it works and what to look at. You review the code and a screenshot or a local run before I move on.

---

## 8. Repository layout

```
appropriations-website/
  docs/PLAN.md
  docker-compose.yml
  db/migrations/          Kha: SQL schema migrations
  ingest/                 Kha: the scheduled job
    sources/              Congress.gov, GovInfo, OMB clients
    classify.py, stages.py, parse_bill.py
    tests/fixtures/       saved real XML/JSON so tests run offline
  api/                    Kha: the API server
  crosswalk/accounts.csv  Kha: bill heading ↔ OMB account matches
  web/                    Claude: Vite + Vue app
    src/mocks/            fixture JSON matching the contract
```

---

## 9. Milestones

The two halves run in parallel and meet at each "Together" step.

| # | Kha (backend) | Claude (UI) | Together | You'll learn |
|---|---|---|---|---|
| 0 | API key; repo; pick FastAPI/Flask and Postgres/SQLite | Vue scaffold, routing, mock mode | Agree the API contract | Project setup, contract-first design |
| 1 | Schema v1; Congress.gov client; classify FY2027 bills; stage events from actions | Home board on mocks | `/api/meta` and `/api/fy/{fy}/summary` live; UI switches to your server | REST paging, rate limits, migrations |
| 2 | `/api/bills/...` | Bill page with timeline | Bill page on real data | Joins, API design |
| 3 | Parse one bill's XML into accounts and amounts (one `version` per text version), with fixture tests | Department page on mocks | Department page on real data | XPath, messy text, testing |
| 4 | Load OMB request; build crosswalk; department totals across bills | Request vs. stage comparisons | Full department view | Joining without shared keys |
| 5 | Hourly incremental runs; change log | Auto-refresh; "what changed" feed | Live end to end | Idempotent jobs, scheduling |
| 6 | Docker compose | Production build, About page | Deploy, once you say where | Containers, hosting |

---

## 10. Decisions for Kha

1. **FastAPI or Flask** for the API server. Recommended: FastAPI.
2. **PostgreSQL or SQLite.** Recommended: PostgreSQL.
3. **TypeScript or JavaScript** for the UI. Recommended: TypeScript.
4. **The API contract** in section 5: approve, or tell me what to change.
5. **v1 scope.** Recommended: FY2027 only.
6. **Where code lives.** A Git repo (private, wherever you like) once we start; creating it is yours.
7. **Hosting**, later: your homelab or a cloud host. Public deploy waits for your say.
8. **API key:** signing up at api.data.gov is yours. Keep the key in an environment variable on the ingest job only.

## 11. Practical note

My cloud workspace can't reach congress.gov or govinfo.gov. That doesn't affect the UI, which I'll build against mock data, but it means your ingest job's first live runs happen on your machine or homelab.
