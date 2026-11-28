# Achievement evidence register

Use capability claims supported by a failure case, source and retained execution
evidence. Results are local snapshots from 28 November 2026. Phase F checked the
documents against those records; it did not rerun the application suites.

## Four primary resume claims

| ID  | Defensible wording                                                                                               | Implementation                                                                                                                                                                                                                                                          | Verification                                                                                                                                                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | Coordinated refresh/logout across browser tabs and prevented stale responses from restoring a cleared session    | [Session lock](../../src/store/api/session-lock.ts), [API client](../../src/store/api/base-api.ts), [refresh service](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/auth/session/refresh-token.service.ts)                                       | [Concurrency scenarios](../../tests/integration-browser/session-concurrency.spec.ts), [passing Phase E regression](evidence/normal-browser.log)                                                                     |
| A2  | Implemented transactional JSON restoration that preserves existing user data when a replacement write fails      | [Import repository](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/export-import/export-import.repository.ts), [backup validation](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/export-import/backup/backup-v1.schema.ts) | [Fault-injection and date cases](https://github.com/mdnuruzzamannirob/tally_api/blob/main/tests/integration/export-import/import-json.database.test.ts), [Phase E integration log](evidence/api-integration.log)    |
| A3  | Built isolated, resettable demo workspaces with ownership, expiry and transactional capacity safeguards          | [Demo module](https://github.com/mdnuruzzamannirob/tally_api/tree/main/src/modules/demo/), [demo UI](../../src/features/demo/DemoControls.tsx)                                                                                                                          | [Lifecycle cases](https://github.com/mdnuruzzamannirob/tally_api/blob/main/tests/integration/demo/demo.database.test.ts), [demo scenarios](../../tests/demo/demo.spec.ts), [passing run](evidence/demo-browser.log) |
| A4  | Reduced measured uncompressed API/frontend runtime image sizes by 11.46% / 34.82% in local packaging experiments | [API Dockerfile](https://github.com/mdnuruzzamannirob/tally_api/blob/main/Dockerfile), [web Dockerfile](../../Dockerfile)                                                                                                                                               | [Before metadata](evidence/runtime-before.json), [final runtime results](evidence/runtime-after.json), [conditions](../../PROJECT_METRICS_INVENTORY.md#d5--clean-installation-ci-runtime-deployment-and-recovery)   |

A1 depends on Web Locks for cross-tab serialization; fallback coordination is
same-tab only. It does not make outstanding access JWTs instantly revocable.
A2 replaces portable data and creates new IDs; it does not preserve old deep links.
A3 is a locally verified optional profile; normal production uses ordinary
accounts and the README reviewer guide. Its 100-workspace guard
is a resource bound, not a measured concurrent-user capacity. A4 measures image
bytes, not latency, cold starts or compressed registry downloads. The frontend
comparison already had production dependency pruning before cache exclusion.

## Additional evidence for role-specific discussion

| ID  | Result                                                                         | Scope / retained evidence                                                                                                                                                                                                                                                                                                                             |
| --- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A5  | Repaired keyboard focus, hidden mobile navigation and text contrast problems   | [UI fixes and measurement conditions](../../PROJECT_METRICS_INVENTORY.md#d3--frontend-quality-and-production-lab-measurements); [full-stack browser case](../../tests/integration-browser/full-stack-flow.spec.ts). Automated checks do not establish full accessibility conformance.                                                                 |
| A6  | Ran 152 unique API tests, 75 frontend unit tests and 22 browser scenarios      | [Phase E results](../../PROJECT_METRICS_INVENTORY.md#execution-evidence). API commands share five health tests, so 95 + 62 is not 157 unique tests. No new coverage percentage is inferred.                                                                                                                                                           |
| A7  | Investigated four API routes against 7,500 synthetic applications              | [Benchmark JSON](evidence/api-benchmark.json): p95 11.51–42.92 ms at the declared short paced local workload. No production/capacity or improvement claim.                                                                                                                                                                                            |
| A8  | Rehearsed PostgreSQL restore with matching counts and digests across 16 tables | [Recovery comparison](evidence/database-recovery.json). Synthetic local restore, not managed backup/PITR or real incident recovery.                                                                                                                                                                                                                   |
| A9  | Verified reminder leasing, retry, timezone, relevance and preference behavior  | [Reminder tests](https://github.com/mdnuruzzamannirob/tally_api/blob/main/tests/integration/notifications/reminder-lifecycle.database.test.ts), [notification service](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/notifications/notifications.service.ts). Provider behavior was simulated; delivery remains at-least-once. |

Lighthouse numbers are optional supporting context rather than the lead resume
claim. The retained 12-run experiment reported performance medians of 100 on
desktop and 98/90 on mobile for login/applications, with accessibility 100 on
those routes. Use the [recorded conditions](../../PROJECT_METRICS_INVENTORY.md#d3--frontend-quality-and-production-lab-measurements)
alongside them. They are lab scores, not real-user Web Vitals.

## Revision and authorship boundaries

- Inspected API head: `f68d57bb34c525bdcaa8f03f810e93da3f978842`, including the
  committed demo implementation. Inspected web head:
  `2a5e1fe8f0b5c8df91b2704bc5b28374cad1ef04`, plus existing uncommitted Phase E
  changes. A head hash alone does not identify that complete frontend snapshot.
- [Phase E source hashes](evidence/phase-e-scope.json)
  identify the checked working files. [Phase D scope](evidence/phase-d-scope.json)
  accompanies the older measurements; Phase E did not remeasure Docker sizes,
  Lighthouse or paced API latency.
- Git author aliases are consistent with the project maintainer. Recent work was
  AI-assisted. These records do not establish unaided authorship, personal
  contribution percentages, team leadership or the author's interview proficiency.

## Claims excluded from the resume copy

No verified active-user count, customer adoption, hiring success, production
uptime, field latency or maximum throughput is available. Hosted CI and the normal
GitHub/account workflow are now verified; Google OAuth, email delivery and
download completion retain the limits stated in the release follow-up. Supabase
resume restored API health to 200. Do not describe this as a production-proven SaaS, a zero-vulnerability
system, an exactly-once mail pipeline or an accessibility-certified application.
