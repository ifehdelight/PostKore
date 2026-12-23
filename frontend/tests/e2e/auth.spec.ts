import { expect, test, type Page } from "@playwright/test";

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

test.describe("auth screens (UI wired to real API, email/Google need env)", () => {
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
      page.getByRole("link", { name: "Continue with Google" }),
    ).toBeVisible();
    await expect(page.getByText("OR", { exact: true })).toBeVisible();

    const positions: Record<string, number> = {};
    positions.heading = await docTop(page, "Create account");
    positions.switchLine = await page
      .getByText(/Already have an account\?/)
      .evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    positions.google = await page
      .getByRole("link", { name: "Continue with Google" })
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

  test("username availability: reserved, format, taken (case-insensitive), available without layout jump", async ({
    page,
  }) => {
    await page.goto("/signup");
    const username = page.getByLabel("Username", { exact: true });
    const email = page.getByLabel("Email", { exact: true });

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

    // Let the card entrance animation fully settle before measuring layout.
    await page.waitForTimeout(800);
    const emailTopBefore = await email.evaluate(
      (el) => el.getBoundingClientRect().top + window.scrollY,
    );
    await username.fill("Alice_22");
    await expect(page.getByText("Available", { exact: true })).toBeVisible();
    await page.waitForTimeout(400);
    const emailTopAfter = await email.evaluate(
      (el) => el.getBoundingClientRect().top + window.scrollY,
    );
    expect(Math.abs(emailTopAfter - emailTopBefore)).toBeLessThanOrEqual(1);

    // Case-insensitive duplicate: create alice_22 via the API, then recheck.
    const created = await page.request.post("/api/auth/signup", {
      data: {
        username: "alice_22",
        email: `alice22-${UNIQUE_SUFFIX}@example.com`,
        password: "Password1!",
        termsAccepted: true,
      },
    });
    expect(created.ok()).toBe(true);

    await username.fill("ALICE_22");
    await expect(
      page.getByText("That username is already taken."),
    ).toBeVisible();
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

  test("full signup flow lands on app home signed in, logout returns signed out", async ({
    page,
  }) => {
    await page.goto("/signup");
    const username = `test_${UNIQUE_SUFFIX}`;
    await page
      .getByLabel("Username", { exact: true })
      .fill(username);
    await expect(page.getByText("Available", { exact: true })).toBeVisible();
    await page
      .getByLabel("Email", { exact: true })
      .fill(`e2e${UNIQUE_SUFFIX}@example.com`);
    await page.getByLabel("Password", { exact: true }).fill("Password1!");
    await page.getByLabel(/I agree to the Terms of Service/).check();
    await page.getByRole("button", { name: "Continue", exact: true }).click();

    // /dashboard is a redirect shim to the authenticated homepage.
    await page.waitForURL("**/app/home");
    await expect(
      page.getByRole("heading", {
        name: new RegExp(
          `(Good morning|Good afternoon|Good evening|Hey there), ${username}`,
        ),
      }),
    ).toBeVisible();
    await expect(
      page.locator("aside").getByText(`@${username}`),
    ).toBeVisible();

    await page.locator("aside").getByRole("button", { name: "Log out" }).click();
    await page.waitForURL("**/");
    await expect(
      page.locator("header").getByRole("link", { name: "Sign up" }),
    ).toBeVisible();
  });

  test("login accepts username, and external next values fall back to dashboard", async ({
    page,
  }) => {
    const username = `login_${UNIQUE_SUFFIX}`;
    const created = await page.request.post("/api/auth/signup", {
      data: {
        username,
        email: `login${UNIQUE_SUFFIX}@example.com`,
        password: "Password1!",
        termsAccepted: true,
      },
    });
    expect(created.ok()).toBe(true);

    await page.goto("/login?next=https://evil.example");
    await page
      .getByLabel("Email or username", { exact: true })
      .fill(username);
    await page.getByLabel("Password", { exact: true }).fill("Password1!");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await page.waitForURL("**/app/home");
    expect(new URL(page.url()).hostname).not.toBe("evil.example");

    await page.locator("aside").getByRole("button", { name: "Log out" }).click();
    await page.waitForURL("**/");

    await page.goto("/login?next=//evil.example");
    await page
      .getByLabel("Email or username", { exact: true })
      .fill(username);
    await page.getByLabel("Password", { exact: true }).fill("Password1!");
    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await page.waitForURL("**/app/home");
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

  test("reset password without a token shows the expired fallback", async ({
    page,
  }) => {
    await page.goto("/reset-password");
    await expect(
      page.getByText("This link has expired or is no longer valid."),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Request a new link" }),
    ).toHaveAttribute("href", "/forgot-password");
  });

  test("google start redirects with PKCE when configured, or a safe login error when not", async ({
    page,
  }) => {
    await page.goto("/api/auth/google/start?from=signup&plan=creator&next=/dashboard");
    const url = new URL(page.url());
    if (process.env.GOOGLE_CLIENT_ID) {
      expect(url.hostname).toBe("accounts.google.com");
      expect(url.searchParams.get("code_challenge")).toBeTruthy();
      expect(url.searchParams.get("code_challenge_method")).toBe("S256");
      expect(url.searchParams.get("state")).toBeTruthy();
      expect(url.searchParams.get("nonce")).toBeTruthy();
      expect(url.searchParams.get("scope")).toBe("openid email profile");
    } else {
      expect(url.pathname).toBe("/signup");
      expect(url.searchParams.get("error")).toBe("oauth_not_configured");
    }
  });

  test("protected routes redirect signed-out visitors to login with next", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    expect(new URL(page.url()).pathname).toBe("/login");
    expect(new URL(page.url()).searchParams.get("next")).toBe("/dashboard");

    await page.goto("/onboarding/username");
    expect(new URL(page.url()).pathname).toBe("/login");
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

  test("auth page works in dark mode without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // Dark mode is set from the landing toggle (auth header has none);
    // the stored preference must carry over to auth routes.
    await page.goto("/");
    await page
      .locator("header")
      .getByRole("button", { name: "Switch to dark theme" })
      .click();
    await page.goto("/signup");
    await expect(page.locator("header")).toContainText("PostKore");
    await expect
      .poll(() => page.evaluate(() => document.documentElement.className))
      .toContain("dark");
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
    await page.screenshot({
      path: "test-results/verify/auth-signup-dark-390.png",
    });
  });
});
