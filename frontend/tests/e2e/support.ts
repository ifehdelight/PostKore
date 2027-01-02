import { expect, type Page } from "@playwright/test";

export const HAS_TEST_USER = Boolean(
  process.env.TEST_USER_EMAIL && process.env.TEST_USER_PASSWORD,
);

/**
 * Enters /app/home. In CI the setup project already authenticated the
 * browser context (storage state), so this is just the wait. Locally it
 * performs the full login when no storage state exists.
 */
export async function loginAndEnterApp(page: Page) {
  const email = process.env.TEST_USER_EMAIL as string;
  const password = process.env.TEST_USER_PASSWORD as string;
  await page.goto("/app/home");
  const entered = await page
    .waitForURL("**/app/home", { timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  if (!entered) {
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await page.waitForURL(/\/app\/home|\/onboarding\/username/, {
      timeout: 30_000,
    });
    if (page.url().includes("/onboarding/username")) {
      const handle = `e2e${Date.now().toString(36).slice(-8)}`;
      await page.getByLabel("Username", { exact: true }).fill(handle);
      const terms = page.getByRole("checkbox").first();
      if (await terms.isVisible().catch(() => false)) {
        await terms.check();
      }
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    await page.waitForURL("**/app/home", { timeout: 60_000 });
  }
  await expect(
    page.getByRole("link", { name: /Drop an idea for a post/ }),
  ).toBeVisible({ timeout: 60_000 });
}

export const TEST_USER_GATE_MESSAGE =
  "TEST_USER_EMAIL/TEST_USER_PASSWORD secrets not configured";

/** Timestamp suffix unique per test run, for shared-workspace isolation. */
export const RUN_UNIQUE = Date.now().toString().slice(-6);
