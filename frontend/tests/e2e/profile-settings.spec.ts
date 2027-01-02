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

test.describe("profile alignment and settings route", () => {
  test.beforeAll(() => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
  });
  test("profile jump bar, settings button and sections at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await loginAndEnterApp(page);
    await page.goto("/app/profile");
    await expect(
      page.getByRole("link", { name: "Settings", exact: true }),
    ).toHaveAttribute("href", "/app/settings");
    for (const label of ["Persona", "Brand", "Socials", "Sources"]) {
      await expect(page.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByText("Social publishing accounts", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Developer & media sources", { exact: true }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Brand", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Brand identity" }),
    ).toBeInViewport();
    await expectNoOverflow(page, "profile aligned 360");
  });

  test("brand accordion persists resources and examples", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/profile#brand");
    await page.getByText(/Reference resources/).click();
    await page.getByLabel("Label", { exact: true }).fill(`Guidelines ${UNIQUE}`);
    await page.getByLabel("Link or note", { exact: true }).fill("Brand tone notes");
    await page.getByRole("button", { name: "Add resource" }).click();
    await expect(page.getByText(`Guidelines ${UNIQUE}`)).toBeVisible();

    await page.getByText(/Writing examples/).click();
    await page.getByLabel("Title", { exact: true }).fill(`Example ${UNIQUE}`);
    await page.getByLabel("Example text", { exact: true }).fill(
      "A sample post in the brand voice.",
    );
    await page.getByRole("button", { name: "Add example" }).click();
    await expect(page.getByText(`Example ${UNIQUE}`)).toBeVisible();

    await page.reload();
    await page.getByText(/Reference resources/).click();
    await expect(page.getByText(`Guidelines ${UNIQUE}`)).toBeVisible();
    await expectNoOverflow(page, "brand accordion 390");
  });

  test("connection details sheet is honest when disconnected", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/profile#socials");
    await page.getByRole("button", { name: "Connect", exact: true }).first().click();
    const dialog = page.getByRole("dialog", { name: "Connection details" });
    await expect(dialog).toBeVisible();
    await dialog.getByText("None connected yet").scrollIntoViewIfNeeded();
    await expect(dialog).toContainText("None granted yet");
    await expect(dialog).toContainText("No action required");
    await expect(
      dialog.getByRole("button", { name: /Disconnect unavailable/ }),
    ).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });

  test("settings consent syncs with profile persona", async ({ page }) => {
    await loginAndEnterApp(page);
    await page.goto("/app/settings#privacy");
    await expect(
      page.getByRole("heading", { name: "Privacy and learning consent" }),
    ).toBeVisible();
    const personal = page.getByRole("switch", { name: "Personal Learning" });
    const collective = page.getByRole("switch", { name: "Collective Learning" });
    await expect(personal).toHaveAttribute("aria-checked", "false");
    await expect(collective).toHaveAttribute("aria-checked", "false");
    await expect(page.getByText("Light mode only", { exact: true })).toBeVisible();

    await personal.click();
    await expect(personal).toHaveAttribute("aria-checked", "true");
    await expect(collective).toHaveAttribute("aria-checked", "false");

    await loginAndEnterApp(page);
    await page.goto("/app/profile#persona");
    await expect(
      page.getByRole("switch", { name: "Automatic Personal Learning" }),
    ).toHaveAttribute("aria-checked", "true");
    await page.getByRole("switch", { name: "Automatic Personal Learning" }).click();
    await expect(
      page.getByRole("switch", { name: "Automatic Personal Learning" }),
    ).toHaveAttribute("aria-checked", "false");
    await expectNoOverflow(page, "settings sync");
  });

  test("export workspace data downloads JSON", async ({ page }) => {
    await loginAndEnterApp(page);
    await page.goto("/app/profile#persona");
    await page.getByRole("button", { name: "Add memory" }).click();
    await page.getByLabel("Memory", { exact: true }).fill(
      `Export memory ${UNIQUE}`,
    );
    await page.getByRole("button", { name: "Save memory", exact: true }).click();

    await loginAndEnterApp(page);
    await page.goto("/app/settings");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export workspace data" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("postkore-workspace.json");
    const path = await download.path();
    expect(path).toBeTruthy();
  });
});
