import { expect, test } from "@playwright/test";
import {
  HAS_TEST_USER,
  TEST_USER_GATE_MESSAGE,
  loginAndEnterApp,
} from "./support";

const UNIQUE = Date.now().toString().slice(-6);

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

test.describe("create polish (single chrome, chips, media zone)", () => {
  test.beforeAll(() => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
  });
  test("single top header and single bottom bar on /app/create", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/create?workflow=help_me_write");
    await expect(page.getByRole("heading", { name: "Create", exact: true })).toBeVisible();
    await expect(page.getByText("PostKore", { exact: true }).first()).toBeHidden();
    await expect(page.getByRole("link", { name: "Create", exact: true })).toHaveCount(0);
    await expect(page.locator("[data-app-tabs]")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Save Draft", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /Schedule/ }).last()).toBeVisible();
    await expectNoOverflow(page, "create 390");
  });

  test("platform chips, workflow tabs, collapsed details and voice off state", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await loginAndEnterApp(page);
    await page.goto("/app/create?workflow=help_me_write");
    await expect(page.getByRole("button", { name: /Instagram Pro/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Business & Creator/ })).toHaveCount(0);
    await page.getByRole("button", { name: /Instagram Pro/ }).click();
    await expect(page.getByText(/Business or Creator account/)).toBeVisible();

    await expect(
      page.getByRole("button", { name: /Help me write/ }),
    ).toHaveAttribute("aria-pressed", "true");

    const details = page.locator("details");
    await expect(details).not.toHaveAttribute("open", "");
    await expect(page.getByText("Options (audience, tone, voice)")).toBeVisible();
    await page.getByText("Options (audience, tone, voice)").click();
    await expect(page.getByPlaceholder("Who is this post for?")).toBeVisible();
    const voiceToggle = page.getByRole("switch", { name: "Use Writing Voice" });
    await expect(voiceToggle).toHaveAttribute("aria-checked", "false");
    await expect(voiceToggle).toBeDisabled();
    await expectNoOverflow(page, "create 360 controls");
  });

  test("media upload zone and version view tabs are full width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/create?workflow=create_for_me");
    await expect(page.getByText("Media", { exact: true })).toBeVisible();
    await expect(page.getByText("Add photos or video", { exact: true })).toBeVisible();
    await expect(page.getByText("Tap to upload from your device", { exact: true })).toBeVisible();
    await expect(page.getByText("Browse", { exact: true })).toBeVisible();

    await page.getByLabel("Topic or idea", { exact: true }).fill(`Polish check ${UNIQUE}`);
    const xChip = page.getByRole("button", { name: /^X$/ }).first();
    await xChip.scrollIntoViewIfNeeded();
    await xChip.click();
    const versionsHeading = page.getByText("3. Review & approve versions", {
      exact: true,
    });
    await versionsHeading.scrollIntoViewIfNeeded();
    await expect(versionsHeading).toBeVisible();
    const previewTab = page.getByRole("button", { name: "preview", exact: true });
    await previewTab.scrollIntoViewIfNeeded();
    await expect(previewTab).toBeVisible();
    await previewTab.click();
    await expect(page.getByText(`Polish check ${UNIQUE}`).last()).toBeVisible();
    await expectNoOverflow(page, "create preview 390");
  });
});
