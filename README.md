# Tally Web

Tally is a job application tracker for managing a pipeline, interviews,
preparation notes and follow-ups. This independent Next.js frontend provides
the responsive dashboard, application list/board, search, tags, settings and
JSON/CSV data workflows. It calls the separate Express API directly from the
browser using RTK Query.

**Stack:** Next.js 16, React 19, TypeScript, Redux Toolkit/RTK Query, Tailwind CSS,
ECharts, Vitest and Playwright.

![Tally dashboard with fictional sample applications](docs/showcase/02-dashboard-desktop.png)

## Explore the project

- [Portfolio case study](docs/career/case-study.md)
- [Architecture and trust boundaries](docs/career/architecture.md)
- [Verified achievements](docs/career/achievements.md)
- [Captioned walkthrough and screenshots](docs/showcase/showcase.html)
- Source: [frontend repository](https://github.com/mdnuruzzamannirob/tally) ·
  [API repository](https://github.com/mdnuruzzamannirob/tally_api)

The recording uses the real local API/PostgreSQL stack and fictional data.
**Public demo acceptance is pending:** the last API health probe returned 503 on
28 November 2026. The existing public deployment is not advertised here as a
working demo. Recorded assets and paired-workspace evidence links must be
included or hosted when publishing this README outside the paired workspace.

## Run locally

Use Node 24 and pnpm 9.15.0, matching the checked local toolchain. Start the API
using its setup instructions first, then run these commands in this repository:

```sh
cp .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

The defaults connect `http://localhost:3000` to
`http://localhost:5000/api/v1`. Change the two public URLs in
[the environment example](.env.example) when using different origins. Keep
database credentials, mail keys and token secrets in the API environment.

There is no package/workspace dependency on the API repository. Normal local
signup requires email verification; the API's console transport can expose the
local verification link in its development terminal. For fictional one-click
access, follow [demo setup](docs/demo-walkthrough.md) and the API demo profile
instructions rather than publishing a shared login password.

`NEXT_PUBLIC_*` values are embedded during production builds. The
[demo template](.env.demo.example) adds `NEXT_PUBLIC_DEMO_MODE=true`; both the API
profile and the web build must agree. [Deployment](docs/deployment.md) explains
build-time URL configuration and Docker packaging.

## Checks and recorded evidence

| Command                        | Purpose                               |
| ------------------------------ | ------------------------------------- |
| `pnpm lint` / `pnpm typecheck` | Static code checks                    |
| `pnpm test`                    | Frontend unit tests                   |
| `pnpm test:e2e`                | Public/UI Playwright suite            |
| `pnpm contract:check`          | Verify the OpenAPI copy and hash lock |
| `pnpm format:check`            | Formatting                            |
| `pnpm build`                   | Production webpack build              |

Playwright requires its browser installation and configured test environment;
the real API/database journeys use the separate retained verification runner.
See [measurement methods](METRICS_EXECUTION_GUIDE.md) for those conditions.

The retained Phase E run passed 75 frontend unit tests and 22 browser scenarios
across normal and demo profiles. Session coordination, stale responses, real
application writes/downloads, ownership failures and relevant accessibility states
are covered. These are dated local results; the documentation phase did not
rerun them. The [metrics inventory](PROJECT_METRICS_INVENTORY.md) holds the full
scope and raw links.

## Project boundaries

Access tokens stay in memory; a session generation guard and cache reset prevent
old asynchronous results from restoring cleared state. Web Locks coordinate
cookie-changing operations where supported. Automated checks do not replace
human accessibility review, broad browser testing or deployed cookie acceptance.
Live provider delivery, production adoption and field performance are unverified.

The project is maintained under `mdnuruzzamannirob` with AI-assisted implementation
and review; no claim of sole unaided authorship is made. See the
[career package](docs/career/README.md) and [documentation index](docs/README.md)
for further detail and historical references.
