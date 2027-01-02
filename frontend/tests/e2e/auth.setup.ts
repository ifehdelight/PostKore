import { expect, test as setup } from "@playwright/test";

const AUTH_FILE = "tests/e2e/.auth/user.json";

/**
 * Logs in once with the fixed Supabase staging test user and persists the
 * browser storage state (Supabase session) for reuse by all app specs, so
 * each spec does not pay a full login plus token exchange.
 */
setup("authenticate test user", async ({ page }) => {
  const email = process.env.TEST_USER_EMAIL as string;
  const password = process.env.TEST_USER_PASSWORD as string;
  setup.skip(!email || !password, "TEST_USER secrets not configured");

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

  await page.context().storageState({ path: AUTH_FILE });
});
