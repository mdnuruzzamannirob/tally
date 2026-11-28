# Tally career showcase

Tally is a full-stack job application tracker built with Next.js, React,
TypeScript, Express, Prisma and PostgreSQL. This package explains the product,
engineering decisions and evidence behind its resume claims.

**Documentation baseline — 28 November 2026:** local implementation and recorded
workflows were verified. No app suites or benchmarks were rerun solely to write
this package; its original measurements come from retained Phase D/E evidence.
The subsequent live release update is recorded below.

Production is a normal account-based application. The
[recruiter guide](../demo-walkthrough.md) offers the recording and instructions
for trying features through a reviewer's own account. The isolated demo-only
profile remains optional and is not the production account policy.

**Release update — 29 November 2026:** hosted API/frontend CI passed, the
frontend is deployed on its public domain, and Supabase recovery restored API
health. A real normal-account GitHub/login/data/session/mobile journey was
checked. See the [release follow-up](../../PROJECT_METRICS_INVENTORY.md#14-hosted-release-follow-up--29-november-2026-asiadhaka)
for scope and remaining provider/download acceptance limitations.

## Start here

| Purpose                                              | Document                                                         |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| Understand the project and engineering outcomes      | [Portfolio case study](case-study.md)                            |
| Inspect actual components and trust boundaries       | [Architecture](architecture.md)                                  |
| Check a claim against source, tests and measurements | [Achievement evidence register](achievements.md)                 |
| Copy a concise, role-specific project entry          | [Resume entries](resume.md)                                      |
| Prepare to explain decisions and failure modes       | [Interview notes](interview-notes.md)                            |
| See the running workflow                             | [Captioned recording and screenshots](../showcase/showcase.html) |

A short review path is the case study, the recording, then evidence rows A1–A4.
For a technical discussion, follow the architecture and interview notes into the
linked source and tests. The [metrics inventory](../../PROJECT_METRICS_INVENTORY.md)
remains the canonical source for historical measurements and limitations.

## Ownership and publication

The repositories are maintained under `mdnuruzzamannirob`. Inspected Git author
aliases are consistent with that maintainer identity across both repositories.
Git metadata establishes attribution, not sole or unaided authorship. The recent
readiness implementation, review, verification and documentation used AI coding
assistance. No percentage of manually written code was measured.

The resume copy describes implemented project work without claiming sole
authorship, team leadership or commercial adoption. Before an interview, rehearse
the explanations and trace the four selected claims yourself. Prepared notes
cannot establish a person's understanding.

Selected screenshots, video, captions and raw evidence are included inside this
frontend repository. API source references point to its separate GitHub repository;
frontend source references remain relative. The historical metrics inventory also
links to the larger paired-workspace artifact archive. The
[evidence manifest](evidence/manifest.json) records the original files and hashes.

When publishing on a portfolio site, host the selected assets with the player.
GitHub displays Markdown and images; its HTML source view is not a hosted player.
The [video file](../showcase/walkthrough.webm) is also available directly.
The public app uses normal accounts; do not present the recording's optional
demo-only policy as its production behavior. The package is published with the
frontend source, and the release report records what was actually checked live.
