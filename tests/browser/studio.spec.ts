import { test, expect, type Page } from "@playwright/test";
async function signup(p: Page, name: string) {
  await p.goto("/signup");
  await p.getByLabel("Display name").fill(name);
  await p.getByLabel("Email", { exact: true }).fill(name + "@example.test");
  await p.getByLabel("Password").fill("test-passphrase-01234");
  await p.getByRole("button", { name: "Create account" }).click();
  await expect(
    p.getByRole("heading", { name: "Welcome, " + name + "." }),
  ).toBeVisible();
}
test("landing, demo editing and mobile layout", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Code alone. Build together." }),
  ).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/landing.png" });
  await page.getByRole("button", { name: "Edit file" }).click();
  await page.getByLabel("Demo code").fill("demo edit");
  await page.getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByText("demo edit", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByText("Get started")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("two real browsers edit, chat, reconnect and recover a checkpoint", async ({
  browser,
}) => {
  const ca = await browser.newContext(),
    cb = await browser.newContext();
  const a = await ca.newPage(),
    b = await cb.newPage();
  await signup(a, "Ada");
  await signup(b, "Lin");
  await a.getByRole("button", { name: "New project", exact: true }).click();
  await a.getByLabel("Project name").fill("Signal studio");
  await a.getByLabel("Starter template").selectOption("JavaScript");
  await a.getByRole("button", { name: "Create project" }).click();
  await expect(a.getByText("All changes saved")).toBeVisible();
  await a.getByRole("button", { name: "Invite", exact: true }).click();
  await a.getByRole("button", { name: "Generate invitation" }).click();
  const url = await a.getByLabel("Shareable invitation").inputValue();
  await a.getByRole("button", { name: "Close dialog" }).click();
  await b.goto(url);
  await b.getByText("Accept invitation").click();
  await expect(b.getByText("All changes saved")).toBeVisible();
  const type = (p: Page, t: string) =>
    p
      .locator(".monaco-editor textarea")
      .first()
      .focus()
      .then(() => p.keyboard.press("Control+Home"))
      .then(() => p.keyboard.insertText(t));
  await Promise.all([type(a, "A-start "), type(b, "B-start ")]);
  for (const p of [a, b])
    await expect(p.locator(".view-lines")).toContainText("A-start");
  for (const p of [a, b])
    await expect(p.locator(".view-lines")).toContainText("B-start");
  await a.getByLabel("Room message").fill("Ready for review");
  await a.getByTitle("Send message").click();
  await expect(b.getByText("Ready for review")).toBeVisible();
  await expect(a.getByText("All changes saved")).toBeVisible();
  await a
    .getByRole("button", { name: "Checkpoints", exact: true })
    .last()
    .click();
  await a.getByLabel("Checkpoint name").fill("Baseline");
  await a.getByRole("button", { name: "Save", exact: true }).click();
  await expect(a.getByText("Checkpoint saved.")).toBeVisible();
  await a.getByRole("button", { name: "Close dialog" }).click();
  await cb.setOffline(true);
  await expect(b.getByText(/Offline · changes/)).toBeVisible();
  await type(b, "offline-edit ");
  await cb.setOffline(false);
  await expect(a.locator(".view-lines")).toContainText("offline-edit", {
    timeout: 15000,
  });
  await a
    .getByRole("button", { name: "Checkpoints", exact: true })
    .last()
    .click();
  await a.getByRole("button", { name: "Restore selected checkpoint" }).click();
  await expect(a.getByText(/Restored. A recovery/)).toBeVisible();
  await a.getByRole("button", { name: "Close dialog" }).click();
  await expect(b.locator(".view-lines")).not.toContainText("offline-edit");
  await a.screenshot({ path: "docs/screenshots/studio.png" });
  await a.getByTitle("New file", { exact: true }).click();
  await a.getByLabel("Relative path").fill("src/helper.py");
  await a.getByRole("button", { name: "Create", exact: true }).click();
  await expect(
    a.getByText("src/helper.py", { exact: false }).first(),
  ).toBeVisible();
  await ca.close();
  await cb.close();
});
test("web project preview, challenge catalog, private snippets and board controls", async ({
  page,
}) => {
  await signup(page, "StudioTester");
  await page.getByRole("button", { name: "New project", exact: true }).click();
  await page.getByLabel("Project name").fill("Web lab");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByText("All changes saved")).toBeVisible();
  await page.getByTitle("Web preview", { exact: true }).click();
  await expect(
    page
      .frameLocator("iframe")
      .getByRole("heading", { name: "Hello, together." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByTitle("Practice arena").click();
  await expect(
    page.getByRole("heading", { name: "Quiet streak" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByTitle("Snippet library").click();
  await page.getByLabel("Snippet title").fill("Greeting");
  await page.getByText("Save file", { exact: true }).click();
  await expect(page.getByText("Greeting · html")).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await page.getByTitle("Whiteboard", { exact: true }).click();
  const board = page.getByLabel("Shared drawing board");
  const box = await board.boundingBox();
  if (!box) throw Error("Board is hidden");
  await page.mouse.move(box.x + 12, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x + 48, box.y + 45, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByText("Undo my last stroke")).toBeEnabled();
  await page.getByText("Undo my last stroke").click();
  await expect(page.getByText("Undo my last stroke")).toBeDisabled();
});
