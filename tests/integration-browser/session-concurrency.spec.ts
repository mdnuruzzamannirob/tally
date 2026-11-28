import { expect, test, type BrowserContext } from "@playwright/test";

const api = process.env.PHASE_B_API_URL!;
const origin = process.env.PHASE_B_WEB_ORIGIN ?? "http://127.0.0.1:3010";
const credentials = { email: "phase-b@example.test", password: "Phase-B-test-password-123!" };

async function signIn(context: BrowserContext) {
  const response = await context.request.post(`${api}/auth/login`, { data: credentials });
  expect(response.status()).toBe(200);
  return (await context.cookies()).find((cookie) => cookie.name === "tally_rt")!.value;
}

test("two tabs serialize real cookie rotation, while revoked-token replay is still rejected", async ({
  context,
  page,
}) => {
  const oldToken = await signIn(context);
  let release!: () => void;
  let started!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const seen = new Promise<void>((resolve) => {
    started = resolve;
  });
  const statuses: number[] = [];
  context.on("response", (response) => {
    if (response.url().endsWith("/auth/refresh") && response.request().method() === "POST")
      statuses.push(response.status());
  });
  let calls = 0;
  await context.route("**/auth/refresh", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    if (++calls === 1) {
      started();
      await pending;
    }
    await route.continue();
  });
  const second = await context.newPage();
  await page.goto("/dashboard");
  await seen;
  await second.goto("/dashboard");
  await expect
    .poll(() =>
      second.evaluate(async () =>
        (await navigator.locks.query()).pending?.some((lock) => lock.name === "tally-auth-cookie"),
      ),
    )
    .toBe(true);
  release();
  await expect(page.getByRole("button", { name: "Log out", exact: true })).toBeVisible();
  await expect(second.getByRole("button", { name: "Log out", exact: true })).toBeVisible();
  expect(statuses).toEqual([200, 200]);
  expect(calls).toBe(2);

  const replay = await context.request.post(`${api}/auth/refresh`, {
    headers: {
      Origin: origin,
      "X-Requested-With": "XMLHttpRequest",
      Cookie: `tally_rt=${oldToken}`,
    },
  });
  expect(replay.status()).toBe(401);
});

test("logout invalidates another tab's pending refresh and revokes its rotated cookie", async ({
  context,
  page,
}) => {
  await signIn(context);
  await page.goto("/dashboard");
  await expect(page.getByRole("button", { name: "Log out", exact: true })).toBeVisible();
  let release!: () => void;
  let started!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  const seen = new Promise<void>((resolve) => {
    started = resolve;
  });
  await context.route("**/auth/refresh", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const response = await route.fetch();
    expect(response.status()).toBe(200);
    started();
    await pending;
    await route.fulfill({ response });
  });
  const second = await context.newPage();
  const refreshSettled = Promise.race([
    second.waitForResponse(
      (response) =>
        response.url().endsWith("/auth/refresh") && response.request().method() === "POST",
    ),
    second.waitForEvent(
      "requestfailed",
      (request) => request.url().endsWith("/auth/refresh") && request.method() === "POST",
    ),
  ]);
  await second.goto("/dashboard");
  await seen;
  const loggedOut = page.waitForResponse(
    (response) => response.url().endsWith("/auth/logout") && response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL(/\/login/);
  release();
  expect((await loggedOut).status()).toBe(200);
  await refreshSettled;
  await expect(page).toHaveURL(/\/login/);
  await expect(second).toHaveURL(/\/login/);
  expect((await context.cookies()).some((cookie) => cookie.name === "tally_rt")).toBe(false);
  await context.unroute("**/auth/refresh");
  await second.reload();
  await expect(second).toHaveURL(/\/login/);
});
