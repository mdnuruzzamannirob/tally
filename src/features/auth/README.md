# Authentication feature

Access tokens stay in Redux memory. The API owns the HttpOnly refresh cookie.
After a reload, session bootstrap calls refresh before loading the profile.

Cookie-changing operations (refresh, password login, logout) use the same
origin-scoped Web Lock. Requests in separate tabs therefore read the latest
cookie after the previous response completes. Concurrent requests in one store
share a refresh; a delayed expired response retries with an already renewed
access token instead of rotating again.

Cross-tab coordination requires Web Locks in a secure context (HTTPS or
localhost). Browsers without Web Locks receive same-tab serialization only;
the backend's strict revoked-token replay policy remains unchanged. The API
still rejects replay and revokes the user's remaining refresh sessions.

Login and session clearing increment a session generation and reset the RTK
Query cache. Requests and profile lifecycle callbacks discard results from an
older generation. Logout clears local credentials before waiting for the lock.
BroadcastChannel sends credential-free invalidation events on session changes;
other open tabs clear their state rather than continuing with another account's
shared cookie. A cleared tab can restore the current session on a full reload.

Relevant regressions:

- [API client tests](../../../tests/unit/base-api-auth.test.ts)
- [Real API/two-tab browser tests](../../../tests/integration-browser/session-concurrency.spec.ts)
- [Live test configuration](../../../playwright.phase-b.config.ts)

The live suite requires a disposable migrated API, a seeded test account, and
`PHASE_B_API_URL`; the repository verification runner provisions these. It uses
its own frontend directory and port when a development server is already running.
