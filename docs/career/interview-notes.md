# Interview notes

Use these as a technical briefing, not a memorized script. The examples describe
the current implementation and retained local evidence. Trace a path through the
linked source before presenting it as work you understand.

## A 60-second introduction

“Tally is a full-stack job application tracker with a Next.js/React frontend and
an Express/Prisma API over PostgreSQL. The product brings applications, interview
preparation and follow-ups into one workspace. The most useful engineering work
was around failure boundaries: coordinating refresh/logout across tabs, keeping
records owner-scoped, and making backup replacement transactional. I also added
isolated fictional demo workspaces and improved runtime packaging. The current
evidence combines local checks with a verified normal live GitHub/account flow.
Supabase recovery restored public API health; further provider delivery checks
remain separate. This is an
independent project developed with AI coding assistance.”

## Why two applications and a relational database?

The web app owns interaction and browser state; the API owns identity, validation
and persistence. Independent repositories/builds make the API contract explicit,
but require coordinating its release with the frontend's pinned copy. Applications,
notes, interviews and tags have clear relationships and ownership constraints.
PostgreSQL supports those relationships and the transactions needed for import,
token rotation and job claiming. A separate microservice or broker was not needed
to demonstrate the current workload.

Follow: [architecture](architecture.md) → [API composition](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/routes/index.ts).

## Explain one request from browser to database

Adding a note starts as an RTK Query mutation. The API client attaches the access
JWT. Express verifies it, validates the request body, and uses the authenticated
user ID to check ownership of the parent application. The repository persists
the note, and query invalidation refreshes the displayed data. A different user
cannot gain access by submitting the application's ID.

Follow: [client](../../src/store/api/base-api.ts) → [notes module](https://github.com/mdnuruzzamannirob/tally_api/tree/main/src/modules/notes/).

## What made refresh-token rotation difficult?

Two tabs share an HttpOnly cookie but have separate JavaScript state. If both
refresh using the same old credential, strict reuse detection can revoke the
sessions. Web Locks serialize cookie-changing operations across supported tabs.
Within a tab, requests share refresh work; a session generation guard rejects
late results after logout/account changes. Cached API data is cleared when the
session changes. No token is persisted in web storage.

The backend hashes refresh tokens and atomically rotates them without extending
the original expiry. A revoked token's reuse revokes all refresh sessions for
that user. Web Locks require a supported secure context; the fallback only
coordinates the same tab. Logout does not immediately invalidate already issued
access JWTs. Be able to explain that trade-off without claiming complete XSS or
CSRF immunity.

Follow: [session lock](../../src/store/api/session-lock.ts),
[refresh service](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/auth/session/refresh-token.service.ts),
[concurrency cases](../../tests/integration-browser/session-concurrency.spec.ts).

## How do you prove an import cannot leave half-replaced data?

Validate the backup, local references and dates first. Replace the owner's
portable records and profile preferences inside one PostgreSQL transaction. A
test injects a later storage failure after replacement begins, then checks that
the original records and profile remain. This tests rollback against a real
database, beyond checking that the success response looks correct.

A valid import creates fresh IDs. It is intentionally a replacement operation,
not a merge. Timezone-bearing events and date-only applied dates need distinct
validation. Larger datasets would require measuring payload and transaction
limits rather than assuming this approach scales indefinitely.

Follow: [import transaction](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/export-import/export-import.repository.ts),
[failure test](https://github.com/mdnuruzzamannirob/tally_api/blob/main/tests/integration/export-import/import-json.database.test.ts).

## Can two workers send the same reminder?

Database claims and leases prevent two active workers from owning the same live
lease. Before delivery, the worker rechecks event relevance, verification and
notification preferences. Failures retry with backoff and eventually stop.
However, a crash after provider acceptance and before recording success can
produce a repeat attempt. Sending a provider idempotency key helps only when the
provider honors it. The correct description is at-least-once delivery, not
exactly-once. Live provider delivery was not established by simulated tests.

Follow: [notification service](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/notifications/notifications.service.ts)
and [lifecycle tests](https://github.com/mdnuruzzamannirob/tally_api/blob/main/tests/integration/notifications/reminder-lifecycle.database.test.ts).

## Why is the demo safer than a shared demo password?

Every visitor gets a distinct fictional account, with ordinary owner-scoped API
authorization. Reset uses a user-row lock and transaction and does not affect
other visitors. A database advisory lock serializes the global creation count;
the profile also limits requests and rejects expired workspaces. Expired records
are deleted on a later creation attempt, not at an exact scheduled deadline.
Account identity/security actions and mail delivery are unavailable in this
profile. It belongs on a dedicated demo database.

The 100-workspace cap bounds resource allocation; it is not a benchmark of 100
simultaneously active users. A banner asks people to use fictional information
but cannot prevent them typing personal data.

Follow: [demo repository](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/demo/demo.repository.ts)
and [operations](https://github.com/mdnuruzzamannirob/tally_api/blob/main/docs/demo.md).

## What did the performance work establish?

The API experiment used 7,500 synthetic applications and a short paced local
workload. Four route p95 values ranged from 11.51 to 42.92 ms. Query counts/plans
were captured; that workload did not justify a new cache or index. There was no
controlled latency improvement comparison or saturation test.

The Docker results are stronger before/after claims: API runtime dependency
pruning reduced measured uncompressed bytes by 11.46%; frontend cache exclusion
reduced its already-pruned comparison image by 34.82%. Neither number establishes
faster requests or cold starts. Lighthouse was a separate production-build lab
experiment. Mobile application TBT remained a profiling opportunity.

Follow: [measurement evidence](../../PROJECT_METRICS_INVENTORY.md#11-career-readiness-phase-d--28-november-2026).

## What testing evidence matters most?

Lead with behavior: cross-user denial, rollback after a write failure, refresh
and logout races, actual UI persistence/downloads, and stale-job handling. The
retained Phase E suites passed 152 unique API tests, 75 frontend unit tests and
22 browser scenarios. API command totals overlap on five health tests. Counts
are not coverage, and automated axe results are not human accessibility review.
These results were reused when writing the documents, not rerun in Phase F.

Follow: [evidence register](achievements.md).

## What is still open operationally?

The API initially returned 503 because its Supabase project was paused. Resuming
the existing project restored health to 200; no credentials or schema needed to
change. All six migrations were already applied. Hosted CI and the normal live
GitHub login, cookie refresh/logout, application/status/note persistence,
archiving and mobile layout were verified. Email delivery, Google OAuth, private
backup download completion, field telemetry and production backup/PITR policy
remain separate checks. The local
16-table restore rehearsal verifies mechanics, not production disaster recovery.

## What would you change next?

Keep normal accounts enabled and use the README's reviewer walkthrough rather
than replacing production with the isolated demo profile. Complete the remaining
provider/download checks. For frontend depth, investigate the measured mobile blocking work and extend
human keyboard/screen-reader review. For a real product rollout, use observed
traffic and failure rates to decide whether the worker needs its own process or
infrastructure. Do not propose Kubernetes, microservices or AI features without
a problem that justifies their cost.

## Personal rehearsal

Explain the refresh race and import rollback without opening these notes. Then
locate the corresponding source and failure tests, walk through the fictional
demo, and explain one remaining limitation without overstating the evidence.
This is interview preparation, not a request to rerun every test suite.
