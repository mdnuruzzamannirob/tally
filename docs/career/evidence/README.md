# Selected execution evidence

These are copies of the retained Phase D/E results, included so the career
package does not require a parent-directory artifact archive. They are not new
measurements or a replacement for the [canonical inventory](../../../PROJECT_METRICS_INVENTORY.md).

[The manifest](manifest.json) records original workspace locations and SHA-256
digests. Logs and JSON were copied unchanged. The portable showcase HTML has
adjusted navigation links; the screenshots, video and captions are unchanged.

| Files                                                                                                        | What they establish                                                                    |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| [API unit](api-unit.log), [API integration](api-integration.log), [web unit](web-unit.log)                   | The recorded 95 / 62 / 75 passing case counts; API totals overlap on five health cases |
| [Normal browser](normal-browser.log), [public browser](public-browser.log), [demo browser](demo-browser.log) | Recorded 6 / 14 / 2 passing scenarios                                                  |
| [Runtime before](runtime-before.json), [runtime after](runtime-after.json)                                   | Image IDs, uncompressed sizes and local runtime smoke scope                            |
| [API benchmark](api-benchmark.json), [Lighthouse medians](lighthouse-medians.json)                           | Local experiments under their saved conditions, not production telemetry               |
| [Recovery](database-recovery.json)                                                                           | Synthetic dump/restore row-count and digest comparison                                 |
| [Phase D scope](phase-d-scope.json), [Phase E scope](phase-e-scope.json)                                     | Checked revisions/working-tree hashes and run provenance                               |
| [Public probes](public-endpoints.json)                                                                       | Dated frontend 200 / API 503 observations; no new health probe in Phase F              |

The complete archive contains additional per-run reports. This selection supports
the claims in the [achievement register](../achievements.md) without duplicating
the entire archive. Absolute machine paths and fixture identifiers in the raw
outputs describe the verification environment, not real customer usage.
The portable HTML player's navigation and current release-status text are
maintained documentation; they are not an unchanged raw measurement artifact.
