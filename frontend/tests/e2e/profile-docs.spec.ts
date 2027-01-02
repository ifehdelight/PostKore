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

test.describe("profile docs features (brand, memories, consent)", () => {
  test.beforeAll(() => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
  });
  test("brand identity saves and persists across reload", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/profile#brand");
    await expect(
      page.getByRole("heading", { name: "Brand identity" }),
    ).toBeVisible({ timeout: 60_000 });
    await page
      .locator("#brand summary")
      .filter({ hasText: "Brand identity" })
      .first()
      .click();
    await page.getByLabel("Brand name", { exact: true }).fill(`Studio ${UNIQUE}`);
    await page.getByLabel("Positioning summary", { exact: true }).fill(
      "Calm software notes for builders.",
    );
    const brandSaved = page.waitForResponse(
      (response) =>
        response.url().includes("/brand-profile") &&
        response.request().method() === "PATCH",
    );
    await page.getByRole("button", { name: "Save", exact: true }).first().click();
    await brandSaved;
    await expect(page.getByText("Brand identity saved.").first()).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Profile", exact: true }),
    ).toBeVisible({ timeout: 60_000 });
    await page
      .locator("#brand summary")
      .filter({ hasText: "Brand identity" })
      .first()
      .click();
    await expect(page.getByLabel("Brand name", { exact: true })).toHaveValue(
      `Studio ${UNIQUE}`,
    );
    await expectNoOverflow(page, "brand 390");
  });

  test("memory add via sheet, edit and delete with source shown", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/profile#persona");
    await expect(page.getByRole("button", { name: "Add memory" })).toBeVisible({
      timeout: 60_000,
    });
    await page.getByRole("button", { name: "Add memory" }).click();
    await page.getByLabel("Memory", { exact: true }).fill(
      `Prefer short openers ${UNIQUE}`,
    );
    await page.getByRole("button", { name: "Save memory", exact: true }).click();
    await expect(
      page.getByText(`Prefer short openers ${UNIQUE}`, { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("user_added", { exact: true })).toBeVisible();
    await expect(page.getByText("Confirmed", { exact: true })).toBeVisible();

    await page
      .locator("#persona")
      .getByRole("button", { name: "Edit", exact: true })
      .click();
    await page.getByLabel("Memory text").fill(`Prefer short openers, revised ${UNIQUE}`);
    await page.getByRole("button", { name: "Save memory", exact: true }).click();
    await expect(
      page.getByText(`Prefer short openers, revised ${UNIQUE}`),
    ).toBeVisible();

    await page.getByRole("button", { name: "Delete memory" }).click();
    await page.getByRole("button", { name: "Confirm delete" }).click();
    await expect(
      page.getByText(`Prefer short openers, revised ${UNIQUE}`),
    ).toHaveCount(0);
    await expectNoOverflow(page, "memories 390");
  });

  test("personal learning toggle persists across profile and settings", async ({
    page,
  }) => {
    await loginAndEnterApp(page);
    await page.goto("/app/profile#persona");
    const label = page.getByRole("switch", {
      name: "Automatic Personal Learning",
    });
    await expect(label).toBeVisible({ timeout: 60_000 });
    await expect(label).toHaveAttribute("aria-checked", "false");
    await label.click();
    await expect(label).toHaveAttribute("aria-checked", "true");

    await loginAndEnterApp(page);
    await page.goto("/app/settings#privacy");
    await expect(
      page.getByRole("switch", { name: "Personal Learning" }),
    ).toHaveAttribute("aria-checked", "true");
    await page.reload();
    await expect(
      page.getByRole("switch", { name: "Personal Learning" }),
    ).toHaveAttribute("aria-checked", "true");
  });
});
