import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const api = process.env.PHASE_B_API_URL!;

test("header search reaches the existing API search and shows matching applications", async ({
  context,
  page,
}) => {
  const login = await context.request.post(`${api}/auth/login`, {
    data: { email: "phase-b@example.test", password: "Phase-B-test-password-123!" },
  });
  expect(login.status()).toBe(200);
  const { data } = await login.json();
  const created = await context.request.post(`${api}/applications`, {
    headers: { Authorization: `Bearer ${data.accessToken}` },
    data: {
      company: "Acme & Co",
      role: "Frontend Engineer",
      nextFollowUpAt: new Date(Date.now() + 86_400_000).toISOString(),
    },
  });
  expect(created.status()).toBe(201);
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Open search" }).click();
  await page.getByRole("textbox", { name: "Search applications" }).fill(" Acme & Co ");
  const response = page.waitForResponse(
    (reply) =>
      new URL(reply.url()).pathname.endsWith("/applications") &&
      new URL(reply.url()).searchParams.get("search") === "Acme & Co",
  );
  await page.getByRole("textbox", { name: "Search applications" }).press("Enter");
  expect((await response).status()).toBe(200);
  await expect(page).toHaveURL(/\/applications\?search=Acme/);
  await expect(page.getByText("Acme & Co", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  const scan = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(scan.violations.map(({ id }) => id)).toEqual([]);
});

test("registration has no dead policy links or artificial consent gate", async ({ page }) => {
  await page.goto("/register");
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await expect(page.locator('a[href="#"]')).toHaveCount(0);
  await expect(page.getByRole("checkbox")).toHaveCount(0);
});
