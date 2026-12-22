import { expect, test } from "@playwright/test";

test.describe("auth screens (UI only, backend not connected)", () => {
  test("login page renders fields and validates inline", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto("/login");
    expect(response?.ok()).toBe(true);

    await expect(
      page.getByRole("heading", { name: "Log in", exact: true }),
    ).toBeVisible();
    await expect(page.getByLabel("Email", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Forgot password?" }),
    ).toHaveAttribute("href", "/forgot-password");
    await expect(page.getByRole("link", { name: "Sign up" })).toHaveAttribute(
      "href",
      "/signup",
    );

    await page.screenshot({ path: "test-results/verify/auth-login-390.png" });

    await page.getByRole("button", { name: "Log in", exact: true }).click();
    await expect(page.getByText("Enter your email.")).toBeVisible();
    await expect(page.getByText("Enter your password.")).toBeVisible();
  });

  test("password visibility toggle works", async ({ page }) => {
    await page.goto("/login");
    const password = page.getByLabel("Password", { exact: true });
    await password.fill("secret123");
    await expect(password).toHaveAttribute("type", "password");

    await page.getByRole("button", { name: "Show password" }).click();
    await expect(password).toHaveAttribute("type", "text");

    await page.getByRole("button", { name: "Hide password" }).click();
    await expect(password).toHaveAttribute("type", "password");
  });

  test("valid login submit shows the honest not-connected error, no fake success", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.getByLabel("Email", { exact: true }).fill("you@example.com");
    await page.getByLabel("Password", { exact: true }).fill("secret123");
    await page.getByRole("button", { name: "Log in", exact: true }).click();

    await expect(page.getByRole("alert")).toContainText("not connected");
    expect(new URL(page.url()).pathname).toBe("/login");
  });

  test("signup validates password length, confirmation, and terms", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto("/signup?plan=creator");
    expect(response?.ok()).toBe(true);

    await expect(
      page.getByRole("heading", { name: "Sign up", exact: true }),
    ).toBeVisible();
    await page.screenshot({ path: "test-results/verify/auth-signup-390.png" });

    await page.getByLabel("Email", { exact: true }).fill("you@example.com");
    await page.getByLabel("Password", { exact: true }).fill("short");
    await page
      .getByLabel("Confirm password", { exact: true })
      .fill("different");
    await page
      .getByRole("button", { name: "Create account" })
      .click();
    await expect(page.getByText("Use at least 8 characters.")).toBeVisible();
    await expect(page.getByText("Passwords do not match.")).toBeVisible();
    await expect(
      page.getByText("Please agree to the terms and privacy policy to continue."),
    ).toBeVisible();

    await page.getByLabel("Password", { exact: true }).fill("longenough1");
    await page
      .getByLabel("Confirm password", { exact: true })
      .fill("longenough1");
    await page.getByLabel(/I agree to the Terms of Service/).check();
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.getByRole("alert")).toContainText("not connected");
    expect(new URL(page.url()).pathname).toBe("/signup");
  });
});
