import { defineConfig } from "@playwright/test";
const origin = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: origin, serviceWorkers: "block" },
  webServer: {
    command: `node ./node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port ${new URL(origin).port || "3000"}`,
    cwd: process.env.PLAYWRIGHT_WORKING_DIRECTORY,
    env: { NEXT_PUBLIC_API_URL: "http://127.0.0.1:59999/api/v1", NEXT_PUBLIC_APP_URL: origin },
    url: origin,
    reuseExistingServer: !process.env.CI,
  },
});
