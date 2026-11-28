import { defineConfig } from "@playwright/test";

if (!process.env.PHASE_B_API_URL || !process.env.TALLY_DEMO_ARTIFACTS)
  throw new Error("An isolated API and demo artifact directory are required.");
const origin = process.env.PHASE_B_WEB_ORIGIN!;
export default defineConfig({
  testDir: "./tests/demo",
  outputDir: `${process.env.TALLY_DEMO_ARTIFACTS}/browser`,
  reporter: [
    ["list"],
    ["json", { outputFile: `${process.env.TALLY_DEMO_ARTIFACTS}/browser-results.json` }],
  ],
  workers: 1,
  timeout: 120_000,
  use: {
    baseURL: origin,
    serviceWorkers: "block",
    viewport: { width: 1440, height: 1000 },
    video: { mode: "on", size: { width: 1440, height: 1000 } },
  },
  webServer: {
    command: `node ./node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port ${new URL(origin).port}`,
    cwd: process.env.PHASE_B_WEB_DIR,
    url: origin,
    reuseExistingServer: false,
  },
});
