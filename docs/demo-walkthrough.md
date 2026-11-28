# Tally demo walkthrough

Use **Try demo** on the demo login page. There is no shared account or password.
Your workspace contains fictional companies, people, applications and interviews.
Use sample information only; workspaces expire after 24 hours and emails are not
sent. Public deployment acceptance is tracked in the
[evidence inventory](../PROJECT_METRICS_INVENTORY.md), not implied by these steps.

## Suggested walkthrough

1. **Dashboard:** review seven unarchived applications, the status distribution,
   a follow-up and one upcoming interview. An eighth application is archived.
2. **Applications:** open Cedar Atlas, change its status and add a preparation
   note. This demonstrates persisted API writes, not static mock content.
3. **Interviews:** inspect the completed phone screen and scheduled technical
   interview. Edit or add a fictional interview to explore scheduling.
4. **Settings → Data:** export JSON for a full backup or CSV for applications.
   JSON import replaces your workspace and asks for confirmation.
5. **Mobile:** inspect the dashboard, applications and bottom navigation at a
   narrow viewport. The same account and API serve both layouts.
6. **Reset sample data:** confirm the banner action to restore your own sample
   applications. Other visitors' workspaces are unaffected.

These flows demonstrate the current implementation. They do not claim real
customers, hiring outcomes, production throughput or live email/OAuth acceptance.

## Offline fallback assets

The local verification run retains a real UI recording with WebVTT captions and
six screenshots in [Phase E assets](showcase/). Start with
the [captioned player](showcase/showcase.html).
The export fixture is fictional and contains no access/refresh tokens. Do not
use it as evidence of real user adoption.

If a browser blocks local caption files, serve the parent workspace using a
local static server, then open the player through localhost. When publishing the
fallback, keep the video, captions and screenshots together. The recording is an
automated local walkthrough; it is not a recording of the public deployment.

For operators, see [demo configuration and recovery](https://github.com/mdnuruzzamannirob/tally_api/blob/main/docs/demo.md).
