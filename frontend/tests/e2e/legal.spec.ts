import { expect, test } from "@playwright/test";
import {
  HAS_TEST_USER,
  TEST_USER_GATE_MESSAGE,
  loginAndEnterApp,
} from "./support";

const LEGAL_ROUTES = [
  { href: "/terms", title: /Terms of Service/ },
  { href: "/privacy", title: /Privacy Policy/ },
  { href: "/cookies", title: /Cookie Policy/ },
  { href: "/ai-policy", title: /AI & Data Policy/ },
  { href: "/acceptable-use", title: /Acceptable Use Policy/ },
  { href: "/data-deletion", title: /Data & Account Deletion/ },
  { href: "/security", title: /^Security$/ },
] as const;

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

test.describe("legal pages and default hero headline", () => {
  test("hero headline returns to its original three-line layout", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 320, height: 700 },
      { width: 360, height: 800 },
      { width: 390, height: 844 },
      { width: 412, height: 915 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/");
      const heading = page.locator("#hero-heading");
      await page.evaluate(() => document.fonts.ready);
      await expect(heading).toBeVisible();
      const metrics = await heading.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = Array.from(range.getClientRects());
        return {
          lineCount: new Set(
            rects.map((r) => Math.round(r.top / Math.max(r.height, 1))),
          ).size,
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          text: el.textContent?.replace(/\s+/g, " ").trim() ?? "",
          className: el.className,
          fontSize: getComputedStyle(el).fontSize,
        };
      });
      expect(metrics.text).toBe("Write once.Sound like you, everywhere.");
      expect(metrics.className).toContain("max-w-[16ch]");
      expect(metrics.className).toContain("text-4xl");
      expect(metrics.className).toContain("lg:max-w-[14ch]");
      expect(metrics.className).toContain("lg:text-6xl");
      expect(metrics.lineCount, `lines at ${viewport.width}`).toBeGreaterThanOrEqual(3);
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
      await expectNoOverflow(page, `hero ${viewport.width}`);
    }
  });

  test("every legal route renders with switcher and no fake contact details", async ({
    page,
  }) => {
    for (const route of LEGAL_ROUTES) {
      const response = await page.goto(route.href);
      expect(response?.ok(), route.href).toBe(true);
      await expect(
        page.getByRole("heading", { name: route.title }),
      ).toBeVisible();
      await expect(page.getByText("Last updated: December 27, 2026")).toBeVisible();
      await expect(page.getByText(/Contact email to be added/)).toBeVisible();
      const body = await page.locator("body").innerText();
      expect(body).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
      expect(body).not.toContain("—");
      expect(body).not.toContain("–");
    }
    await expectNoOverflow(page, "legal routes");
  });

  test("footer trust links wire to real legal routes", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    for (const route of LEGAL_ROUTES) {
      await expect(
        footer.locator(`a[href="${route.href}"]`).first(),
      ).toHaveCount(1);
    }
    await footer.locator('a[href="/terms"]').first().click();
    await page.waitForURL("**/terms");
    await expect(
      page.getByRole("heading", { name: "Terms of Service" }),
    ).toBeVisible();
  });

  test("signup terms checkbox links to terms and privacy", async ({ page }) => {
    await page.goto("/signup");
    await expect(
      page.getByRole("link", { name: "Terms of Service", exact: true }),
    ).toHaveAttribute("href", "/terms");
    await expect(
      page.getByRole("link", { name: "Privacy Policy", exact: true }),
    ).toHaveAttribute("href", "/privacy");
  });

  test("settings legal card links to every policy", async ({ page }) => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
    await loginAndEnterApp(page);
    await page.goto("/app/settings");
    await expect(page.getByText("Legal & policies", { exact: true })).toBeVisible();
    for (const route of LEGAL_ROUTES) {
      await expect(
        page.locator(`a[href="${route.href}"]`).first(),
      ).toHaveCount(1);
    }
    await expectNoOverflow(page, "settings legal");
  });
});
