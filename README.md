# Tally Web

This directory is the independent Next.js frontend project for Tally. It owns
the App Router UI, RTK Query API client, in-memory access-token state, and PWA
assets. Hosting setup is described in [deployment](docs/deployment.md).

It has no workspace dependency on the sibling `tally_api` repository.

The API contract is versioned in the API repository at `contracts/openapi.json`.
Update and release that contract with any endpoint or envelope change before
updating this client.

## Local development

```sh
cp .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev
```

Available checks are `pnpm build`, `pnpm lint`, `pnpm typecheck`,
`pnpm test`, `pnpm contract:check`, `pnpm format:check`, and `pnpm test:e2e`.

See the [documentation index](docs/README.md) for maintained instructions and
historical design references. [Verification evidence](PROJECT_METRICS_INVENTORY.md)
records which checks were actually executed and their limitations.
