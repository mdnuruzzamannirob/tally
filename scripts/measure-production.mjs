import { mkdir, writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";

const origin = process.env.PHASE_D_WEB_ORIGIN;
const api = process.env.PHASE_B_API_URL;
const output = process.env.PHASE_D_ARTIFACTS;
if (!origin || !api || !output || !["127.0.0.1", "localhost"].includes(new URL(origin).hostname))
  throw new Error("Use the isolated local verification runner.");
await mkdir(output, { recursive: true });
const reserve = createServer();
await new Promise((resolve) => reserve.listen(0, "127.0.0.1", resolve));
const port = reserve.address().port;
await new Promise((resolve) => reserve.close(resolve));
const profile = await mkdtemp(`${tmpdir()}/tally-lighthouse-`);
const context = await chromium.launchPersistentContext(profile, {
  headless: true,
  args: [`--remote-debugging-port=${port}`, "--no-sandbox", "--disable-dev-shm-usage"],
});
const rows = [];
try {
  for (const route of ["/login", "/applications"]) {
    for (const viewport of ["desktop", "mobile"]) {
      for (let run = 1; run <= 3; run++) {
        for (const page of context.pages()) await page.goto("about:blank");
        await context.clearCookies();
        if (route !== "/login") {
          const login = await context.request.post(`${api}/auth/login`, {
            data: {
              email: "benchmark-owner@example.test",
              password: "Benchmark-test-password-123!",
            },
          });
          if (login.status() !== 200) throw new Error(`Benchmark login failed: ${login.status()}`);
        }
        const desktop = viewport === "desktop";
        const result = await lighthouse(`${origin}${route}`, {
          port,
          logLevel: "error",
          output: "json",
          onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
          disableStorageReset: true,
          formFactor: viewport,
          screenEmulation: {
            mobile: !desktop,
            width: desktop ? 1350 : 390,
            height: desktop ? 940 : 844,
            deviceScaleFactor: 1,
            disabled: false,
          },
          throttlingMethod: "simulate",
          throttling: {
            rttMs: desktop ? 40 : 150,
            throughputKbps: desktop ? 10240 : 1638.4,
            cpuSlowdownMultiplier: desktop ? 1 : 4,
          },
        });
        if (!result?.lhr || result.lhr.runtimeError)
          throw new Error(`Lighthouse failed: ${result?.lhr?.runtimeError?.code}`);
        const report = result.lhr;
        if (new URL(report.finalDisplayedUrl ?? report.finalUrl).pathname !== route)
          throw new Error("Measurement redirected; refusing to label it as the requested route.");
        const name = `${route.slice(1)}-${viewport}-${run}.json`;
        await writeFile(`${output}/${name}`, JSON.stringify(report));
        rows.push({
          route,
          viewport,
          run,
          report: name,
          scores: Object.fromEntries(
            Object.entries(report.categories).map(([key, value]) => [key, value.score]),
          ),
          metrics: Object.fromEntries(
            [
              "first-contentful-paint",
              "largest-contentful-paint",
              "cumulative-layout-shift",
              "total-blocking-time",
            ].map((key) => [key, report.audits[key]?.numericValue]),
          ),
        });
        console.log(JSON.stringify(rows.at(-1)));
      }
    }
  }
  await writeFile(
    `${output}/lighthouse-summary.json`,
    JSON.stringify(
      {
        conditions: {
          build: "production webpack",
          api: "real disposable API/database",
          protected_dataset: "5000 owned applications; 2500 other-owner applications",
          storage:
            "cookies reset before each run, login issued for protected runs, storage-reset disabled to retain auth; caches may be warm",
          network: "simulated desktop RTT40ms/10240Kbps/CPU1x; mobile RTT150ms/1638.4Kbps/CPU4x",
          comparison:
            "No controlled before/after optimization comparison and no real-user Web Vitals claim",
        },
        runs: rows,
      },
      null,
      2,
    ),
  );
} finally {
  await context.close();
  await rm(profile, { recursive: true, force: true });
}
