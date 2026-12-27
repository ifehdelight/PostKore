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

test.describe("landing pricing and social previews (surgical fixes)", () => {
  test("duplicate pricing buttons removed, pricing section and footer link intact", async ({
    page,
  }) => {
    await page.goto("/");
    const body = await page.locator("body").innerText();
    expect(body).not.toContain("See pricing");
    expect(body).not.toContain("[X]");
    expect(body).not.toContain("TBD");
    expect(body).not.toContain("We built PostKore so every post starts");

    await expect(
      page.getByText("Multiple workspaces or brand personas", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Limited connected social platforms", { exact: true }),
    ).toBeVisible();

    const pricingSection = page.locator("#pricing");
    await expect(pricingSection).toBeVisible();
    const productPricing = page
      .locator("footer")
      .getByRole("link", { name: "Pricing", exact: true })
      .first();
    await expect(productPricing).toHaveAttribute("href", "/#pricing");
  });

  test("all five social previews are unique with synced schedule and calendar", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/");
    const cases = [
      { tab: "X", meta: "Post · Thread", needle: "One idea should not take five rewrites.", time: "8:30 AM", day: "MON" },
      { tab: "Instagram", meta: "Carousel · Pro", needle: "Swipe through how one rough note", time: "12:00 PM", day: "TUE" },
      { tab: "LinkedIn", meta: "Article · Feed", needle: "Most scheduling tools rush you straight to Publish.", time: "9:00 AM", day: "WED" },
      { tab: "Facebook", meta: "Page · Link post", needle: "PostKore: Write once, adapt clearly", time: "5:30 PM", day: "THU" },
      { tab: "Threads", meta: "Thread · Replies", needle: "Hot take: auto-posting ruins half the fun", time: "11:00 AM", day: "FRI" },
    ] as const;

    for (const entry of cases) {
      await page
        .getByRole("button", { name: new RegExp(`^${entry.tab}`) })
        .first()
        .click();
      await expect(page.getByText(entry.needle, { exact: false }).first()).toBeVisible();
      await expect(page.getByText(entry.meta, { exact: true })).toBeVisible();
      await expect(
        page.getByText(new RegExp(`Approved · Scheduled`)).first(),
      ).toBeVisible();
      await expect(
        page.locator("body").getByText(entry.time, { exact: true }).first(),
      ).toBeVisible();
    }
    await expectNoOverflow(page, "social previews 360");
  });

  test("hero headline keeps its original three-line layout at desktop width", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const heading = page.getByRole("heading", { name: /Write once/ });
    const metrics = await heading.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = Array.from(range.getClientRects());
      return {
        lineCount: new Set(
          rects.map((r) => Math.round(r.top / Math.max(r.height, 1))),
        ).size,
        className: el.className,
      };
    });
    expect(metrics.className).toContain("lg:max-w-[14ch]");
    expect(metrics.className).toContain("lg:text-6xl");
    expect(metrics.lineCount).toBeGreaterThanOrEqual(3);
  });
});
