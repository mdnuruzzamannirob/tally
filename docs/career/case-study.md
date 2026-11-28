# Tally: keeping a job search in one workspace

Tally helps an individual job seeker keep applications, preparation notes,
interviews and follow-ups together. An application can move through seven
statuses, from wishlist to offer or closure, while retaining its notes and status
history. A dashboard shows the pipeline and upcoming work; JSON and CSV exports
let the user take their data with them.

This is an independent portfolio project, maintained under `mdnuruzzamannirob`,
with AI-assisted implementation and engineering review. The work spans the React
interface, API, relational model, session handling, deployment packaging and
verification. It is not presented as a commercial product with measured users
or hiring outcomes.

## The workflow

The main journey is dashboard → application → status or preparation note →
interview → export. The interface supports application lists and a board, search,
filters, tags and archiving. Mobile navigation exposes the same workspace.
Archived records remain available without inflating the active dashboard.

The optional isolated demo profile creates a private fictional workspace for each visitor,
instead of publishing a shared password. It contains eight applications, two
tags, notes, and completed/upcoming interviews. Visitors can edit and export their
own records, then restore their fixture. The workspace expires after 24 hours;
email delivery and account security actions are disabled in this profile.
The normal production application keeps ordinary signup/login and user features;
reviewers receive the recording and their own account-testing instructions in
the README. The demo-only profile does not replace normal account access.

[Watch the captioned local walkthrough](../showcase/showcase.html)
or follow the [demo guide](../demo-walkthrough.md).

![Tally desktop dashboard with a fictional application pipeline](../showcase/02-dashboard-desktop.png)

## Three engineering decisions

### Coordinate sessions across asynchronous requests

The frontend keeps access tokens in memory and receives the refresh credential
through an HttpOnly cookie. Refresh rotation exposed a concurrency problem:
multiple tabs could submit the same cookie, causing reuse detection to revoke
sessions. Cookie-changing operations now coordinate through Web Locks where
available. A generation counter prevents late responses from restoring a logged
out session or old account data, and authentication transitions clear query caches.

The server retains strict token-reuse detection rather than relaxing it to mask
the browser race. This trades convenience for a clear security boundary: a reused
revoked refresh token revokes that user's refresh sessions. Older browsers without
Web Locks retain same-tab coordination, not the same cross-tab guarantee.

### Make import a complete transaction

A JSON backup uses portable references rather than original database IDs. Import
validates its structure, references and dates before replacement, then recreates
only the authenticated user's portable records in one database transaction.
An injected write failure demonstrated that deletes and profile changes roll back
together. A valid import creates new IDs; preserving old deep links is not part
of the format's contract.

Keeping the transaction in the persistence layer makes the integrity boundary
visible. The application layer does not coordinate partially committed writes.
Large imports would need separate size/transaction-duration investigation before
expanding this design to a different workload.

### Use the existing database for reminder coordination

The API process runs a timer that collects and claims notification jobs stored in
PostgreSQL. Jobs use leases, retries and relevance checks; preferences and account
verification determine whether delivery should proceed. This avoids introducing
a separate queue service for the project's present scope.

Delivery remains at-least-once. A provider can accept a message before the worker
records the result; an idempotency key helps only when that provider honors it.
Simulated-provider tests validate the local state machine, not real inbox delivery.

The [architecture](architecture.md) shows these boundaries and the selected data
relationships.

## Demonstrated outcomes

| Outcome                         | Evidence and scope                                                                                                                                             |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Session and account isolation   | Browser scenarios cover concurrent refresh, logout during refresh, and stale state; database tests cover ownership failures                                    |
| Safe backup replacement         | A real PostgreSQL fault-injection test preserves existing data when restoration fails                                                                          |
| Safer recruiter access          | Separate visitor identities, transactional reset, expiry checks and a 100-workspace capacity guard; no shared demo credential                                  |
| Smaller runtime images          | Local packaging experiments reduced uncompressed API/frontend images by 11.46% / 34.82%; this is not a speed claim                                             |
| Reproducible engineering checks | Phase E retained 152 unique API tests, 75 frontend unit tests and 22 browser scenarios across demo and normal profiles                                         |
| Measured frontend routes        | Three-run Lighthouse medians on login/applications: desktop performance 100; mobile 98/90; accessibility 100 on those routes under the recorded lab conditions |

The [evidence register](achievements.md) links each outcome to its implementation
and retained execution results. Test counts describe the checked snapshots;
they are not a coverage percentage or a guarantee of correctness.

## What changed during review

The review produced concrete fixes: refreshed session isolation, real header
search behavior, focus return after closing search, mobile navigation removed
from the hidden keyboard path, calendar-date validation during import, and
contrast corrections. Fake policy controls and identified unused scaffolding
were removed. The result is a more explainable application, not a claim that
every line is human-written or that all possible defects have been removed.

Packaging review also found development dependencies in runtime images and a
large frontend compiler cache. Dependency pruning and cache exclusion reduced
the measured image footprints. A synthetic restore rehearsal compared counts
and data digests across 16 PostgreSQL tables in a separate target database.

## Limits and lessons

The initial public API health check returned 503 because Supabase was paused.
After resuming the existing project on 29 November 2026, health returned 200 and
the normal GitHub/account/session/data/mobile workflow was checked. Hosted CI
passed in both repositories. Google OAuth and email delivery, production
telemetry and human screen-reader review are not established by that check.
The export endpoint returned 200; integrated-browser download completion was not
observable. The recording remains a real local-stack walkthrough.
Two high development-tool dependency findings were retained in the saved audit;
production dependency audits were clean in that dated snapshot.

The strongest lesson was to investigate failure boundaries before adding more
features. Browser coordination, ownership constraints and transactional rollback
provide a clearer engineering story than a larger feature list. A second lesson
was to keep measurements comparable: local paced latency, lab Lighthouse scores
and image bytes answer different questions and cannot establish production scale.

The public service remains a normal application, with the recruiter recording
and own-account testing instructions in its README. Remaining operational work
is additional provider/download acceptance and ongoing monitoring. Further product
features should follow an actual user need; this project does not currently
justify microservices, a separate broker or an AI feature.
