# Tally reviewer walkthrough

The production application uses normal accounts. Reviewers can watch the
[recording](showcase/walkthrough.webm) and inspect the
[screenshots](showcase/) without signing in. The recording demonstrates an
optional isolated demo profile, not the current production account policy.

## Test the normal application

The normal GitHub/account workflow was verified after Supabase recovery on
29 November 2026; consult the
[latest status](../PROJECT_METRICS_INVENTORY.md#14-hosted-release-follow-up--29-november-2026-asiadhaka).
Email delivery and Google OAuth were not acceptance-tested in that check.

1. Open [the live login page](https://tallywebsite.vercel.app/login). Register
   with an email you control and complete verification, or use an available
   social sign-in. Each reviewer owns their own account; there is no shared
   test password or access to another user's records.
2. Create a fictional application, such as Cedar Atlas / Full Stack Developer.
   Change its status and add an interview preparation note.
3. Schedule a fictional interview and inspect the dashboard and interview list.
4. Open **Settings → Data** and export JSON or CSV. Use only your own test data.
   Import replaces the current workspace, so test it only in a fresh test account
   after exporting anything you need to retain.
5. Check the same workflow at a mobile viewport, then sign out and back in to
   inspect persistence. Archive or delete only the fictional records you added.

Normal user accounts do not expire after 24 hours and do not have a sample-data
reset button. Those behaviors belong only to the optional isolated profile below.

## Optional isolated profile shown in the recording

Use **Try demo** on the demo login page. There is no shared account or password.
Your workspace contains fictional companies, people, applications and interviews.
Use sample information only; workspaces expire after 24 hours and emails are not
sent. Profile verification is tracked in the
[evidence inventory](../PROJECT_METRICS_INVENTORY.md), not implied by these steps.

### Recorded walkthrough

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
