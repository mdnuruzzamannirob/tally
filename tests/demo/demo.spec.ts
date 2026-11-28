import { mkdir, writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const api = process.env.PHASE_B_API_URL!;
const out = process.env.TALLY_DEMO_ARTIFACTS!;
const origin = process.env.PHASE_B_WEB_ORIGIN!;
const csrf = { Origin: origin, "X-Requested-With": "XMLHttpRequest" };

test("walkthrough: dashboard, status, note, interview, export, mobile and reset", async ({
  page,
}) => {
  await mkdir(out, { recursive: true });
  const start = Date.now();
  const cues: { start: number; end: number; text: string }[] = [];
  let previous = 0;
  const caption = async (text: string) => {
    // Deliberate reading time for the showcase recording, not a synchronization wait.
    await page.waitForTimeout(5000);
    const end = (Date.now() - start) / 1000;
    cues.push({ start: previous, end, text });
    previous = end;
  };
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Try demo", exact: true })).toBeVisible();
  await page.screenshot({ path: `${out}/01-demo-entry.png`, fullPage: true });
  await page.getByRole("button", { name: "Try demo", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("link", { name: /Technical · Cedar Atlas/ })).toBeVisible();
  await page.screenshot({ path: `${out}/02-dashboard-desktop.png`, fullPage: true });
  await caption(
    "Start a private sample workspace. The dashboard summarizes fictional applications and upcoming interviews.",
  );
  const violations = (
    await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
  ).violations;
  await writeFile(`${out}/axe-desktop.json`, JSON.stringify(violations, null, 2));
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);
  await page.goto("/applications");
  await page.getByText("Cedar Atlas", { exact: true }).first().click();
  await expect(page).toHaveURL(/\/applications\/.+/);
  await page.getByRole("button", { name: "Change status", exact: true }).click();
  await page.getByRole("dialog").getByRole("combobox").click();
  await page.getByRole("option", { name: "Offer", exact: true }).click();
  await page.getByRole("button", { name: "Update status", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: /^Notes/ }).click();
  await page.getByRole("button", { name: "Add note", exact: true }).first().click();
  await page
    .getByRole("dialog")
    .getByRole("textbox")
    .fill("Prepare a database transaction example for the technical interview.");
  await page.getByRole("dialog").getByRole("button", { name: "Add note", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByText("Prepare a database transaction example for the technical interview."),
  ).toBeVisible();
  await page.screenshot({ path: `${out}/03-application-notes.png`, fullPage: true });
  await caption(
    "Open an application, change its status and save an interview preparation note. Changes persist through the API.",
  );
  await page.getByRole("button", { name: /^Interviews/ }).click();
  await expect(page.getByText(/· Riley Brook$/).first()).toBeVisible();
  await page.screenshot({ path: `${out}/04-interviews.png`, fullPage: true });
  await caption(
    "Review the completed phone screen and upcoming technical interview. All people and companies are fictional.",
  );
  await page.goto("/settings");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON", exact: true }).click();
  const file = await download;
  await file.saveAs(`${out}/fictional-workspace-export.json`);
  await page.screenshot({ path: `${out}/05-export.png`, fullPage: true });
  await caption(
    "Export the workspace as JSON. CSV export and JSON import are available in the same Data panel.",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/dashboard");
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(
    (
      await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
    ).violations.map(({ id }) => id),
  ).toEqual([]);
  await caption(
    "The same workflow is available on mobile with bottom navigation and no horizontal overflow.",
  );
  await page.screenshot({ path: `${out}/06-dashboard-mobile.png` });
  await page.getByRole("button", { name: "Reset sample data", exact: true }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Reset sample data", exact: true })
    .click();
  await expect(
    page.getByText("Your sample workspace has been restored.", { exact: true }),
  ).toBeVisible();
  await caption(
    "Restore your sample data at any time. Reset affects only this visitor; workspaces expire after 24 hours.",
  );
  const stamp = (seconds: number) =>
    new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23);
  await writeFile(
    `${out}/walkthrough.vtt`,
    "WEBVTT\n\n" +
      cues
        .map(
          (cue, index) => `${index + 1}\n${stamp(cue.start)} --> ${stamp(cue.end)}\n${cue.text}\n`,
        )
        .join("\n"),
  );
  await writeFile(`${out}/walkthrough-timeline.json`, JSON.stringify(cues, null, 2));
  const video = page.video();
  await page.close();
  await video?.saveAs(`${out}/walkthrough.webm`);
});

test("isolates visitors, blocks account takeover, preserves other visitor on reset and requires CSRF headers", async ({
  request,
}) => {
  expect((await request.post(`${api}/auth/demo`)).status()).toBe(403);
  const create = async () => {
    const reply = await request.post(`${api}/auth/demo`, { headers: csrf });
    expect(reply.status()).toBe(201);
    return (await reply.json()).data;
  };
  const a = await create();
  const b = await create();
  expect(a.user.id).not.toBe(b.user.id);
  const headersA = { ...csrf, Authorization: `Bearer ${a.accessToken}` };
  const headersB = { ...csrf, Authorization: `Bearer ${b.accessToken}` };
  const backupA = await (await request.get(`${api}/export/json`, { headers: headersA })).json();
  expect(backupA.applications).toHaveLength(8);
  const list = await (await request.get(`${api}/applications`, { headers: headersA })).json();
  const id = list.data[0].id;
  expect((await request.get(`${api}/applications/${id}`, { headers: headersB })).status()).toBe(
    404,
  );
  expect((await request.delete(`${api}/applications/${id}`, { headers: headersB })).status()).toBe(
    404,
  );
  for (const path of [
    "register",
    "login",
    "forgot-password",
    "reset-password",
    "resend-verification",
    "set-password",
  ]) {
    expect(
      (await request.post(`${api}/auth/${path}`, { headers: headersA, data: {} })).status(),
    ).toBe(403);
  }
  expect(
    (await request.patch(`${api}/auth/change-password`, { headers: headersA, data: {} })).status(),
  ).toBe(403);
  expect(
    (await request.post(`${api}/AUTH/FORGOT-PASSWORD/`, { headers: headersA, data: {} })).status(),
  ).toBe(403);
  expect((await request.get(`${api}/auth/google`, { headers: headersA })).status()).toBe(403);
  expect(
    (
      await request.patch(`${api}/users/me/profile`, {
        headers: headersA,
        data: { name: "Changed" },
      })
    ).status(),
  ).toBe(403);
  expect((await request.post(`${api}/auth/demo/reset`, { headers: csrf })).status()).toBe(401);
  const beforeB = await (await request.get(`${api}/export/json`, { headers: headersB })).json();
  expect((await request.post(`${api}/auth/demo/reset`, { headers: headersA })).status()).toBe(200);
  const afterB = await (await request.get(`${api}/export/json`, { headers: headersB })).json();
  expect(afterB.applications).toEqual(beforeB.applications);
  expect(afterB.tags).toEqual(beforeB.tags);
});
