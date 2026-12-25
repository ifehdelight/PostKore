import { expect, test } from "@playwright/test";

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

const ROW_NAMES = [
  "Instagram Pro",
  "Facebook Pages",
  "Google Drive",
  "LinkedIn",
  "Threads",
  "GitHub",
  "GitLab",
] as const;

test.describe("profile polish (grouped lists, no truncation)", () => {
  test("360px: hero, jump pills, account card and untruncated rows", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/app/profile");
    await expect(
      page.getByRole("heading", { name: "Profile", exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Workspace preview", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign up", exact: true })).toHaveAttribute(
      "href",
      "/signup",
    );
    for (const label of ["Socials", "Voice", "Sources"]) {
      await expect(page.getByRole("link", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByText("0 of 5 linked", { exact: true })).toBeVisible();
    await expect(page.getByText("0 of 3 linked", { exact: true })).toBeVisible();

    for (const name of ROW_NAMES) {
      const el = page.getByText(name, { exact: true }).first();
      await el.scrollIntoViewIfNeeded();
      await expect(el).toBeVisible();
      const truncated = await el.evaluate((node) => node.scrollWidth > node.clientWidth + 1);
      expect(truncated, `${name} should not be truncated`).toBe(false);
    }
    await expectNoOverflow(page, "profile 360");
  });

  test("jump pills land on anchors and memory categories start collapsed", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app/profile");
    await page.getByRole("link", { name: "Voice", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Writing voice" })).toBeInViewport();
    await page.getByRole("link", { name: "Sources", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Workspace sources" })).toBeInViewport();

    await page.getByRole("link", { name: "Voice", exact: true }).click();
    await expect(page.getByText("Memory categories (6)")).toBeVisible();
    const categories = page.locator("details").last();
    await expect(categories).not.toHaveAttribute("open", "");
    await page.getByText("Memory categories (6)").click();
    await expect(categories).toHaveAttribute("open", "");
    await expect(
      page.getByRole("list").getByText("Learned Behaviour", { exact: true }),
    ).toBeVisible();
    await expectNoOverflow(page, "profile anchors 390");
  });

  test("connect buttons open the honest setup dialog", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app/profile#socials");
    await page.getByRole("button", { name: "Connect", exact: true }).first().click();
    await expect(page.getByRole("dialog").first()).toBeVisible();
    await expect(page.getByText(/is not connected in this build yet/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog").first()).toHaveCount(0);
    await expectNoOverflow(page, "profile dialog 390");
  });
});
