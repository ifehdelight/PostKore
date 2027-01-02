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

test.describe("library polish (4-column tabs, search, day-one card)", () => {
  test.beforeAll(() => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
  });
  test("all four tabs fit at 360px with no horizontal scrollbar", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await loginAndEnterApp(page);
    await page.goto("/app/library");
    await expect(page.getByRole("tab", { name: /Waiting/ })).toBeVisible({
      timeout: 60_000,
    });
    for (const label of ["Waiting", "Drafts", "Approved", "Scheduled"]) {
      await expect(page.getByRole("tab", { name: new RegExp(label) })).toBeVisible();
    }
    await expect(page.getByText(/saved/, { exact: false }).first()).toBeVisible();
    await expectNoOverflow(page, "library 360 empty");
  });

  test("day-one empty state and Start by workflow rows route correctly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/library?tab=drafts");
    await expect(page.getByText(/saved/, { exact: false }).first()).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.getByText("Start by workflow", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Create for me/ }),
    ).toHaveAttribute("href", "/app/create?workflow=create_for_me");
    await expect(
      page.getByRole("link", { name: /Help me write/ }),
    ).toHaveAttribute("href", "/app/create?workflow=help_me_write");
    await expect(
      page.getByRole("link", { name: /Work with my ideas/ }),
    ).toHaveAttribute("href", "/app/create?workflow=work_with_ideas");
    await page.getByRole("link", { name: /Help me write/ }).click();
    await page.waitForURL("**/app/create?workflow=help_me_write");
    await expect(page.getByLabel("Your draft", { exact: true })).toBeVisible();
  });

  test("search yields clear-filters state separate from empty tab", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await loginAndEnterApp(page);
    await page.goto("/app/library?tab=pending");
    await expect(page.getByRole("tab", { name: /Waiting/ })).toBeVisible({
      timeout: 60_000,
    });
    await page.getByPlaceholder("Search posts or notes...").fill("zzz-no-match");
    await expect(page.getByText("No matches", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Clear filters", exact: true }).click();
    await expect(page.getByText(/waiting/, { exact: false }).first()).toBeVisible();
    await expectNoOverflow(page, "library search 360");
  });
});
