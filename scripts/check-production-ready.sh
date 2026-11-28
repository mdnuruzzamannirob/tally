#!/usr/bin/env bash
# Local verification only; deployment and provider checks remain separate.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
pnpm lint
pnpm typecheck
pnpm test
pnpm contract:check
pnpm format:check
pnpm build
printf '%s\n' 'Local frontend checks passed. Verify the deployed origin and user flows before release.'
