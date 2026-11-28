import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const api = process.env.PHASE_B_API_URL!;

test("login, keyboard search, create, note, backup, responsive layout, and logout", async ({
  page,
  context,
}) => {
  test.setTimeout(90_000);
  await page.goto("/login");
  await page.getByRole("textbox", { name: /Email/ }).fill("phase-b@example.test");
  await page.getByLabel("Password", { exact: true }).fill("Phase-B-test-password-123!");
  const loginReply = page.waitForResponse(
    (reply) => reply.url().endsWith("/auth/login") && reply.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const { data: session } = await (await loginReply).json();
  await expect(page).toHaveURL(/\/dashboard/);
  const search = page.getByRole("button", { name: "Open search" });
  await search.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Search applications" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(search).toBeFocused();

  await page.goto("/applications?create=1");
  const dialog = page.getByRole("dialog");
  await dialog.getByPlaceholder("e.g. Acme Corporation").fill("Full Stack Evidence");
  await dialog.getByPlaceholder("e.g. Senior Product Designer").fill("Engineer");
  const createdReply = page.waitForResponse(
    (reply) =>
      new URL(reply.url()).pathname.endsWith("/applications") &&
      reply.request().method() === "POST",
  );
  await dialog.getByRole("button", { name: "Save application" }).click();
  const created = await createdReply;
  expect(created.status()).toBe(201);
  const { data: application } = await created.json();
  await page.goto(`/applications/${application.id}`);
  await expect(page.getByText("Full Stack Evidence", { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: /^Notes/ }).click();
  await page.getByRole("button", { name: "Add note", exact: true }).first().click();
  await page.getByRole("dialog").getByRole("textbox").fill("Prepared system design examples.");
  const noteReply = page.waitForResponse(
    (reply) =>
      reply.url().endsWith(`/applications/${application.id}/notes`) &&
      reply.request().method() === "POST",
  );
  await page.getByRole("dialog").getByRole("button", { name: "Add note", exact: true }).click();
  expect((await noteReply).status()).toBe(201);
  await expect(page.getByText("Prepared system design examples.")).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await expect(page.getByText("Note added.", { exact: true })).toBeHidden({ timeout: 10_000 });
  const noteBounds = await page
    .getByText("Prepared system design examples.", { exact: true })
    .boundingBox();
  expect(noteBounds!.x + noteBounds!.width).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({
    path: `${process.env.PHASE_D_ARTIFACTS ?? "test-results"}/application-mobile.png`,
    fullPage: true,
  });
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(
    axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);

  const auth = { Authorization: `Bearer ${session.accessToken}` };
  const backupReply = await context.request.get(`${api}/export/json`, { headers: auth });
  expect(backupReply.status()).toBe(200);
  const backup = await backupReply.json();
  expect(
    backup.applications.some((item: { company: string }) => item.company === "Full Stack Evidence"),
  ).toBe(true);
  expect(
    (await context.request.post(`${api}/import/json`, { headers: auth, data: backup })).status(),
  ).toBe(200);
  expect(
    (
      await context.request.get(`${api}/applications/${application.id}`, { headers: auth })
    ).status(),
  ).toBe(404);
  expect(
    (
      await context.request.get(`${api}/applications?search=Full%20Stack%20Evidence`, {
        headers: auth,
      })
    ).status(),
  ).toBe(200);
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Log out", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Log out", exact: true }).click();
  await expect(page).toHaveURL(/\/login/);
});

test("network failure displays an error instead of a misleading empty applications state", async ({
  page,
  context,
}) => {
  await context.request.post(`${api}/auth/login`, {
    data: { email: "phase-b@example.test", password: "Phase-B-test-password-123!" },
  });
  await page.route("**/api/v1/applications?*", (route) => route.abort("failed"));
  await page.goto("/applications");
  await expect(page.getByRole("heading", { name: "Applications are unavailable" })).toBeVisible();
  await expect(page.getByText("No applications yet", { exact: true })).toHaveCount(0);
});
