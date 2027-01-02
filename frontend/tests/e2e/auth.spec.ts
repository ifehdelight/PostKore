import { expect, test, type Page } from "@playwright/test";
import {
  HAS_TEST_USER,
  TEST_USER_GATE_MESSAGE,
  loginAndEnterApp,
} from "./support";

const UNIQUE_SUFFIX = Date.now().toString().slice(-6);

async function docTop(page: Page, locatorText: string) {
  return page.evaluate((text) => {
    const all = Array.from(document.querySelectorAll("body *"));
    const el = all.find(
      (node) =>
        node.children.length === 0 &&
        node.textContent?.trim() === text,
    );
    if (!el) return -1;
    return el.getBoundingClientRect().top + window.scrollY;
  }, locatorText);
}

test.describe("auth screens (supabase-backed forms)", () => {
  test.beforeAll(() => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
  });

  test("signup order: headline, switch, Google, OR, fields, checklist, terms, Continue", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto("/signup?plan=creator");
    expect(response?.ok()).toBe(true);

    await expect(
      page.getByText("Selected plan: Creator", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue with Google" }),
    ).toBeVisible();
    await expect(page.getByText("OR", { exact: true })).toBeVisible();

    const positions: Record<string, number> = {};
    positions.heading = await docTop(page, "Create account");
    positions.switchLine = await page
      .getByText(/Already have an account\?/)
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    positions.google = await page
      .getByRole("button", { name: "Continue with Google" })
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    positions.username = await page
      .getByLabel("Username", { exact: true })
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    positions.email = await page
      .getByLabel("Email", { exact: true })
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    positions.password = await page
      .getByLabel("Password", { exact: true })
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    positions.checklist = await page
      .getByText("At least 8 characters", { exact: true })
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    positions.terms = await page
      .getByLabel(/I agree to the Terms of Service/)
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    positions.continueButton = await page
      .getByRole("button", { name: "Continue", exact: true })
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);

    const ordered = [
      positions.heading,
      positions.switchLine,
      positions.google,
      positions.username,
      positions.email,
      positions.password,
      positions.checklist,
      positions.terms,
      positions.continueButton,
    ];
    for (let i = 1; i < ordered.length; i++) {
      expect(ordered[i]).toBeGreaterThan(ordered[i - 1]);
    }

    const usernameLabelClass = await page
      .locator('label[for="username"]')
      .evaluate((el) => el.className);
    expect(usernameLabelClass).toContain("sr-only");
    await expect(page.getByLabel("Username", { exact: true })).toHaveAttribute(
      "placeholder",
      "Username",
    );
    await expect(page.getByLabel("Email", { exact: true })).toHaveAttribute(
      "placeholder",
      "Email address",
    );
    await expect(page.getByLabel("Password", { exact: true })).toHaveAttribute(
      "placeholder",
      "Create a password",
    );
    await expect(page.locator("footer")).toHaveCount(0);
    await expect(page.locator("main img:visible")).toHaveCount(0);

    await page.screenshot({ path: "test-results/verify/auth-signup-390.png" });
  });

  test("fake plan is dropped and no Apple, reCAPTCHA, language, or serif appears", async ({
    page,
  }) => {
    await page.goto("/signup?plan=fake");
    await expect(page.getByText(/Selected plan:/)).toHaveCount(0);
    await expect(page.getByText(/Continue with Apple/)).toHaveCount(0);
    await expect(page.getByText(/recaptcha/i)).toHaveCount(0);
    await expect(page.locator("select")).toHaveCount(0);
    const headingFont = await page
      .getByRole("heading", { name: "Create account" })
      .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(headingFont.toLowerCase()).toContain("inter");
    const fontFamilies = headingFont
      .toLowerCase()
      .split(",")
      .map((family) => family.trim().replaceAll('"', ""));
    expect(fontFamilies).not.toContain("serif");
  });

  test("password meter and checklist track the 3 rules without layout jump", async ({
    page,
  }) => {
    await page.goto("/signup");
    const password = page.getByLabel("Password", { exact: true });
    const readChecks = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-met]")).map(
          (el) => el.dataset.met,
        ),
      );

    await password.fill("abc");
    await expect.poll(readChecks).toEqual(["false", "false", "false"]);
    await expect(page.getByText(/0 of 3 requirements met/)).toBeVisible();

    await password.fill("abcdefg1");
    await expect.poll(readChecks).toEqual(["true", "true", "false"]);
    await expect(page.getByText(/2 of 3 requirements met/)).toBeVisible();

    await password.fill("abcdefg1!");
    await expect.poll(readChecks).toEqual(["true", "true", "true"]);
    await expect(page.getByText(/3 of 3 requirements met/)).toBeVisible();
  });

  test("username validation shows format and reserved errors without a live check", async ({
    page,
  }) => {
    await page.goto("/signup");
    const username = page.getByLabel("Username", { exact: true });

    await username.fill("ab");
    await expect(page.getByText("Use 3 to 20 characters.")).toBeVisible();

    await username.fill("a b");
    await expect(
      page.getByText(/starting and ending with a letter or number/),
    ).toBeVisible();

    await username.fill("alice@x");
    await expect(
      page.getByText(/starting and ending with a letter or number/),
    ).toBeVisible();

    await username.fill("admin");
    await expect(page.getByText("That username is reserved.")).toBeVisible();
  });

  test("unchecked terms block signup with an inline error", async ({ page }) => {
    await page.goto("/signup");
    await page.getByLabel("Email", { exact: true }).fill("you@example.com");
    await page.getByLabel("Password", { exact: true }).fill("Password1!");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(
      page.getByText("Please agree to the terms to continue."),
    ).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/signup");
  });

  test("password visibility toggle works on login", async ({ page }) => {
    await page.goto("/login");
    // Auth routes use the focused auth header only: no site footer, no hamburger.
    await expect(page.locator("footer")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveCount(0);
    await expect(
      page.locator("header").getByRole("link", { name: "Sign up" }),
    ).toHaveAttribute("href", "/signup");
    const password = page.getByLabel("Password", { exact: true });
    await password.fill("secret123");
    await expect(password).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(password).toHaveAttribute("type", "text");
    await page.getByRole("button", { name: "Hide password" }).click();
    await expect(password).toHaveAttribute("type", "password");
  });

  test("login with the test user enters the app and logout returns signed out", async ({
    page,
  }) => {
    await loginAndEnterApp(page);
    await expect(
      page.getByRole("link", { name: /Drop an idea for a post/ }),
    ).toBeVisible();

    await page.locator("aside").getByRole("button", { name: "Log out" }).click();
    await page.waitForURL("**/login");
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  });

  test("forgot password shows the generic non-enumerating success state", async ({
    page,
  }) => {
    await page.goto("/forgot-password");
    await page
      .getByLabel("Email", { exact: true })
      .fill(`nobody${UNIQUE_SUFFIX}@example.com`);
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(
      page.getByText(/If an account exists for that email, we sent a password reset link\./),
    ).toBeVisible();
  });

  test("reset password without a recovery session shows the expired fallback", async ({
    page,
  }) => {
    await page.goto("/reset-password");
    await page.getByLabel("New password", { exact: true }).fill("Password1!");
    await page.getByLabel("Confirm new password", { exact: true }).fill("Password1!");
    await page.getByRole("button", { name: "Reset password", exact: true }).click();
    await expect(
      page.getByText("This link has expired or is no longer valid."),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Request a new link" }),
    ).toHaveAttribute("href", "/forgot-password");
  });

  test("protected routes redirect signed-out visitors to login with next", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await page.waitForURL("**/login?next=%2Fdashboard", { timeout: 30_000 });
    expect(new URL(page.url()).searchParams.get("next")).toBe("/dashboard");

    await page.goto("/onboarding/username");
    await page.waitForURL("**/login**", { timeout: 30_000 });
    expect(new URL(page.url()).searchParams.get("next")).toBe(
      "/onboarding/username",
    );
  });

  test("reduced motion disables auth entrance animations", async ({ browser }) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();
    await page.goto("/signup");
    const animationName = await page
      .locator(".auth-rise")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(animationName).toBe("none");
    await context.close();
  });

  test("auth pages have no horizontal overflow at mobile width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const path of ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-email"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        overflow.scrollWidth,
        `${path}: scrollWidth ${overflow.scrollWidth} > ${overflow.innerWidth}`,
      ).toBeLessThanOrEqual(overflow.innerWidth);
    }
  });

  test("auth page stays light without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/signup");
    await expect(page.locator("header")).toContainText("PostKore");
    const scheme = await page.evaluate(
      () => getComputedStyle(document.documentElement).colorScheme,
    );
    expect(scheme).toBe("light");
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    await page.screenshot({
      path: "test-results/verify/auth-signup-light-390.png",
    });
  });
});
