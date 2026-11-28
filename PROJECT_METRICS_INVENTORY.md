# Tally project metrics inventory

**Audit scope:** repository files under `tally_web/` and `tally_api/`, including app source, tests, Prisma schema, package manifests, OpenAPI contract, and GitHub Actions workflows.

**Purpose:** record which metrics an AI can accurately derive from this checkout, which measurements require running tools, and which require production telemetry. Counts below are repository snapshots, not claims about production behavior.

Earlier sections retain their original snapshots. The latest cleanup and
verification results are in Section 10; older source counts were not rewritten
to imply that those historical runs measured the current tree.

## 1. Repository-derived metrics

These can be recomputed from the files without access to a deployed service.

### Application structure

| Metric                         | Count / result | Counting scope                                                                                     |
| ------------------------------ | -------------: | -------------------------------------------------------------------------------------------------- |
| Frontend pages                 |             14 | `tally_web/src/app/**/page.tsx`; Next.js route-group names such as `(public)` are not URL segments |
| Frontend URL routes            |             14 | Derived from those page files; dynamic detail route is `/applications/[id]`                        |
| OpenAPI operations             |             53 | HTTP method + path pairs in `tally_api/contracts/openapi.json`                                     |
| Component TSX files            |             78 | All `.tsx` files under `tally_web/src/components/`                                                 |
| Shared component-library files |             72 | 25 in `ui/`, 46 in `app-ui/`, 1 in `shared/`                                                       |
| Layout/provider TSX files      |              6 | 4 in `components/layout/`, 2 in `components/providers/`                                            |
| Feature TSX files              |             20 | `.tsx` files under `tally_web/src/features/`                                                       |
| Frontend feature directories   |              8 | applications, auth, dashboard, export-import, interviews, notes, settings, tags                    |
| Prisma model files             |             15 | `tally_api/prisma/schema/models/*.prisma`                                                          |
| Prisma enum files              |              2 | `tally_api/prisma/schema/enums/*.prisma`                                                           |
| Migration directories          |              6 | Immediate directories under `tally_api/prisma/migrations/`                                         |

Frontend page paths:

`/`, `/auth/social/callback`, `/applications`, `/applications/[id]`, `/dashboard`, `/interviews`, `/settings`, `/forgot-password`, `/login`, `/register`, `/reset-password`, `/verify-email`, `/offline`, `/ui-preview`.

### API operations by module

The count is based on operation entries in the checked-in OpenAPI contract. OAuth provider operations and the email webhook are included.

| Module                          | Operations |
| ------------------------------- | ---------: |
| Auth, OAuth, connected accounts |         18 |
| Applications                    |         13 |
| Interviews                      |          5 |
| Tags                            |          4 |
| Notifications                   |          3 |
| Users                           |          2 |
| Notes                           |          2 |
| Export                          |          2 |
| Dashboard                       |          1 |
| Health                          |          1 |
| Import                          |          1 |
| Email webhook                   |          1 |
| **Total**                       |     **53** |

### Backend source-layer inventory

Counted as TypeScript files by filename suffix under `tally_api/src/`.

| Layer         | Files |
| ------------- | ----: |
| Route modules |    15 |
| Controllers   |    12 |
| Services      |    19 |
| Repositories  |    15 |
| Validators    |     8 |

### Source footprint

Across `tally_web/src/` and `tally_api/src/`:

- 197 `.ts` files
- 125 `.tsx` files
- 1 `.css` file
- 10 `.md` files
- 48,733 lines across `.ts`, `.tsx`, `.js`, and `.jsx` files, using `wc -l`

The line count is a raw physical-line count, not logical statements or maintained-code-only LOC. It can include generated or otherwise machine-oriented source if such files are present under those source trees.

### Packages, scripts, workflows

| Project                       | Runtime dependencies | Dev dependencies |
| ----------------------------- | -------------------: | ---------------: |
| Web                           |                   20 |               16 |
| API                           |                   17 |               24 |
| **Combined manifest entries** |               **37** |           **40** |

These are direct dependency entries from each package manifest; the combined totals do not deduplicate same-named packages across workspaces.

- GitHub Actions workflow files: **4** (CI and supply-chain guard in each project)
- Dockerfiles: **2** (one per project)
- Playwright config files: **1** (frontend)
- Vitest config files: **2** (one per project)

CI workflow contents also allow code-derived enumeration of configured checks. The web CI includes install, lint, typecheck, tests, and production build. The API CI includes Postgres-backed setup, contract generation/validation, identity/repository audits, lint, typecheck, format, tests, build, Docker image build, and release smoke test.

### State/data-fetching patterns

- Redux Toolkit store with `auth` and `ui` slices.
- RTK Query `createApi` base plus **9 resource-specific `injectEndpoints` modules**.
- RTK Query query/mutation hooks and tag-based cache invalidation are present.
- A code search found no `onQueryStarted`, `updateQueryData`, or explicit optimistic-update implementation in the web source.
- A code search found no SWR or React Query usage.

### Accessibility markers in source

- 104 JSX `aria-*` assignments across 37 TSX files in `tally_web/src/`.
- This is a source-occurrence count, not an accessibility score or proof that every page is accessible.
- The repo contains role/name-based UI assertions in tests. After the improvements recorded below, the axe/Playwright scan passes on all seven scanned public/UI routes; this is automated coverage, not a complete manual accessibility audit.

### Other static implementation findings

- The backend source has separate route, controller, service, repository, and validator files (counts above), plus identity/repository boundary audit scripts referenced by API CI.
- API request IDs, structured request/error logging, a database health check, and rate limiting are implemented. The notification worker is configurable and schedules work on a 60-second interval when enabled.
- The web store uses RTK Query tag invalidation; no explicit optimistic-update handlers were found in the API slice source.
- No frontend analytics, Web Vitals collector, Prometheus client, OpenTelemetry SDK, or Sentry/PostHog integration was found in the searched package manifests and `src/` trees. This is scoped to those checked-in files, not external hosting configuration.
- No `next/image`, `next/dynamic`, or React `lazy()` call was found in frontend source. `next.config.ts` does configure image output formats (`webp`, `avif`), which by itself does not show that pages use the Next image component.
- A source diagnostics scan reported two Tailwind simplification suggestions in `tally_web/src/app/offline/page.tsx`: `min-h-[100dvh]` can be `min-h-dvh`, and `max-w-[420px]` can be `max-w-105`. These are style suggestions, not evidence of runtime defects.

## 2. Test and tool execution measurements

These require running the tools. They are a local execution snapshot, not static repository facts.

| Measurement                      | Result from available run                           | Limitation                                                                                  |
| -------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Vitest test files                | 54 (`tally_web/tests/unit/` and `tally_api/tests/`) | E2E Playwright specs are separate and excluded from Vitest                                  |
| Playwright spec files            | 4                                                   | Includes the axe audit spec for seven public/UI routes                                      |
| Vitest test declarations         | 157 `it()` / `test()` declaration sites             | Parameterized tests expand to multiple test cases                                           |
| Frontend Vitest cases            | 62 passed                                           | All 15 discovered frontend unit files passed                                                |
| Backend Vitest cases             | 128 passed                                          | All 39 test files passed with serial file execution and the local test PostgreSQL available |
| Combined Vitest cases discovered | 190 passed                                          | 62 frontend + 128 backend, run in their respective project workspaces                       |
| Coverage percentage              | Web 14.38% lines; API 83.91% lines                  | See per-dimension results and coverage denominator notes in the execution guide             |

The first parallel API coverage attempt had database test interference and was discarded. The final API run used serial file execution; all 128 tests passed.

### Lint, typecheck, and build results

Commands were run directly from each project using the installed local binaries.

| Project | Check                                     | Result          | Notes                                                                                                                                 |
| ------- | ----------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Web     | ESLint (`eslint .`)                       | **Passed**      | No output/errors                                                                                                                      |
| Web     | TypeScript (`tsc --noEmit`)               | **Passed**      | Ran after `next typegen --webpack` generated route types                                                                              |
| Web     | Production build (`next build --webpack`) | **Passed once** | Build succeeded in the elevated environment and generated all 15 Next.js routes; sandboxed attempts emitted a generic webpack failure |
| API     | ESLint (`eslint src tests`)               | **Passed**      | No output/errors                                                                                                                      |
| API     | TypeScript (`tsc --noEmit`)               | **Passed**      | No output/errors                                                                                                                      |
| API     | Build (`tsc -p tsconfig.build.json`)      | **Passed**      | No output/errors                                                                                                                      |

These are local check results, not GitHub Actions run-history metrics. The web production build passed outside the restricted sandbox; its generic sandbox failure was not reproduced in the elevated run.

## 3. Metrics that require an instrumented deployment

These cannot be derived reliably from the source code alone. The repository can show whether some building blocks exist, but a real value needs production traffic, telemetry, or an external measurement run.

| Metric                                                        | Why repository inspection is insufficient                             | Current repository evidence                                                                                                     |
| ------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Active users, retention, feature adoption, conversion funnels | Needs user/session event collection over time                         | No analytics SDK/event pipeline was found in package manifests or app source                                                    |
| Real-user LCP, INP, CLS, FCP                                  | Needs browser measurements from real or controlled sessions           | No Web Vitals collector was found                                                                                               |
| Production/field Lighthouse and Web Vitals                    | Local Lighthouse does not represent a public deployment or real users | Local production `/login` was measured in desktop and mobile emulation; see the execution guide                                 |
| Uptime history and availability percentage                    | Needs repeated external health checks and retained results            | Health route exists; no uptime history is stored in this repo                                                                   |
| API p50/p95/p99 latency and error rates                       | Needs a retained request sample/log stream and aggregation            | API uses `pino-http` request logging, request IDs, and structured error logs; no metrics backend/dashboard was found            |
| Database query latency, pool saturation, slow-query rate      | Requires runtime database monitoring/profiling                        | Health service checks whether database access succeeds; no query-latency dashboard was found                                    |
| Notification/email delivery rates over time                   | Needs durable aggregation of delivery events/logs                     | Delivery/worker event logging and persisted email/notification data structures exist; no aggregate delivery dashboard was found |
| Real user task completion or satisfaction                     | Requires user research or product event collection                    | Not derivable from code                                                                                                         |
| Current CI duration/pass rate trend                           | Needs workflow history from GitHub Actions                            | Workflow definitions exist; historical runs are outside this checkout                                                           |

The API uses `pino`/`pino-http`, request IDs, and a database health endpoint, so request/error logs and health responses can support some later analysis. This repository does not itself establish that logs are retained, centrally aggregated, or monitored.

## 4. Additional tool-generated metrics an AI can help collect

With the necessary tools and environment, an AI agent can run and record:

- Vitest coverage: lines, statements, branches, functions; measured for web and API, with report outputs saved under each project's ignored `coverage/` directory.
- Lint, typecheck, build, contract-validation, architecture-audit, and smoke-test pass/fail results.
- Lighthouse category scores and page-level diagnostics for local production `/login`, with multiple desktop/mobile runs.
- Bundle/build output size and route build behavior from the successful web production build.
- Axe/Playwright accessibility findings on seven public/UI routes; issues are recorded in the execution guide.
- Production dependency audit findings are recorded as JSON and summarized in the execution guide.
- API latency/error percentiles from retained structured request logs.

## 5. Tool-measured baseline

These are actual local measurements from 20 November 2026, not targets. Full method, run conditions, and repeat commands are in [`METRICS_EXECUTION_GUIDE.md`](./METRICS_EXECUTION_GUIDE.md).

### Tests and coverage

| Project |          Tests |     Statements/lines |           Branches |        Functions |
| ------- | -------------: | -------------------: | -----------------: | ---------------: |
| Web     |   35/35 passed |   8.42% (994/11,803) |   72.40% (181/250) |  25.95% (75/289) |
| API     | 128/128 passed | 88.63% (4,748/5,357) | 77.32% (873/1,129) | 94.11% (352/374) |

API coverage was collected with serial file execution and excludes generated Prisma client files. Web and API coverage reports are under their respective ignored `coverage/` directories.

### Accessibility

The axe/Playwright scan covered `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/offline`, and `/ui-preview`. All seven routes produced findings: 9 route/rule pairs affecting 20 elements, all marked serious by axe. `color-contrast` appeared on all routes; `aria-prohibited-attr` appeared on register and reset-password. This is an automated scan, not a complete manual accessibility audit.

### Lighthouse and bundle

Lighthouse 12.8.2 scanned the local production `/login` route in three desktop and three mobile runs. Median scores and key lab measurements:

| Emulation |      Performance | Accessibility | Best Practices | SEO |      FCP |      LCP | CLS |    TBT |
| --------- | ---------------: | ------------: | -------------: | --: | -------: | -------: | --: | -----: |
| Desktop   | 97 (range 75–97) |            96 |             96 |  60 |   290 ms | 1,252 ms |   0 |  26 ms |
| Mobile    | 74 (range 71–74) |            96 |             96 |  60 | 1,057 ms | 4,862 ms |   0 | 365 ms |

The first desktop run had a 25.2-second LCP; its two repeats were 1.25 and 1.23 seconds. The median and range are reported because the first run was an outlier. These are local lab results, not real-user telemetry. The successful Next production build emitted 15 route entries (13 static app pages, one dynamic application detail page, and `/_not-found`). Its `.next/static/chunks` directory was 3.1 MB, containing 45 JavaScript files: 2,940,231 raw bytes and 933,246 bytes after per-file gzip.

### Dependency audit

Registry audit results from `pnpm audit`:

| Workspace | Scope            | Advisory records | Findings | Low | Moderate | High | Critical |
| --------- | ---------------- | ---------------: | -------: | --: | -------: | ---: | -------: |
| Web       | Production       |               89 |       90 |   8 |       49 |   27 |        6 |
| Web       | All dependencies |              115 |      117 |   9 |       67 |   33 |        8 |
| API       | Production       |               41 |       41 |   2 |       24 |   14 |        1 |
| API       | All dependencies |               61 |       62 |   3 |       36 |   20 |        3 |

The full-tree critical advisories affect `next`, `proxy-addr`, and `tinypool` in web, and `proxy-addr` and `tinypool` in API. Audit exit status was 1 because advisories were found; these counts do not assess exploitability. JSON output is saved in [`artifacts/dependency-audit/`](../artifacts/dependency-audit/), and Lighthouse JSON/HTML is in [`artifacts/lighthouse/`](./artifacts/lighthouse/).

For every comparison, record the commit, command/tool version, environment, route/viewport (for browser metrics), and raw output. Without matching conditions, before/after figures may not be comparable.

## 6. Evidence paths

- Frontend pages: `tally_web/src/app/`
- Shared components: `tally_web/src/components/`
- Feature modules: `tally_web/src/features/`
- Redux/RTK Query: `tally_web/src/store/`
- API route modules: `tally_api/src/modules/`
- OpenAPI operation contract: `tally_api/contracts/openapi.json`
- Prisma schema/migrations: `tally_api/prisma/schema/` and `tally_api/prisma/migrations/`
- Tests/config: `tally_web/tests/`, `tally_api/tests/`, and each project's `vitest.config.ts`
- CI workflows: `tally_web/.github/workflows/` and `tally_api/.github/workflows/`

## 7. Improvement snapshot (20 November 2026)

This is a new measured snapshot after the changes made during the improvement pass. Section 5 remains the original baseline. Coverage percentages should be compared cautiously: the current Vitest coverage configs explicitly scope coverage to application `src/` files, so their denominator differs from the original snapshot. Raw current counts are given below.

### Changes made

- Updated web dependencies (including Next.js 16.4.6, Vitest 4.1.12, Vite 7.3.8) and API dependencies (including Nodemailer 10.6.1 and compression 1.8.2) to patched versions reported by the package audit; added pnpm overrides for vulnerable transitive versions.
- Added V8 coverage configuration for web and API. API coverage/test execution is serial across files to protect shared database tests from races.
- Added meaningful frontend unit coverage for auth controls/forms/layout/routing, application status badge, config/store behavior, and button variants/loading.
- Corrected light/dark primary and foreground colors and app-field helper text contrast. Corrected the registration consent checkbox accessible name.
- Added `aria-current="page"` to the active item in shared pagination, covered shared alert/empty-state/page-header/pagination/status-badge behavior, and added RTL cleanup to the shared Vitest setup so rendered UI does not leak between tests.
- Removed the login page's `useSearchParams()` CSR bailout and adjusted public-only route behavior so the login page can render its server HTML while session initialization is in progress.
- Added a local API stub for isolated browser tests and Lighthouse runs, avoiding calls to the configured remote API during these measurements.

### Test and coverage results

| Project    | Test files | Cases | Result     |                Lines |           Statements |           Branches |        Functions |
| ---------- | ---------: | ----: | ---------- | -------------------: | -------------------: | -----------------: | ---------------: |
| Web Vitest |         15 |    62 | 62 passed  |   14.38% (301/2,093) |   13.99% (315/2,251) | 12.95% (262/2,023) | 11.49% (106/922) |
| API Vitest |         39 |   128 | 128 passed | 83.91% (1,383/1,648) | 81.09% (1,437/1,772) | 64.49% (714/1,107) | 90.14% (448/497) |
| Playwright |    4 specs |    14 | 14 passed  |                    — |                    — |                  — |                — |

The frontend coverage percentage is still low and is a major remaining improvement area. API line coverage is 83.91%; untested backend entrypoints and some edge branches remain. Coverage outputs are in the ignored `coverage/` directories. The current test result includes a successful serial API run with local PostgreSQL access.

### Accessibility and build checks

- axe/Playwright: **7/7 routes pass with zero reported violations** (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/offline`, `/ui-preview`). The complete Playwright suite passed **14/14** after the checkbox label fix.
- ESLint and TypeScript checks passed for both web and API.
- Next.js production build passed and emitted 14 application pages plus `/_not-found`; `/applications/[id]` is dynamic, and the other 13 pages are static.
- API TypeScript production build passed.

Automated axe coverage does not replace keyboard, screen-reader, zoom, and manual interaction review.

### Lighthouse after snapshot

Three local production runs per viewport, on `/login`, with local API calls isolated from the staging API:

| Viewport | Performance median (range) | Accessibility | Best Practices | SEO | FCP median | LCP median | CLS | TBT median |
| -------- | -------------------------: | ------------: | -------------: | --: | ---------: | ---------: | --: | ---------: |
| Desktop  |              100 (100–100) |           100 |             96 |  60 |     286 ms |     686 ms |   0 |      13 ms |
| Mobile   |                 89 (87–90) |           100 |             96 |  60 |   1,058 ms |   2,866 ms |   0 |     278 ms |

The original Lighthouse runs contacted the remote staging API during session refresh, so they are **not a valid controlled before-comparison** for these isolated runs. The current `/login` source renders an `h1` and form in the server response after the CSR bailout fix. Mobile LCP remains the most visible measured performance opportunity. SEO remains 60; the app layout explicitly sets `robots: { index: false, follow: false }`, so changing the SEO result would require a product decision about whether this private app should be indexed.

In the second final mobile run, Lighthouse attributed 84% (2,408 ms) of LCP to render delay, with 454 ms TTFB; its `unused-javascript` audit estimated 168 KiB of unused transfer bytes and 440 ms possible LCP savings. Those are Lighthouse lab estimates, not guaranteed gains; route-level bundle/trace inspection is needed before changing code.

Raw final Lighthouse runs: [`desktop 1`](./artifacts/lighthouse/login-desktop-final-1.json), [`desktop 2`](./artifacts/lighthouse/login-desktop-final-2.json), [`desktop 3`](./artifacts/lighthouse/login-desktop-final-3.json), [`mobile 1`](./artifacts/lighthouse/login-mobile-final-1.json), [`mobile 2`](./artifacts/lighthouse/login-mobile-final-2.json), [`mobile 3`](./artifacts/lighthouse/login-mobile-final-3.json).

### Dependency audit after snapshot

| Workspace | Production findings | Full-tree findings |
| --------- | ------------------- | ------------------ |
| Web       | 0                   | 2 high, 0 critical |
| API       | 0                   | 0                  |

The remaining web findings are development-tool transitive `extract-zip` findings under Lighthouse/Puppeteer; the saved registry audit reports no patched version for the affected package. They are not production dependency findings. Raw final audit outputs: [`web production`](../artifacts/dependency-audit/web-prod-final.json), [`web full tree`](../artifacts/dependency-audit/web-all-final.json), [`API production`](../artifacts/dependency-audit/api-prod-final.json), [`API full tree`](../artifacts/dependency-audit/api-all-final.json). Registry results are time-sensitive.

### Remaining improvement work

- Increase frontend coverage substantially, especially feature screens, RTK Query endpoint behavior, UI primitives, and route-level flows. Current line coverage is 14.38%.
- Improve mobile `/login` LCP and reduce its 278 ms median TBT; collect route-specific bundle and trace diagnostics before selecting code changes.
- Resolve the two web development-tree audit findings when the upstream dependency chain publishes a patched compatible release.
- Add broader accessibility coverage beyond the seven current routes, then run manual keyboard and screen-reader checks.
- Add controlled browser performance coverage for representative protected pages. Production telemetry metrics still require an instrumented deployment.

## 8. Career readiness Phase A baseline — 28 November 2026

**Outcome:** Baseline execution and inventory are recorded. The normal clean-setup exit gate remains **blocked by Prisma CLI configuration loading**. A green release or completed career-readiness plan is not claimed. No application source was fixed or cleaned in this phase.

### Scope, revisions, and preservation

| Repository | Baseline HEAD                              | Pre-existing working changes                                   |
| ---------- | ------------------------------------------ | -------------------------------------------------------------- |
| API        | `b00fb55b9ba934495991d07f79fd1fcc36478208` | Modified Compose configuration; untracked dated Compose backup |
| Web        | `815153eb9e989acd872e17b0e12f496ee2c5c08f` | Modified offline and UI preview pages                          |

Checks apply to these working trees, including the pre-existing edits, rather than pristine HEAD checkouts. Initial tracked-file SHA-256 hashes and Git status were captured before execution. A subsequent comparison found **zero tracked-file content changes** in either repository before this reporting update. Existing edits were preserved. Build outputs and incremental caches were generated in their normal ignored locations; dependencies and lockfiles were not modified.

Evidence: [initial state](../artifacts/phase-a-2026-11-28/initial-state.json), [source preservation](../artifacts/phase-a-2026-11-28/source-preservation.json), [inventory](../artifacts/phase-a-2026-11-28/inventory.json), [commands/results](../artifacts/phase-a-2026-11-28/results.json).

### Toolchain and environment isolation

- The sandbox could not see the host's Node/pnpm installation. Approved host execution located it; no installation was needed.
- Baseline checks used installed **Node 24.22.3** and project-pinned **pnpm 9.15.0**. The host's default Node is 26.13.1; its global pnpm reports 12.21.0 outside a project, but project invocations select 9.15.0. Both package manifests declare Node `>=20.9.0` and pnpm `>=9.0.0`; lockfile format is 9.0. Installed and repository lockfile bytes match in both projects.
- CI and Dockerfiles currently use Node 20. This run does not establish Node 20 or clean-install parity. Node 24 was chosen from installed runtimes; no manifest or global toolchain setting was changed.
- Read the frontend agent instructions and installed Next.js installation/environment guides. Reviewed package scripts, environment templates, test setup/helpers, Prisma config, CI, contract scripts, release smoke, deployment docs, and existing metrics.
- Neither project has a root `preinstall`, `install`, `postinstall`, or `prepare` hook. Selected installed dependencies have expected lifecycle entries, including Prisma preinstall, bcrypt native installation, and MSW postinstall. This is a bounded lifecycle inventory, not a full supply-chain security audit. Existing module metadata reports no pending builds.
- Only environment template keys and private environment filenames were inventoried. Private credential values were not published or copied into evidence.
- The API baseline explicitly overrode `DATABASE_URL`, `TEST_DATABASE_URL`, and `MIGRATION_DATABASE_URL` to a **new disposable PostgreSQL 16 Alpine container**, bound to a random loopback port with tmpfs storage. Existing port-5432 PostgreSQL was not used by tests.
- Real provider/OAuth credentials were overridden with empty values, `EMAIL_PROVIDER=console`, and `NOTIFICATION_WORKER_ENABLED=false`. Worker/provider behavior in tests is mocked or explicitly controlled by fixtures.
- The frontend used `NEXT_PUBLIC_API_URL=http://127.0.0.1:59999/api/v1` and a local app URL to avoid configured remote API access during build. No server or performance measurement is implied.

Both temporary containers used across the initial attempt and continuation were stopped and automatically removed. The existing `tally-postgres` container remained running. See [database isolation](../artifacts/phase-a-2026-11-28/database-isolation.json), [cleanup](../artifacts/phase-a-2026-11-28/database-cleanup.json), and [reproduction runner](../artifacts/phase-a-2026-11-28/run-baseline.py).

### Executed baseline checks

All checks below used existing package scripts. Logs retain output, timestamps, duration, and command exit codes. No skipped test cases were reported in the successful suites.

| Area                    | Command                   | Result                                                 | Evidence                                                                                                                                         |
| ----------------------- | ------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Web lint                | `pnpm lint`               | PASS                                                   | [log](../artifacts/phase-a-2026-11-28/web-lint.log)                                                                                              |
| Web typecheck           | `pnpm typecheck`          | PASS before and after build                            | [before](../artifacts/phase-a-2026-11-28/web-typecheck-before-build.log), [after](../artifacts/phase-a-2026-11-28/web-typecheck-after-build.log) |
| Web unit tests          | `pnpm test`               | 15 files, **62 passed**                                | [log](../artifacts/phase-a-2026-11-28/web-unit.log)                                                                                              |
| Web contract lock       | `pnpm contract:check`     | PASS                                                   | [log](../artifacts/phase-a-2026-11-28/web-contract.log)                                                                                          |
| Web formatting          | `pnpm format:check`       | **FAIL: 26 files**                                     | [log](../artifacts/phase-a-2026-11-28/web-format.log)                                                                                            |
| Web production build    | `pnpm build`              | PASS; 14 application pages plus not-found              | [log](../artifacts/phase-a-2026-11-28/web-build.log)                                                                                             |
| API Prisma schema       | `pnpm db:validate`        | **FAIL: CLI config loading**                           | [log](../artifacts/phase-a-2026-11-28/api-schema.log)                                                                                            |
| API Prisma deployment   | `pnpm db:deploy`          | **FAIL: CLI config loading**                           | [log](../artifacts/phase-a-2026-11-28/api-migrations.log)                                                                                        |
| API lint                | `pnpm lint`               | PASS                                                   | [log](../artifacts/phase-a-2026-11-28/api-lint.log)                                                                                              |
| API typecheck           | `pnpm typecheck`          | PASS                                                   | [log](../artifacts/phase-a-2026-11-28/api-typecheck.log)                                                                                         |
| API unit/health tests   | `pnpm test:unit`          | 20 files, **80 passed**                                | [log](../artifacts/phase-a-2026-11-28/api-unit.log)                                                                                              |
| API integration tests   | `pnpm test:integration`   | 20 files, **53 passed**, serial, SQL fallback database | [log](../artifacts/phase-a-2026-11-28/api-integration.log)                                                                                       |
| API contracts           | `pnpm contracts:validate` | OpenAPI and Postman PASS                               | [log](../artifacts/phase-a-2026-11-28/api-contracts.log)                                                                                         |
| API identity boundary   | `pnpm audit:identity`     | PASS                                                   | [log](../artifacts/phase-a-2026-11-28/api-identity-boundary.log)                                                                                 |
| API repository boundary | `pnpm audit:repository`   | PASS                                                   | [log](../artifacts/phase-a-2026-11-28/api-repository-boundary.log)                                                                               |
| API formatting          | `pnpm format`             | PASS                                                   | [log](../artifacts/phase-a-2026-11-28/api-format.log)                                                                                            |
| API production build    | `pnpm build`              | PASS                                                   | [log](../artifacts/phase-a-2026-11-28/api-build.log)                                                                                             |

API suite totals overlap: the five health tests run in both unit and integration commands. Thus **133 executions correspond to 128 unique cases across 39 unique files**, not 133 distinct tests. Existing passing tests do not disprove the four outstanding review candidates.

The API and frontend OpenAPI files are byte-identical and expose **53 operations**. OpenAPI and Postman were regenerated in a temporary copy and matched the checked-in API artifacts byte-for-byte, without rewriting source contracts. See [comparison](../artifacts/phase-a-2026-11-28/contract-generation.json) and [generation output](../artifacts/phase-a-2026-11-28/api-contract-generation.log).

### Pre-existing failures and setup limitation

**A-01 — Prisma CLI failure:** Both schema validation and migration deployment fail while loading config with `TypeError: Cannot read properties of undefined (reading 'right')`. A diagnostic validation on host-default Node 26.13.1 showed the same error as Node 24.22.3; the root cause remains unverified. This is not established as an application business-logic defect, and no dependency override or source fix was made.

To avoid losing database-test coverage, a fresh temporary database received all six checked-in migration SQL files in order through `psql -v ON_ERROR_STOP=1`. All six SQL applications passed; serial integration tests then passed. **This does not validate Prisma migration history, prove `db:deploy` works, or establish a normal fresh setup.** The standard setup gate stays blocked. See [fallback method](../artifacts/phase-a-2026-11-28/sql-fallback.json) and per-migration logs beside it.

**A-02 — Frontend formatting:** 20 Lighthouse output files and six script/component/test files are flagged. Exact paths are in the formatting log. None were reformatted or removed. This failure existed before this task changed project documents.

The runner stopped the initial API sequence at migration failure, completed the independent web sequence, and removed its temporary container. An API-only continuation recorded the same failure, applied the explicit SQL fallback to a second new container, and completed remaining checks. Duplicate attempt entries in the result manifest reflect that history; they are not additional successful tests.

### Existing inventory and CI observations

- Inventory found 39 API test files and 19 frontend test/spec files: 15 frontend Vitest files and four browser specs. Documentation inventory contains 15 API and nine frontend documents. Counts are source snapshots, not completeness guarantees.
- API CI already provisions PostgreSQL, installs frozen dependencies, generates the client, applies migrations, regenerates/checks contracts, runs boundaries/lint/types/format/tests/build, builds the runtime image, and executes a health smoke test. An actual GitHub Actions run was not triggered or inspected here.
- Web CI runs frozen install, lint, typecheck, unit tests, and production build. Its current workflow omits frontend formatting, contract-lock checking, and browser tests; these are later CI improvement candidates.
- Supply-chain guard workflows exist in both repositories and inspect tracked campaign indicators, appended executable content, and font signatures. Their presence is not a clean security finding.
- The release smoke script checks health/database connectivity, request ID, CORS, and security headers; it is not a full business-flow E2E test. It was inspected, not executed in this phase.
- Deployment documents describe multiple approaches, while the frontend README names Vercel. Canonical deployment guidance needs reconciliation later. Production-readiness shell scripts include legacy `docker-compose` assumptions; they were inspected, not executed.
- Several feature README files contain headings only. Existing frontend README also refers to `../api`, although the sibling folder here is named `tally_api`. These are documentation cleanup candidates, not changes made now.
- Historical Lighthouse files inspected have 20 November 2026 fetch timestamps. Coverage, browser/a11y results, dependency audits, and performance results in earlier sections remain historical; none were re-measured here.

### Phase A completion record

| Planned item                                         | Status                                                    |
| ---------------------------------------------------- | --------------------------------------------------------- |
| Revisions, working-tree changes, and preservation    | DONE with hashes and Git status                           |
| Applicable instructions/framework guidance           | DONE for baseline scope                                   |
| Toolchain restoration/version check                  | DONE through approved host execution                      |
| Templates/lifecycle inventory                        | DONE with secret values excluded                          |
| Isolated disposable test database                    | DONE; SQL fallback disclosed; containers removed          |
| Lint/types/unit/contracts/production builds          | DONE; passes and failures recorded above                  |
| Serial database integration checks                   | DONE against checked-in SQL, not successful Prisma deploy |
| CI/docs/smoke/features/contracts/evidence inspection | DONE within stated scope                                  |
| Baseline failure attribution                         | DONE; no source changes before checks                     |
| Normal reproducible fresh-setup exit gate            | **BLOCKED: Prisma CLI config failure A-01**               |

Next work is to diagnose A-01 as a setup prerequisite, then reproduce Phase B review candidates. Frontend formatting belongs to the bounded cleanup work. Phase B fixes, clean installation/Node-20 CI parity, live smoke/E2E, coverage refresh, performance, production readiness, and career documents remain unfinished.

## 9. Career readiness Phase B — 28 November 2026

**Status: complete for the four reviewed findings.** The earlier Phase A Prisma setup blocker is resolved. This section supersedes the blocked setup status in Section 8; its original failure evidence remains intact. Phase C cleanup and later career-readiness phases have not been executed.

### Reproduction and changes

| Finding                      | Observed reproduction                                                                                                                                                                           | Resolution and verification                                                                                                                                                                                                                                                                                                                            |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| B1 — refresh concurrency     | The delayed expired-response regression caused two refresh calls instead of one before the fix. The old module-level promise coordinated only one tab and was shared across independent stores. | Web Locks serialize cookie-changing refresh/login/logout operations across tabs. Store-specific refresh promises deduplicate same-generation requests; late expiry responses reuse the current access token. Real two-tab/API/database tests pass, including revoked-token replay rejection.                                                           |
| B2 — account cache isolation | A cached profile remained available after switching from A to B; the new test returned A when B was expected.                                                                                   | Clearing or setting a session increments its generation and resets RTK Query state. API results and profile callbacks reject obsolete generations. Regression tests cover cached profiles, stale profile responses, pending refresh during account change, logout during refresh, independent stores, and cache cleanup after refresh failure.         |
| B3 — expired binary exports  | Both JSON and CSV exports returned a 401 whose body had already become a Blob, preventing expiry detection.                                                                                     | Successful exports retain binary content/filenames; unsuccessful responses are parsed as API errors. Both formats now refresh/retry on expiry, while non-expiry failures reject without returning a download.                                                                                                                                          |
| B4 — invalid backup dates    | Five impossible dates were accepted by the old validator. A new actual export/reimport test also exposed full ISO timestamps from export that the importer would reject.                        | Strict calendar validation rejects normalization and invalid dates before replacement. Export emits canonical `YYYY-MM-DD`; the importer also accepts the exact UTC-midnight ISO shape from earlier version-1 backups. Leap days, invalid legacy dates, null dates, preservation on rejection, and an actual database export/reimport round trip pass. |

Retained red evidence: [auth/cache/export failures](../artifacts/phase-b-2026-11-28/red-web.log), [invalid date failures](../artifacts/phase-b-2026-11-28/red-import.log), [round-trip mismatch before fix](../artifacts/phase-b-2026-11-28/roundtrip-before-fix.log). The original two-tab shared-cookie failure was identified from the coordination boundary and backend replay behavior; the retained red concurrency test reproduces the late-response variant, while the new live tests verify the corrected two-tab outcome.

### Session behavior and security policy

- No bearer or refresh credentials are written to localStorage/sessionStorage or sent through BroadcastChannel.
- Web Locks coordinate refresh, password login, and logout on the frontend origin. Cross-tab coordination requires Web Locks in a secure context: HTTPS or localhost. Older browsers retain same-tab serialization only; a cross-tab guarantee is not claimed for that fallback.
- BroadcastChannel carries credential-free session invalidation. Other open tabs clear user/cache state when a session changes. They can restore the current cookie session on full reload.
- Logout clears local state before waiting for the cookie operation. Session-generation checks prevent delayed responses from restoring the previous account. Bootstrap profile updates now run inside the guarded query lifecycle rather than an unguarded component callback.
- Backend strict replay behavior is unchanged: a revoked refresh token is rejected, and remaining refresh sessions for that user are revoked. Absolute refresh-token expiry is unchanged. This does not introduce server-side immediate revocation of already-issued access JWTs.
- Only eligible `TOKEN_EXPIRED` responses trigger runtime refresh. Non-expiry 401 responses remain API errors.

Implementation: [API client](src/store/api/base-api.ts), [cookie lock](src/store/api/session-lock.ts), [store boundary](src/store/index.ts), [auth state](src/store/slices/auth.slice.ts), [profile lifecycle](src/store/api/auth.api.ts), [cross-tab listener](src/components/providers/StoreProvider.tsx), [export handlers](src/store/api/export-import.api.ts), [backup validation](../tally_api/src/modules/export-import/backup/backup-v1.schema.ts), [export serialization](../tally_api/src/modules/export-import/export.service.ts).

### Prisma prerequisite resolved

The installed Prisma config package declares `effect` version 3.20.0. The existing override `effect@<=3.22.0: >=3.22.1` had resolved to **4.1.5**, crossing a major-version boundary and causing config loading to fail. The override now limits resolution to `>=3.22.1 <4`; the lockfile resolves **3.22.5**. Only that dependency branch and its required transitive dependencies changed. Installation used `--ignore-scripts`; Prisma generation was then run explicitly.

Prisma schema validation, client generation, and all six checked-in migrations now pass against a newly created disposable database through the normal package scripts. No direct-SQL fallback was used. See [schema](../artifacts/phase-b-2026-11-28/api-schema.log), [generation](../artifacts/phase-b-2026-11-28/api-generation.log), [migration deployment](../artifacts/phase-b-2026-11-28/api-migrations.log), and the updated [API manifest](../tally_api/package.json).

### Final verification evidence

Checks used Node 24.22.3 and pnpm 9.15.0. These are working-tree results, with no new commit or deployment. API tests used a fresh, randomly named PostgreSQL 16 Alpine container, tmpfs storage, random loopback port, explicit database URL overrides, disabled notification worker, and console mail provider. Existing database data was not used.

| Check                           | Result                                                              | Evidence                                                                                                                                                                                                                           |
| ------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API unit/health                 | **91 passed**, 20 files                                             | [log](../artifacts/phase-b-2026-11-28/api-unit.log)                                                                                                                                                                                |
| API serial integration          | **55 passed**, 20 files                                             | [log](../artifacts/phase-b-2026-11-28/api-integration.log)                                                                                                                                                                         |
| API unique cases                | **141** across 39 files; five health cases overlap between commands | Unit/integration logs above                                                                                                                                                                                                        |
| Frontend unit tests             | **73 passed**, 15 files                                             | [log](../artifacts/phase-b-2026-11-28/web-unit.log)                                                                                                                                                                                |
| Real API/database browser suite | **2 passed**, Chromium                                              | [log](../artifacts/phase-b-2026-11-28/live-browser.log)                                                                                                                                                                            |
| Live API health/security smoke  | PASS                                                                | [log](../artifacts/phase-b-2026-11-28/live-smoke.log)                                                                                                                                                                              |
| Final database session state    | **0 active refresh sessions** after replay/logout tests             | [log](../artifacts/phase-b-2026-11-28/live-session-state.log)                                                                                                                                                                      |
| API lint/typecheck/format/build | PASS                                                                | [lint](../artifacts/phase-b-2026-11-28/api-lint.log), [types](../artifacts/phase-b-2026-11-28/api-typecheck.log), [format](../artifacts/phase-b-2026-11-28/api-format.log), [build](../artifacts/phase-b-2026-11-28/api-build.log) |
| Frontend lint/typecheck/build   | PASS                                                                | [lint](../artifacts/phase-b-2026-11-28/web-lint.log), [types](../artifacts/phase-b-2026-11-28/web-typecheck.log), [build](../artifacts/phase-b-2026-11-28/web-build.log)                                                           |
| API/frontend contracts          | PASS                                                                | [API](../artifacts/phase-b-2026-11-28/api-contracts.log), [frontend](../artifacts/phase-b-2026-11-28/web-contract.log)                                                                                                             |

No skipped tests were reported in these final suites. Relative to Phase A, the unique unit/integration suites gained **24 regression cases**; two additional real-browser cases cover the cookie/session boundary. These counts are not a coverage percentage or a production-usage metric.

The browser suite signs in a synthetic verified account through the real API, forces competing refresh operations from two tabs, checks real responses and protected UI, rejects revoked-token replay, delays a server-processed refresh response during logout, verifies cleared cookies and login redirects, and verifies that reloading does not restore the logged-out session. Database state is checked afterward. Provider OAuth sign-in is not exercised by this suite.

Frontend checks/build/browser execution used a temporary copy with the same source and dependencies, excluding private environment files, so the user's existing dev server and its build directory stayed untouched. The isolated browser server uses webpack: an initial Turbopack attempt could not resolve dependencies symlinked outside its temporary project root; this harness failure is retained [here](../artifacts/phase-b-2026-11-28/live-browser-turbopack-startup.log). A logout test was also corrected to assert the final session/cookie outcome rather than requiring one internal lock timing. Only affected browser checks were rerun after those harness corrections.

Commands/timestamps: [result manifest](../artifacts/phase-b-2026-11-28/results.json). Reproduction: [verification runner](../artifacts/phase-b-2026-11-28/run-verification.py), [browser config](playwright.phase-b.config.ts), [browser scenarios](tests/integration-browser/session-concurrency.spec.ts). The runner's `--live-only` mode assumes the previously verified API build exists; its default mode performs the full checks first. The final temporary database/API/frontend processes were cleaned up; see [cleanup](../artifacts/phase-b-2026-11-28/cleanup.json). The interrupted run's orphaned temporary database was separately stopped before continuation.

### Acceptance and remaining scope

- B1: supported two-tab refresh, late-expiry reuse, logout race, account switch during refresh, and strict replay rejection verified.
- B2: identity-boundary cache reset and stale-response rejection verified. Cross-tab invalidation is covered by live logout behavior.
- B3: both downloads recover on expiry, retain bytes/names, and reject other API failures.
- B4: calendar validity, compatibility with old UTC-midnight dates, rejection before replacement, and valid database round trips verified.
- Phase A setup failure A-01 is resolved under the installed Node 24 toolchain. Clean installation/Node-20 CI parity has not been established.
- Pre-existing Compose/offline/UI-preview edits are byte-for-byte preserved: [hash comparison](../artifacts/phase-b-2026-11-28/preexisting-edits.json). Existing staging was not reset or overwritten.
- Phase C cleanup, whole-tree frontend formatting, old browser/a11y suite refresh, broader browser-engine testing, dependency-audit refresh, coverage/performance measurements, deployment, demo, and career documents remain later work. No claim of overall production readiness is made.

## 10. Career readiness Phase C — 28 November 2026

**Status: complete for the planned bounded cleanup audit.** Code, UI controls, comments, test quality, documentation, and repository clutter were reviewed. This is an evidence-backed cleanup of identified problems, not an automated determination of authorship or a guarantee that every future review will find no low-value code. Phases D–F remain separate work.

### Inventory and review method

The audit examined source, tests, scripts, configuration, and styles through TypeScript AST import resolution, repository searches, manual control review, and existing documentation/contract consumers. The initial inventory covered 202 frontend and 190 API files under that scope. Generated Prisma code, dependencies, build output, and raw artifacts were excluded from code-quality classification.

Evidence: [initial import/dependency/control inventory](../artifacts/phase-c-2026-11-28/source-inventory.json), [final inventory](../artifacts/phase-c-2026-11-28/source-inventory-after.json), [audit script](../artifacts/phase-c-2026-11-28/audit-source.mjs), and [per-file cleanup decisions](../artifacts/phase-c-2026-11-28/cleanup-inventory.json).

Files without importers were treated as candidates, not automatically deleted. Next.js route/layout/error entrypoints and the API server remain even without incoming imports. After cleanup, all remaining no-importer source files in the audit are those framework/runtime entrypoints. Popup/menu trigger buttons delegate behavior through composition and were retained. Test-fixture buttons are not product controls. A second symbol-use search identified the unconsumed static notification menu hidden behind an otherwise active export barrel.

### Changes made

| Area                  | Confirmed problem                                                                                                                                                                   | Cleanup                                                                                                                                                                                                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Registration          | Terms/Privacy links both pointed to `#`; a client-only checkbox blocked submission despite no actual policies or recorded acceptance                                                | Removed the fake links, checkbox, and artificial gate. Credential validation and backend email verification remain. Registration behavior is covered by existing unit tests plus a browser check. No policy content was invented.                                                                              |
| Header search         | Input and two quick-search buttons had no actions; copy implied unsupported interview search                                                                                        | Connected the form to the existing `/applications?search=...` route, trimmed/encoded search text, disabled blank submits, and described actual company/role/location/tag/note search. Dialog now has a title/description. A live test creates a record through the API and finds it through the header search. |
| No-op infrastructure  | Frontend proxy only returned `NextResponse.next()`                                                                                                                                  | Removed the pass-through proxy. Client route guards and backend authentication remain. Build and real protected-page/session tests pass without it.                                                                                                                                                            |
| Unused implementation | Four obsolete preview sections, duplicate raw badge/switch files, a static notification stub, unused/empty barrels, three legacy limiter wrappers, and an unused validation wrapper | Removed only after import/symbol checks. The active component catalog, real notification center, app-ui components, per-action rate limits, and controller Zod validation remain.                                                                                                                              |
| Placeholder structure | README-only forms/styles/notes/tags/export-import directories implied code ownership that did not exist                                                                             | Removed five placeholder README files; documented actual concerns in settings, application detail, dashboard/interview, and shared branding documentation.                                                                                                                                                     |
| Comments              | Commented-out route-guard implementation and a completed migration note described obsolete code                                                                                     | Removed the obsolete comments; kept explanations of actual constraints and security behavior.                                                                                                                                                                                                                  |
| Test quality          | Configuration tests copied literal arrays from the implementation                                                                                                                   | Compare frontend status/workplace/employment choices with the pinned OpenAPI contract instead. Existing behavioral tests remain; no failing tests were removed. Added two search-form tests and adjusted signup expectations to the truthful UI.                                                               |
| Operations            | Large duplicate deployment guides and unconfigured multi-provider wrappers included absent infrastructure and unsupported readiness claims                                          | Maintained one deployment guide per repository; kept old document URLs as short pointers. Removed two speculative deployment/publishing scripts. Replaced readiness scripts with fail-fast local checks that do not claim deployment certification.                                                            |
| Formatting/evidence   | Raw Lighthouse HTML/JSON caused source formatting failures                                                                                                                          | Excluded raw artifact output from the frontend formatter, preserved evidence bytes, and formatted the affected source/tests/stub. Maintained documentation is checked; historical design snapshots remain clearly labeled.                                                                                     |
| Documentation status  | Design and planning documents were easily mistaken for a current release checklist or runtime evidence                                                                              | Labeled design references and historical plans, corrected the sibling API path and frozen install instructions, clarified build-time public URLs and the current container-build limitation, and linked maintained docs.                                                                                       |

**23 repository files removed:** 16 unused source modules, five placeholder READMEs, and two speculative deployment scripts (18 files in the frontend and five in the API). Four unreferenced intermediate Phase B diagnostic logs were also removed; red reproductions, final verification logs, manifests, migrations, contracts, and measurement evidence remain. Per-file reasons are in the cleanup inventory. These counts describe maintenance scope, not a measured performance or career outcome.

No dependency was removed merely because it lacked an explicit source import. Framework/runtime peers, generated Prisma runtime dependencies, type packages, CLI tools, CSS/PostCSS integrations, and the dynamically configured `pino-pretty` transport have real consumers. Both package manifests and lockfiles are unchanged in this phase. Existing user-owned Compose backup and prior feature edits remain.

### Canonical documentation and checks

- [Frontend setup](README.md), [frontend documentation index](docs/README.md), [frontend deployment](docs/deployment.md).
- [API documentation index](../tally_api/docs/README.md), [API deployment](../tally_api/docs/deployment.md), [isolated database testing](../tally_api/docs/testing.md).
- [Frontend local verification script](scripts/check-production-ready.sh), [API local verification script](../tally_api/scripts/check-production-ready.sh). The filenames remain for compatibility, but output explicitly limits their result to local checks.
- Both scripts were syntax-checked and exercised with stubbed pnpm commands: success executes all expected steps; a failed lint stops subsequent commands. Four control-flow scenarios passed without real deployment actions: [evidence](../artifacts/phase-c-2026-11-28/preflight-checks.json).
- Historical plans, prototypes, earlier metrics, and dated reviews remain for context. A pass in those files is not a current release sign-off.

### Post-cleanup verification

Checks used Node 24.22.3 / pnpm 9.15.0. Frontend commands and browser servers ran in temporary copies/ports, preserving the existing dev environment. Database tests and live API checks used a fresh disposable PostgreSQL 16 container with normal Prisma generation/migration, explicit URL overrides, console mail, and disabled notification worker. No production deployment or email send was performed.

| Check                            | Result                                                                                               | Evidence                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend unit suite              | **75 passed**, 16 files                                                                              | [log](../artifacts/phase-c-2026-11-28/web-unit.log)                                                                                                                                                                                                                                                                                            |
| API unit/health                  | **91 passed**, 20 files                                                                              | [log](../artifacts/phase-c-2026-11-28/api-unit.log)                                                                                                                                                                                                                                                                                            |
| API serial integration           | **55 passed**, 20 files; **141 unique API cases** after five overlapping health cases                | [log](../artifacts/phase-c-2026-11-28/api-integration.log)                                                                                                                                                                                                                                                                                     |
| Live API/database browser suite  | **4 passed**: two-tab refresh/replay, logout race, real application search, truthful signup controls | [log](../artifacts/phase-c-2026-11-28/live-browser.log)                                                                                                                                                                                                                                                                                        |
| Public browser suite             | **14 passed**, including seven route-level automated axe checks                                      | [log](../artifacts/phase-c-2026-11-28/public-browser.log)                                                                                                                                                                                                                                                                                      |
| Live API health/security smoke   | PASS                                                                                                 | [log](../artifacts/phase-c-2026-11-28/live-smoke.log)                                                                                                                                                                                                                                                                                          |
| Frontend lint/types/format/build | PASS                                                                                                 | [lint](../artifacts/phase-c-2026-11-28/web-lint.log), [types](../artifacts/phase-c-2026-11-28/web-typecheck.log), [format](../artifacts/phase-c-2026-11-28/web-format.log), [build](../artifacts/phase-c-2026-11-28/web-build.log)                                                                                                             |
| API lint/types/format/build      | PASS                                                                                                 | [lint](../artifacts/phase-c-2026-11-28/api-lint.log), [types](../artifacts/phase-c-2026-11-28/api-typecheck.log), [format](../artifacts/phase-c-2026-11-28/api-format.log), [build](../artifacts/phase-c-2026-11-28/api-build.log)                                                                                                             |
| Contracts and Prisma setup       | PASS                                                                                                 | [API contracts](../artifacts/phase-c-2026-11-28/api-contracts.log), [frontend contract](../artifacts/phase-c-2026-11-28/web-contract.log), [Prisma schema](../artifacts/phase-c-2026-11-28/api-schema.log), [generation](../artifacts/phase-c-2026-11-28/api-generation.log), [migrations](../artifacts/phase-c-2026-11-28/api-migrations.log) |

No skipped cases were reported in these final suites. An initial new-test TypeScript option error was corrected, and the final frontend checks were rerun after the final source removal. All checked relative Markdown targets resolve. Source diagnostics and diff whitespace checks pass. API fixtures produced expected error logs for negative cases; these are not failed test outcomes.

The public accessibility scans cover login, registration, forgot/reset password, verification, offline, and the UI catalog. They do not establish accessibility of every protected interaction or replace manual screen-reader/keyboard review. Browser execution used Chromium; other engines remain unverified.

[Command/result manifest](../artifacts/phase-c-2026-11-28/results.json) retains timestamps and rerun history. The existing [verification runner](../artifacts/phase-b-2026-11-28/run-verification.py) now accepts `TALLY_VERIFY_OUTPUT` and scoped frontend/browser reruns, avoiding another copied phase runner. Final [cleanup evidence](../artifacts/phase-c-2026-11-28/cleanup.json) records removal of temporary test resources. The synthetic search fixture can have a valid session before database teardown; it is not a production session or a resource left running.

### Acceptance and limits

The reviewed showcase paths have no known fake policy links or no-op search controls. Identified unreferenced scaffolding and duplicate operational instructions were removed or consolidated, retained candidates have an explicit purpose, and post-cleanup checks pass. Remaining work is Phase D's wider functional/security/accessibility/performance/CI evidence, then the demo and career documents. No new coverage, performance, dependency-audit, production-usage, or universal “AI-free” claim is inferred from cleanup.
