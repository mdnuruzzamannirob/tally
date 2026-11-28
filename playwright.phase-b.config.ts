import { defineConfig } from "@playwright/test";

if (!process.env.PHASE_B_API_URL)
  throw new Error("PHASE_B_API_URL must point to the disposable test API.");

export default defineConfig({
  testDir: "./tests/integration-browser",
  workers: 1,
  timeout: 45_000,
  use: { baseURL: "http://127.0.0.1:3000", serviceWorkers: "block" },
  webServer: {
    command: "node ./node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 3000",
    env: {
      NEXT_PUBLIC_API_URL: process.env.PHASE_B_API_URL,
      NEXT_PUBLIC_APP_URL: "http://127.0.0.1:3000",
      NEXT_TELEMETRY_DISABLED: "1",
    },
    url: "http://127.0.0.1:3000",
    reuseExistingServer: false,
  },
});
