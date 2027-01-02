import { expect, type Page } from "@playwright/test";

export const HAS_TEST_USER = Boolean(
  process.env.TEST_USER_EMAIL && process.env.TEST_USER_PASSWORD,
);

/**
 * Signs in with the fixed Supabase staging test user and enters /app/home,
 * completing username onboarding when the profile has no handle yet.
 */
export async function loginAndEnterApp(page: Page) {
  const email = process.env.TEST_USER_EMAIL as string;
  const password = process.env.TEST_USER_PASSWORD as string;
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
  await expect(
    page.getByRole("link", { name: /Drop an idea for a post/ }),
  ).toBeVisible({ timeout: 60_000 });
}

export const TEST_USER_GATE_MESSAGE =
  "TEST_USER_EMAIL/TEST_USER_PASSWORD secrets not configured";
