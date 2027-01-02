import { expect, test } from "@playwright/test";
import {
  HAS_TEST_USER,
  TEST_USER_GATE_MESSAGE,
  loginAndEnterApp,
} from "./support";

const VIEWPORTS: Array<[string, { width: number; height: number }]> = [
  ["360x800", { width: 360, height: 800 }],
  ["390x844", { width: 390, height: 844 }],
  ["768x1024", { width: 768, height: 1024 }],
  ["1280x800", { width: 1280, height: 800 }],
];

async function expectNoOverflow(
  page: import("@playwright/test").Page,
  label: string,
) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    overflow.scrollWidth,
    `${label}: scrollWidth ${overflow.scrollWidth} <= innerWidth ${overflow.innerWidth}`,
  ).toBeLessThanOrEqual(overflow.innerWidth);
}

async function expectFlatCards(page: import("@playwright/test").Page) {
  const shadows = await page
    .locator("[data-app-card]")
    .evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).boxShadow),
    );
  expect(shadows.length).toBeGreaterThan(0);
  for (const shadow of shadows) {
    // Tailwind v4 shadow-none computes to transparent zero-offset layers;
    // that is still a flat card with no visible shadow.
    const isFlat =
      shadow === "none" ||
      shadow
        .replace(/rgba\(0, 0, 0, 0\) 0px 0px 0px 0px/g, "")
        .replace(/,/g, "")
        .trim() === "";
    expect(isFlat, `card box-shadow should be flat, got: ${shadow}`).toBe(true);
  }
}

test.describe("app homepage (authenticated shell)", () => {
  test.beforeAll(() => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
  });
  test("authenticated entry opens /app/home with no 404 and clean header", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    await page.goto("/signup");
    await expect(
      page.getByRole("link", { name: "Preview homepage", exact: true }),
    ).toHaveCount(0);

    await loginAndEnterApp(page);
    expect(new URL(page.url()).pathname).toBe("/app/home");

    // Greeting card: dynamic time-of-day heading (never hardcoded names),
    // short inline date, plain subtitle, and no stat tiles left.
    await expect(
      page.getByRole("heading", {
        name: /Hey there|Good morning|Good afternoon|Good evening/,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "Greeting" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Drop an idea for a post/ }),
    ).toHaveAttribute("href", "/app/create?workflow=create_for_me");
    await expect(
      page.getByText(
        /(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}/,
      ),
    ).toBeVisible();
    // Account strip and Quick start show honest day-one states.
    await expect(
      page.getByText("Link your socials", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Tap to connect", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Quick start", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Write a post", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("From a note or link", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("--", { exact: true })).toHaveCount(0);
    await expect(page.getByText(/waiting/, { exact: false }).first()).toBeVisible();
    // The avatar lives in the mobile header (hidden at desktop widths).
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(
      page
        .locator("header")
        .getByRole("link", { name: /Profile/ })
        .first(),
    ).toHaveAttribute("href", "/app/profile");
    await expect(page.getByText("Preview mode", { exact: true })).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "New draft", exact: true }),
    ).toHaveCount(0);
    await expect(page.getByText("Waiting", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Scheduled", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Connected", { exact: true })).toHaveCount(0);
    await expectFlatCards(page);

    // Header bar stays quiet: no Sign up, no theme toggle, no Preview pill.
    const header = page.locator("header");
    await expect(
      header.getByRole("link", { name: "Sign up", exact: true }),
    ).toHaveCount(0);
    await expect(
      header.getByRole("button", { name: /Switch to/ }),
    ).toHaveCount(0);
    await expect(header).not.toContainText("Preview");

    await expect(
      page.getByText("Waiting for your approval", { exact: true }),
    ).toBeVisible({ timeout: 60_000 });
    await expect(
      page.getByText("Drafts stay here until you review and approve them.", {
        exact: true,
      }).or(page.getByText(/View all/)),
    ).toBeVisible();
    await expect(
      page.getByText("GitHub, GitLab, Google Drive", { exact: true }),
    ).toBeVisible();

    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("\u2014");
    expect(bodyText).not.toContain("\u2013");

    await expectNoOverflow(page, "app home after login");
    expect(errors.filter((e) => !e.includes("404"))).toEqual([]);
  });

  test("approval action, calendar and platform sections are wired", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAndEnterApp(page);
    const response = await page.goto("/app/home");
    expect(response?.ok()).toBe(true);

    const startDraft = page.getByRole("link", {
      name: "Start a draft",
      exact: true,
    });
    await expect(startDraft).toBeVisible({ timeout: 60_000 });
    await expect(startDraft).toHaveAttribute("href", "/app/create?workflow=create_for_me");

    // Performance overview is gone; Up next and Voice & sources take over.
    await expect(
      page.getByText("Performance overview", { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByText("Up next", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(/scheduled/, { exact: false }).first(),
    ).toBeVisible();
    await expect(
      page.getByText("Voice & sources", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Writing voice", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Workspace sources", { exact: true }),
    ).toBeVisible();
    // Analytics day-one state: decorative chart, connect callout, live toggle.
    await expect(
      page.getByText("Analytics", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Connect an account to unlock your 7-day chart", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Link socials", exact: true }),
    ).toHaveAttribute("href", "/app/profile#socials");
    const range7 = page.getByRole("button", { name: "7D", exact: true });
    const range30 = page.getByRole("button", { name: "30D", exact: true });
    await expect(range7).toBeEnabled();
    await expect(range30).toBeEnabled();
    await expect(range7).toHaveAttribute("aria-pressed", "true");
    await range30.click();
    await expect(range30).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByText("Connect an account to unlock your 30-day chart", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByText("30-day preview", { exact: true })).toBeVisible();
    await range7.click();
    await expect(range7).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("7-day preview", { exact: true })).toBeVisible();
    await expectFlatCards(page);

    await startDraft.click();
    await page.waitForURL("**/app/create**");
    await expect(
      page.getByRole("heading", { name: "Create", exact: true }),
    ).toBeVisible();
    await expect(page.getByLabel("Topic or idea", { exact: true })).toBeVisible();
  });

  test("sidebar navigates on desktop and bottom tabs navigate on mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await loginAndEnterApp(page);
    await page.goto("/app/home");
    const sidebar = page.locator("aside");
    await expect(sidebar).toBeVisible();
    await expect(
      sidebar.getByRole("link", { name: "Calendar", exact: true }),
    ).toHaveAttribute("href", "/app/calendar");
    await sidebar.getByRole("link", { name: "Calendar", exact: true }).click();
    await page.waitForURL("**/app/calendar");
    await expect(
      page.getByRole("heading", { name: "Calendar", exact: true }),
    ).toBeVisible();
    await expect(
      sidebar
        .getByRole("link", { name: "Calendar", exact: true })
        .getAttribute("aria-current"),
    ).resolves.toBe("page");

    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/home");
    const tabs = page.locator("[data-app-tabs]");
    await expect(tabs).toBeVisible();
    await tabs.getByRole("link", { name: "Library", exact: true }).click();
    await page.waitForURL("**/app/library");
    await expect(
      page.getByRole("heading", { name: "Library", exact: true }),
    ).toBeVisible();
    await tabs.getByRole("link", { name: "Profile", exact: true }).click();
    await page.waitForURL("**/app/profile");
    await expect(
      page.getByRole("heading", { name: "Profile", exact: true }),
    ).toBeVisible();
  });

  test("keyboard focus lands on skip link then page actions", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAndEnterApp(page);
    await page.goto("/app/home");
    await page.keyboard.press("Tab");
    const skipped = await page.evaluate(
      () => document.activeElement?.textContent?.trim() ?? "",
    );
    expect(skipped).toContain("Skip to content");

    const startDraft = page.getByRole("link", {
      name: "Start a draft",
      exact: true,
    });
    await startDraft.focus();
    await expect(startDraft).toBeFocused();
  });

  for (const [label, viewport] of VIEWPORTS) {
    test(`no horizontal overflow at ${label} in light mode`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      const response = await page.goto("/app/home");
      expect(response?.ok()).toBe(true);
      await expect(
        page.getByText("Waiting for your approval", { exact: true }),
      ).toBeVisible();
      await expectNoOverflow(page, `light ${label}`);
    });
  }

  test("notification bell opens an honest empty panel and dismisses cleanly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await loginAndEnterApp(page);
    await page.goto("/app/home");

    const bell = page
      .locator("header")
      .getByRole("button", { name: "Notifications", exact: true });
    await expect(bell).toBeVisible();
    await expect(bell).toHaveAttribute("aria-expanded", "false");
    await expect(bell).toHaveAttribute("aria-haspopup", "dialog");

    await bell.click();
    const dialog = page.getByRole("dialog", { name: "Notifications" });
    await expect(dialog).toBeVisible();
    await expect(
      page.getByText("You are all caught up.", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Approval reminders and account updates will appear here.", {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Mark all read", exact: true }),
    ).toHaveCount(0);
    await expectNoOverflow(page, "notification panel open at 360");

    // Escape closes and returns focus to the bell.
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(bell).toBeFocused();

    // Outside click closes (the open panel covers the greeting area, so
    // click the approval heading further down the page).
    await bell.click();
    await expect(dialog).toBeVisible();
    await page
      .getByRole("heading", { name: "Waiting for your approval", exact: true })
      .click();
    await expect(dialog).toHaveCount(0);

    // Tapping the bell again toggles closed.
    await bell.click();
    await expect(dialog).toBeVisible();
    await bell.click();
    await expect(dialog).toHaveCount(0);
  });

  test("app header has no Sign up, theme toggle, or Preview pill at any width", async ({
    page,
  }) => {
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(viewport);
      await loginAndEnterApp(page);
      await page.goto("/app/home");
      await expect(page.locator("header")).toContainText("PostKore");
      await expect(
        page
          .locator("header")
          .getByRole("link", { name: "Sign up", exact: true }),
      ).toHaveCount(0);
      await expect(
        page
          .locator("header")
          .getByRole("button", { name: /Switch to (dark|light) theme/ }),
      ).toHaveCount(0);
      await expect(page.locator("header")).not.toContainText("Preview");
      await expect(page.getByText("Preview mode", { exact: true })).toHaveCount(
        0,
      );
    }
  });
});
