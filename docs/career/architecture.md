# Tally architecture

Tally has two independently installed and deployed applications. The Next.js
frontend serves the UI; its browser API client calls the Express API directly.
PostgreSQL holds product records, authentication state, notification jobs and
production rate-limit counters. There is no separate message broker or worker
deployment in the current implementation.

```mermaid
flowchart LR
  Next["Next.js web application"] -->|"UI and assets"| Browser
  subgraph Client["Browser boundary"]
    Browser["React UI and RTK Query"]
    Memory["In-memory access token and query cache"]
    Browser --- Memory
  end
  subgraph Server["Express API process"]
    API["Routes, validation and authorization"]
    Repositories["Persistence repositories / Prisma"]
    Timer["In-process notification timer"]
    Worker["Notification collection and leased delivery"]
    API --> Repositories
    Timer --> Worker
    Worker --> Repositories
  end
  Browser -->|"JSON requests; bearer JWT"| API
  API -->|"HttpOnly refresh cookie; allowed-origin checks"| Browser
  Repositories --> DB[("PostgreSQL")]
  API -.->|"Normal profile: OAuth redirects and code exchange"| OAuth["Google / GitHub"]
  Worker -.->|"Normal profile: configured email transport"| Mail["Email provider"]
  API -.->|"Verification / recovery email via transport"| Mail
```

Dashed provider paths are configured integrations, not evidence of live provider
acceptance. In demo mode, account/OAuth actions and webhooks are disabled, the
worker is off, and the mail transport fails closed. Hosting TLS termination sits
outside the process. Render is the existing API host; Vercel is the existing web
host. The normal live GitHub/account/session/data workflow was verified after
Supabase recovery; extended provider and download limits are recorded separately.

## Session boundary

1. A normal login verifies credentials and email verification status. It returns
   a bearer access token and sets the opaque refresh credential in an HttpOnly
   cookie scoped to the auth path. Only a hash of that refresh token is stored.
2. Protected routes verify the JWT and derive the user ID server-side. Product
   repositories constrain records to that owner; knowing another record's ID
   does not authorize access.
3. Refresh rotates the cookie credential atomically without extending the
   session's absolute lifetime. Reuse of a revoked refresh token revokes all of
   that user's refresh sessions. Origin and X-Requested-With checks protect
   cookie-based refresh/logout requests.
4. The browser serializes cookie operations through Web Locks where available.
   Session generation checks reject stale results and authentication transitions
   clear API caches. Access tokens are not persisted to local storage.

Logout revokes the applicable refresh credential and clears client state. A
previously issued access JWT can remain valid until expiry; this is not immediate
server-side revocation of every outstanding bearer token. Cross-site cookie
behavior must still be verified on the eventual demo domains.

## Selected data relationships

```mermaid
erDiagram
  User ||--o{ Application : owns
  User ||--o{ Tag : owns
  User ||--o{ RefreshToken : has
  User ||--o{ Notification : receives
  Application ||--o{ Note : contains
  Application ||--o{ Interview : schedules
  Application ||--o{ StatusHistory : records
  Application ||--o{ ApplicationTag : links
  Tag ||--o{ ApplicationTag : links
```

This is an ownership view, not the complete schema. OAuth accounts/state,
verification/reset tokens, email events and rate-limit tables are omitted for
readability. The [Prisma schema](https://github.com/mdnuruzzamannirob/tally_api/tree/main/prisma/schema/) is authoritative.

Applications use a date-only applied date and timestamped interview/follow-up
events. User timezone preferences affect display and reminder formatting. The
backup format maps local references to fresh database IDs during import.

## Integrity and operational boundaries

| Boundary                  | Implementation                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Portable data replacement | One repository transaction replaces only the authenticated user's records; validation precedes replacement |
| Reminder claims           | Database leases and retry scheduling coordinate worker runs; delivery is at-least-once                     |
| Demo reset                | A user-row lock and transaction restore one workspace; a separate advisory lock bounds concurrent creation |
| API contract              | One route manifest generates OpenAPI and Postman; the frontend keeps a copy and SHA-256 lock               |
| Release                   | Independent builds; migrations are a release step, not a runtime image responsibility                      |
| Recovery                  | Local dump/restore mechanics were rehearsed; production backup/PITR policy is unverified                   |

## Read the implementation

- [API composition](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/routes/index.ts) and [schema](https://github.com/mdnuruzzamannirob/tally_api/tree/main/prisma/schema/)
- [Refresh service](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/auth/session/refresh-token.service.ts) and [browser session lock](../../src/store/api/session-lock.ts)
- [API client](../../src/store/api/base-api.ts) and [auth reducer](../../src/store/slices/auth.slice.ts)
- [Import transaction](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/export-import/export-import.repository.ts)
- [Notification service](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/notifications/notifications.service.ts)
- [Demo repository](https://github.com/mdnuruzzamannirob/tally_api/blob/main/src/modules/demo/demo.repository.ts)
- [API deployment](https://github.com/mdnuruzzamannirob/tally_api/blob/main/docs/deployment.md) and [web deployment](../deployment.md)

See the [evidence register](achievements.md) for checks supporting these decisions.
