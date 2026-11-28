# Tally Web deployment

This is the maintained frontend deployment guide. Local verification and a deployed release are separate checks.

## Build-time configuration

The frontend consumes the independently deployed API through its pinned [OpenAPI contract](../contracts/README.md).

Set these public values before building:

- `NEXT_PUBLIC_API_URL`: API URL including `/api/v1`.
- `NEXT_PUBLIC_APP_URL`: public frontend origin.

Next.js includes public environment variables in the client bundle. Changing only the runtime environment after building does not change those bundled URLs. Never place database, provider, OAuth secret, or JWT signing credentials in frontend variables.

## Local production check

From the frontend repository, with the intended public environment values configured:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm contract:check
pnpm format:check
pnpm build
pnpm start
```

Use a separate working copy if a dev server is using the same build directory. Browser tests use their own configured development server; see [Playwright configuration](../playwright.config.ts) and the [live API configuration](../playwright.phase-b.config.ts).

## Hosted frontend

For Vercel, configure this repository as the frontend project, supply the public build environment, and use the manifest's build script. Confirm that the API allows the exact frontend origin, refresh-cookie settings match the deployment's site boundaries, and OAuth callbacks point to the intended API environment.

After deploying, verify sign-in, session refresh/reload, application search, an application detail page, export/import, and logout on the actual origin. Check mobile and keyboard behavior. A successful build does not verify these flows or external email/OAuth providers.

## Container assets

The [Dockerfile](../Dockerfile) requires both public URLs as build arguments and
embeds them at build time. The [Compose definition](../docker-compose.deploy.yml)
forwards them from its interpolation environment:

```sh
docker compose --env-file .env.production -f docker-compose.deploy.yml build web
docker compose --env-file .env.production -f docker-compose.deploy.yml up -d web
```

Use the public environment template and supply the intended origins before
building. Runtime `env_file` values do not replace URLs already embedded in the
browser bundle. Clean image verification checks that configured public URLs
appear in the built client assets; actual hosted origin/cookie checks remain a
release step.

No Kubernetes manifests, hosted monitoring integration, registry publishing workflow, or automatic rollback system is supplied. Those are deployment decisions, not completed features.

## Evidence and limitations

[The metrics inventory](../PROJECT_METRICS_INVENTORY.md) distinguishes current checks from historical measurements. [The documentation index](README.md) distinguishes maintained instructions from design/planning references. Run `scripts/check-production-ready.sh` for local build checks; it does not deploy or certify a release.
