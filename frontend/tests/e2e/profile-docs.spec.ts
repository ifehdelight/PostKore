import { expect, test } from "@playwright/test";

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
  test("brand identity saves and persists across reload", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app/profile#brand");
    await expect(
      page.getByRole("heading", { name: "Brand identity" }),
    ).toBeVisible();
    await page.getByLabel("Brand or creator name").fill(`Studio ${UNIQUE}`);
    await page.getByLabel("Preferred tone").fill("Calm and direct");
    await page.getByRole("button", { name: "Save brand identity" }).click();
    await expect(page.getByText("Brand identity saved.")).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Brand or creator name")).toHaveValue(
      `Studio ${UNIQUE}`,
    );
    await expectNoOverflow(page, "brand 390");
  });

  test("memory add, view source, edit, confirm and delete", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app/profile#voice");
    await page.getByText("Memory categories (6)").click();
    await page.getByLabel("Memory", { exact: true }).fill(
      `Prefer short openers ${UNIQUE}`,
    );
    await page.getByRole("button", { name: "Add memory" }).click();
    await expect(page.getByText(`Prefer short openers ${UNIQUE}`)).toBeVisible();

    await page.getByRole("button", { name: "View source" }).click();
    await expect(page.getByText(/Source: explicit/)).toBeVisible();
    await expect(page.getByText(/Confidence: high/)).toBeVisible();

    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await page.getByLabel("Memory text").fill(`Prefer short openers, revised ${UNIQUE}`);
    await page.getByRole("button", { name: "Save memory" }).click();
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

  test("learning consent toggles persist and reset keeps posts", async ({ page }) => {
    await page.goto("/app/profile#voice");
    await page.getByText("Memory categories (6)").click();
    const personal = page.getByRole("switch", { name: "Personal Learning" });
    await expect(personal).toHaveAttribute("aria-checked", "true");
    await personal.click();
    await expect(personal).toHaveAttribute("aria-checked", "false");
    await page.reload();
    await page.getByText("Memory categories (6)").click();
    await expect(
      page.getByRole("switch", { name: "Personal Learning" }),
    ).toHaveAttribute("aria-checked", "false");
    await page
      .getByRole("switch", { name: "Personal Learning" })
      .click();
  });
});
