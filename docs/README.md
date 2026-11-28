# Tally Web documentation

Maintained entry points:

- [Project setup](../README.md)
- [Career showcase package](career/README.md)
- [Demo walkthrough](demo-walkthrough.md)
- [Deployment](deployment.md)
- [API contract](../contracts/README.md)
- [Verification evidence](../PROJECT_METRICS_INVENTORY.md)
- [Measurement methods](../METRICS_EXECUTION_GUIDE.md)
- [Authentication behavior](../src/features/auth/README.md)

Design references describe intended behavior rather than a verified release:

- [Product requirements](prd.md)
- [Frontend architecture](frontend-spec.md)
- [UI/UX requirements](ui-ux-spec.md)
- [Release checklist](definition-of-done.md)

Historical planning snapshots are retained for context: [implementation plan](frontend-implementation-plan.md), [UI refactor](tally-web-refactor-plan.md), and [refactor baseline](refactor-baseline.md). Their old status tables and test counts do not describe the current checkout.

The separate API repository owns the OpenAPI artifact. Pin a released contract before changing corresponding client types or behavior. The API serves Swagger UI at `/api/v1/docs`.

The HTML prototypes in this directory are historical design references, not
deployed applications or current feature implementations.
