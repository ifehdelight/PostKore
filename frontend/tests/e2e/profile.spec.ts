import { expect, test } from "@playwright/test";
import {
  HAS_TEST_USER,
  TEST_USER_GATE_MESSAGE,
  loginAndEnterApp,
} from "./support";

async function expectNoOverflow(page: import("@playwright/test").Page, label: string) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    overflow.scrollWidth,
    `${label}: ${overflow.scrollWidth} <= ${overflow.innerWidth}`,
  ).toBeLessThanOrEqual(overflow.innerWidth);
}

const ROW_NAMES = [
  "Instagram Pro",
  "Facebook Pages",
  "Google Drive",
  "LinkedIn",
  "Threads",
  "GitHub",
  "GitLab",
] as const;

test.describe("profile polish (grouped lists, no truncation)", () => {
  test.beforeAll(() => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
  });
  test("360px: hero, jump pills, account card and untruncated rows", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await loginAndEnterApp(page);
    await page.goto("/app/profile");
    await expect(
      page.getByRole("heading", { name: "Profile", exact: true }),
    ).toBeVisible();
    await expect(page.getByText(/Signed in as/, { exact: false })).toBeVisible();
    await expect(page.getByText("Workspace preview", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Sign up", exact: true })).toHaveCount(0);
    for (const label of ["Persona", "Brand", "Socials", "Sources"]) {
      await expect(page.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByText("0 of 5 linked", { exact: true })).toBeVisible();
    await expect(page.getByText("0 of 3 linked", { exact: true })).toBeVisible();

    for (const name of ROW_NAMES) {
      const el = page
        .locator("#socials, #sources")
        .getByText(name, { exact: true })
        .first();
      await el.scrollIntoViewIfNeeded();
      await expect(el).toBeVisible();
      const truncated = await el.evaluate((node) => node.scrollWidth > node.clientWidth + 1);
      expect(truncated, `${name} should not be truncated`).toBe(false);
    }
    await expectNoOverflow(page, "profile 360");
  });

  test("jump pills land on anchors and categories accordion works", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/profile");
    await page.getByRole("link", { name: "Persona", exact: true }).click();
    await expect(page.getByRole("heading", { name: "AI Persona" })).toBeInViewport();
    await page.getByRole("link", { name: "Sources", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Developer & media sources" }),
    ).toBeInViewport();

    await page.getByRole("link", { name: "Persona", exact: true }).click();
    await expect(page.getByText("No saved memories yet", { exact: false })).toBeVisible();
    const accordion = page.locator("#brand details").first();
    await expect(accordion).not.toHaveAttribute("open", "");
    await page
      .locator("#brand summary")
      .filter({ hasText: "Brand identity" })
      .first()
      .click();
    await expect(accordion).toHaveAttribute("open", "");
    await expect(page.getByLabel("Brand name", { exact: true })).toBeVisible();
    await expectNoOverflow(page, "profile anchors 390");
  });

  test("connect buttons open the honest connection details sheet", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/profile#socials");
    await page.getByRole("button", { name: "Connect", exact: true }).first().click();
    const dialog = page.getByRole("dialog", { name: "Connection details" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("None connected yet");
    await expect(dialog).toContainText("None granted yet");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expectNoOverflow(page, "profile dialog 390");
  });
});
