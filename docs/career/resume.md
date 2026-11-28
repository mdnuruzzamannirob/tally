# Resume project entries

The copy below is ready to adapt to a resume. It describes this independent,
AI-assisted portfolio project without claiming sole authorship or commercial
adoption. Choose one role variant; do not paste all variants into one resume.
Claim IDs link to the [evidence register](achievements.md).

## Full-stack version

**Tally — Job Application Tracker**  
Next.js · React · TypeScript · Express · PostgreSQL · Prisma · Docker

- Built an application-tracking workflow covering status history, interview
  scheduling, preparation notes, tags, search and JSON/CSV export.
- Coordinated token refresh and logout across browser tabs with Web Locks and
  session generation checks to prevent stale responses from restoring cleared
  authentication state.
- Implemented transactional JSON restoration and verified that injected write
  failures roll back record replacement without losing existing user data.
- Reduced measured uncompressed API/frontend runtime image sizes by
  **11.46% / 34.82%** through dependency pruning and compiler-cache exclusion in
  local Docker packaging experiments.

Source: [Frontend](https://github.com/mdnuruzzamannirob/tally) ·
[API](https://github.com/mdnuruzzamannirob/tally_api).
Until public acceptance passes, share the recording through a portfolio-hosted
copy of the [showcase assets](../showcase/showcase.html),
rather than label the existing deployment a working live demo.

## Backend-focused version

**Tally — PostgreSQL-backed Application Tracking API**  
TypeScript · Express · Prisma · PostgreSQL · JWT · Docker

- Implemented owner-scoped application, note, interview and tag operations with
  server-derived identity and a generated OpenAPI/Postman contract.
- Built transactional backup restoration with portable references, calendar-date
  validation and fault-injection tests demonstrating rollback on write failure.
- Added isolated demo workspaces with per-user reset, expiry checks and a
  cross-process transactional creation guard; tested ownership and concurrent
  capacity failures.
- Implemented database-leased reminder processing with retries, stale-job checks
  and preference handling; verified failure cases with simulated providers.

## Frontend-focused version

**Tally — Responsive Job Search Workspace**  
Next.js · React · TypeScript · RTK Query · Tailwind CSS · Playwright

- Built responsive application list/board, dashboard, notes and interview
  workflows backed by an authenticated API.
- Coordinated cookie-changing session requests and cleared user-scoped query
  state across authentication transitions, covering refresh/logout races in real
  browser scenarios.
- Repaired search-dialog focus return, hidden mobile-navigation keyboard access
  and contrast defects; verified relevant states with keyboard and axe checks.
- Added a one-click fictional demo with isolated visitor workspaces, confirmed
  reset and a captioned walkthrough for portfolio review.

## Short portfolio card

**Tally** — A full-stack job application tracker for managing applications,
interviews, notes and follow-ups. Engineering work includes coordinated browser
sessions, owner-scoped data access, transactional backup restoration and isolated
recruiter demo workspaces. Includes a recorded walkthrough and linked local
verification evidence. The normal live GitHub/account workflow was checked;
remaining provider and download limits are documented in the release report.

## Evidence mapping

Full-stack bullets 2–4 map to A1, A2 and A4. Backend bullets 2–4 map to A2, A3
and A9. Frontend bullets 2–4 map to A1, A5 and A3. The first bullet in each
variant summarizes implemented product scope. See the [register](achievements.md)
for the supporting source and execution evidence.

## Supporting explanation

If asked about contribution: “I maintain Tally as an independent portfolio
project. I used AI coding assistance for implementation, review and documentation.
The evidence distinguishes source behavior, local execution and deployment work
that remains open.” Explain the linked code and trade-offs in your own words;
do not describe the work as entirely unaided.

The image percentages are packaging results under recorded local conditions.
If the role is product/frontend-heavy, use the demo or accessibility bullet
instead. Test counts belong in the evidence discussion when useful; avoid using
them as the main proof that the product is correct.
