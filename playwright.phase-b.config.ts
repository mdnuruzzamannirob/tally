import { defineConfig } from "@playwright/test";

if (!process.env.PHASE_B_API_URL)
  throw new Error("PHASE_B_API_URL must point to the disposable test API.");
const origin = process.env.PHASE_B_WEB_ORIGIN ?? "http://127.0.0.1:3010";

export default defineConfig({
  testDir: "./tests/integration-browser",
  workers: 1,
  timeout: 45_000,
  use: { baseURL: origin, serviceWorkers: "block" },
  webServer: {
    command: `node ./node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port ${new URL(origin).port}`,
    cwd: process.env.PHASE_B_WEB_DIR,
    env: {
      NEXT_PUBLIC_API_URL: process.env.PHASE_B_API_URL,
      NEXT_PUBLIC_APP_URL: origin,
      NEXT_TELEMETRY_DISABLED: "1",
    },
    url: origin,
    reuseExistingServer: false,
  },
});
