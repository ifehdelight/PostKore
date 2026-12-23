import { expect, test, type Page } from "@playwright/test";

const VIEWPORTS = {
  mobileSmall: { width: 360, height: 800 },
  mobileStandard: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 800 },
} as const;

async function shot(page: Page, name: string) {
  await page.screenshot({ path: `test-results/verify/${name}.png` });
}

async function scrollToDeckProgress(page: Page, fraction: number) {
  await page.evaluate((value: number) => {
    const track = document.querySelector(
      "[data-whot-track]",
    ) as HTMLElement | null;
    if (!track) return;
    const scrollable = track.offsetHeight - window.innerHeight;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: trackTop + value * scrollable,
      behavior: "instant" as ScrollBehavior,
    });
  }, fraction);
  // Deck motion is dampened (chases scroll), give it time to settle.
  await page.waitForTimeout(900);
}

function boxesOverlap(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number },
) {
  return !(
    a.x + a.width <= b.x ||
    b.x + b.width <= a.x ||
    a.y + a.height <= b.y ||
    b.y + b.height <= a.y
  );
}

test.describe("console, hydration, network and images", () => {
  test("no console errors, page errors, failed requests, or broken images", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedResponses: string[] = [];

    page.on("console", (message) => {
      const text = message.text();
      if (
        message.type() === "error" ||
        /hydration|mismatch|did not match|Minified React error/i.test(text)
      ) {
        consoleErrors.push(text);
      }
    });
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    page.on("response", (response) => {
      const type = response.request().resourceType();
      if (
        response.status() >= 400 &&
        ["document", "script", "stylesheet", "image", "font"].includes(type)
      ) {
        failedResponses.push(`${response.status()} ${response.url()}`);
      }
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // Scroll through the page so lazy-loaded images below the fold load.
    await page.evaluate(async () => {
      await new Promise<void>((resolve) => {
        let y = 0;
        const timer = setInterval(() => {
          y += 600;
          window.scrollTo(0, y);
          if (y >= document.documentElement.scrollHeight) {
            clearInterval(timer);
            resolve();
          }
        }, 120);
      });
    });
    await page.waitForTimeout(800);
    await page.evaluate(() => window.scrollTo(0, 0));

    const imagesOk = await page.evaluate(() =>
      Array.from(document.images).every(
        (img) => img.complete && img.naturalWidth > 0,
      ),
    );
    const imageCount = await page.locator("img").count();

    expect(imageCount, "expected at least one image on the page").toBeGreaterThan(0);
    expect(imagesOk, "every img must be complete with naturalWidth > 0").toBe(true);
    expect(consoleErrors, consoleErrors.join("\n")).toEqual([]);
    expect(pageErrors, pageErrors.join("\n")).toEqual([]);
    expect(failedResponses, failedResponses.join("\n")).toEqual([]);
  });
});

test.describe("navbar, anchors and hero", () => {
  test("header stays flush at top, logo returns home, anchors resolve and clear the navbar", async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.mobileStandard);
    await page.goto("/");

    const header = page.locator("header");
    const topBox = await header.boundingBox();
    expect(topBox?.y).toBe(0);

    await page.evaluate(() => window.scrollTo(0, 600));
    await page.waitForTimeout(300);
    const scrolledBox = await header.boundingBox();
    expect(scrolledBox?.y).toBe(0);

    // Frosted backing layer sits behind the floating plate while scrolled,
    // so page text passing under the top gap is blurred, never sharp.
    const backingBlur = await page.evaluate(() => {
      const layer = document.querySelector("header > div[aria-hidden='true']");
      return layer ? getComputedStyle(layer).backdropFilter : "missing";
    });
    expect(backingBlur).toContain("blur");

    await shot(page, "navbar-scrolled-390");

    // Every in-page anchor target exists.
    const missingAnchors = await page.evaluate(() => {
      const missing: string[] = [];
      const anchors = Array.from(
        document.querySelectorAll<HTMLAnchorElement>('a[href*="#"]'),
      );
      for (const anchor of anchors) {
        const url = new URL(anchor.href);
        if (url.pathname !== "/" && url.pathname !== window.location.pathname) {
          continue;
        }
        if (url.hash && !document.getElementById(url.hash.slice(1))) {
          missing.push(anchor.getAttribute("href") ?? url.href);
        }
      }
      return missing;
    });
    expect(missingAnchors).toEqual([]);

    // Clicking "See how it works" scrolls with the heading clear of the navbar.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("link", { name: "See how it works" }).click();
    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const target = document.getElementById("how-it-works");
          const headerEl = document.querySelector("header");
          if (!target || !headerEl) return -999;
          return target.getBoundingClientRect().top - headerEl.getBoundingClientRect().height;
        });
      })
      .toBeGreaterThanOrEqual(-2);

    // Down-arrow SVG is present with a real rendered size.
    const arrowBox = await page
      .getByRole("link", { name: "See how it works" })
      .locator("svg")
      .boundingBox();
    expect(arrowBox).not.toBeNull();
    expect(arrowBox!.width).toBeGreaterThanOrEqual(10);
    expect(arrowBox!.height).toBeGreaterThanOrEqual(10);

    // Logo returns to top.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(200);
    await page
      .getByRole("banner")
      .getByRole("link", { name: "PostKore home" })
      .click();
    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeLessThanOrEqual(1);
  });
});

test.describe("stacking card deck", () => {
  test("no ancestor blocks sticky, cards pile on top, shadows are none, Card 05 pills do not overlap", async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.mobileStandard);
    await page.goto("/");

    await scrollToDeckProgress(page, 0);
    const ancestors = await page.evaluate(() => {
      const stage = document.querySelector("[data-whot-stage]");
      const values: string[] = [];
      let el: HTMLElement | null = stage?.parentElement ?? null;
      while (el) {
        values.push(getComputedStyle(el).overflowY);
        el = el.parentElement;
      }
      return values;
    });
    expect(
      ancestors.filter((value) =>
        ["hidden", "auto", "scroll"].includes(value),
      ),
    ).toEqual([]);

    await scrollToDeckProgress(page, 0.5);
    const midCards = await page.evaluate(() =>
      Array.from(document.querySelectorAll("[data-whot-card]")).map((el) => {
        const rect = el.getBoundingClientRect();
        const styles = getComputedStyle(el);
        return {
          top: rect.top,
          bottom: rect.bottom,
          zIndex: styles.zIndex,
          boxShadow: styles.boxShadow,
        };
      }),
    );
    expect(midCards).toHaveLength(5);
    // Card 03 (index 2) has landed on top of Card 02 (index 1).
    expect(midCards[2].top).toBeLessThan(midCards[1].bottom);
    expect(midCards[2].top).toBeGreaterThanOrEqual(midCards[1].top - 25);
    for (const card of midCards) {
      expect(card.boxShadow).toBe("none");
    }
    await shot(page, "deck-mid-390");

    await scrollToDeckProgress(page, 1);
    const endCards = await page.evaluate(() =>
      Array.from(document.querySelectorAll("[data-whot-card]")).map((el) => {
        const rect = el.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom };
      }),
    );
    // Card 05 (index 4) sits on top of Card 04.
    expect(endCards[4].top).toBeLessThan(endCards[3].bottom);
    expect(endCards[4].top).toBeGreaterThanOrEqual(endCards[3].top - 25);

    const deck = page.locator("#capabilities");
    const steadyBox = await deck.getByText("Steady growth", { exact: true }).boundingBox();
    const nextIdeaBox = await deck.getByText("Next idea ready", { exact: true }).boundingBox();
    expect(steadyBox).not.toBeNull();
    expect(nextIdeaBox).not.toBeNull();
    expect(boxesOverlap(steadyBox!, nextIdeaBox!)).toBe(false);

    await shot(page, "card05-390");
  });
});

test.describe("platform preview tabs", () => {
  test("each tab updates the preview, Threads pill is unobscured, active Instagram icon is readable", async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.mobileStandard);
    await page.goto("/");
    const preview = page.getByTestId("platform-preview-card");
    await preview.scrollIntoViewIfNeeded();

    const expectations: Record<string, string> = {
      X: "Tap to read the thread",
      Instagram: "#buildinpublic #saas",
      LinkedIn: "What we shipped this week",
      Facebook: "postkore.app",
      Threads: "Reply to join the thread",
    };

    for (const [name, marker] of Object.entries(expectations)) {
      const tab = page.getByRole("button", { name: name === "X" ? "X" : name, exact: true });
      await tab.click();
      await expect(tab).toHaveAttribute("aria-pressed", "true");
      await expect(preview).toContainText(marker);
    }

    const threadsTab = page.getByRole("button", { name: "Threads", exact: true });
    await threadsTab.scrollIntoViewIfNeeded();
    const hitIsThreadsButton = await threadsTab.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const hit = document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      return hit?.closest("button") === el;
    });
    expect(hitIsThreadsButton).toBe(true);

    const instagramTab = page.getByRole("button", { name: "Instagram", exact: true });
    await instagramTab.click();
    await expect(instagramTab).toHaveAttribute("aria-pressed", "true");
    await expect
      .poll(() =>
        instagramTab.evaluate((el) => getComputedStyle(el).color),
      )
      .toBe("rgb(255, 255, 255)");
    const instagramIconBox = await instagramTab.locator("svg").boundingBox();
    expect(instagramIconBox?.width).toBeGreaterThanOrEqual(12);

    await shot(page, "platform-instagram-390");
  });
});

test.describe("moving diagonal tiles", () => {
  test("two lanes animate in opposite directions and pause under reduced motion", async ({
    page,
  }) => {
    await page.setViewportSize(VIEWPORTS.mobileStandard);
    await page.goto("/");
    await page.locator(".tile-stage").scrollIntoViewIfNeeded();

    const laneCount = await page.locator(".tile-lane").count();
    expect(laneCount).toBe(2);

    const directions = await page.evaluate(() => {
      const collect = (selector: string) => {
        const el = document.querySelector(selector) as HTMLElement | null;
        const animation = el?.getAnimations()[0] as
          | (Animation & { effect: KeyframeEffect | null })
          | undefined;
        const keyframes =
          (animation?.effect as KeyframeEffect | undefined)?.getKeyframes() ?? [];
        return {
          playState: animation?.playState ?? "none",
          first: String(keyframes[0]?.transform ?? ""),
          last: String(keyframes[keyframes.length - 1]?.transform ?? ""),
        };
      };
      return { left: collect(".tile-lane-left"), right: collect(".tile-lane-right") };
    });
    expect(directions.left.playState).toBe("running");
    expect(directions.right.playState).toBe("running");
    expect(directions.left.last).toContain("-50%");
    expect(directions.right.first).toContain("-50%");

    await shot(page, "tiles-390");

    const reducedContext = await page.context().browser()?.newContext({
      reducedMotion: "reduce",
      viewport: VIEWPORTS.mobileStandard,
    });
    expect(reducedContext).toBeDefined();
    const reducedPage = await reducedContext!.newPage();
    await reducedPage.goto("/");
    const reducedAnimationCount = await reducedPage.evaluate(
      () =>
        Array.from(document.querySelectorAll(".tile-lane")).filter(
          (el) => el.getAnimations().length > 0,
        ).length,
    );
    expect(reducedAnimationCount).toBe(0);
    await reducedContext!.close();
  });
});

test.describe("FAQ accordion", () => {
  test("one open at a time, aria-expanded syncs, panel expands", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.mobileStandard);
    await page.goto("/");
    const buttons = page.locator('button[id^="faq-button-"]');
    await expect(buttons).toHaveCount(7);
    await expect(buttons.first()).toHaveAttribute("aria-expanded", "true");

    await buttons.nth(1).click();
    await expect(buttons.nth(1)).toHaveAttribute("aria-expanded", "true");
    await expect(buttons.first()).toHaveAttribute("aria-expanded", "false");

    await page.waitForTimeout(400);
    const panelBox = await page.locator("#faq-panel-1").boundingBox();
    expect(panelBox?.height).toBeGreaterThan(40);

    await shot(page, "faq-open-390");
  });
});

test.describe("footer", () => {
  test("back to top works and every internal footer route returns 200", async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.mobileStandard);
    await page.goto("/");

    const internalPaths = await page.evaluate(() => {
      const paths = new Set<string>();
      document
        .querySelectorAll<HTMLAnchorElement>("footer a[href^='/']")
        .forEach((anchor) => paths.add(new URL(anchor.href).pathname));
      return Array.from(paths);
    });
    for (const path of internalPaths) {
      const response = await page.request.get(path);
      expect(response.ok(), `${path} should return < 400`).toBe(true);
    }

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(200);
    await page.getByRole("button", { name: "Back to top" }).click();
    await expect
      .poll(() => page.evaluate(() => window.scrollY), { timeout: 8000 })
      .toBe(0);
  });
});

test.describe("theme toggle (light default, persisted manual choice)", () => {
  test("moon toggle flips themes, persists across reload, and flips back", async ({
    page,
  }) => {
    await page.goto("/");
    await expect
      .poll(() => page.evaluate(() => document.documentElement.className))
      .not.toContain("dark");

    const toggle = page
      .getByRole("banner")
      .getByRole("button", { name: "Switch to dark theme" });
    await toggle.click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.className))
      .toContain("dark");

    await page.reload();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.className))
      .toContain("dark");

    await page
      .getByRole("banner")
      .getByRole("button", { name: "Switch to light theme" })
      .click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.className))
      .not.toContain("dark");
  });
});

test.describe("responsive overflow sweep", () => {
  const viewports = [
    ["360x800", VIEWPORTS.mobileSmall],
    ["390x844", VIEWPORTS.mobileStandard],
    ["768x1024", VIEWPORTS.tablet],
    ["1280x800", VIEWPORTS.desktop],
  ] as const;

  for (const [name, viewport] of viewports) {
    test(`no horizontal overflow at ${name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await page.waitForTimeout(500);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        overflow.scrollWidth,
        `scrollWidth ${overflow.scrollWidth} exceeds innerWidth ${overflow.innerWidth} at ${name}`,
      ).toBeLessThanOrEqual(overflow.innerWidth);
    });
  }
});

test.describe("screenshot journey (390 and 1280)", () => {
  for (const [name, viewport] of [
    ["390", VIEWPORTS.mobileStandard],
    ["1280", VIEWPORTS.desktop],
  ] as const) {
    test(`captures key states at ${name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await shot(page, `navbar-top-${name}`);

      await page.evaluate(() => window.scrollTo(0, 700));
      await page.waitForTimeout(350);
      await shot(page, `navbar-scrolled-${name}`);

      await scrollToDeckProgress(page, 0.45);
      await shot(page, `deck-mid-${name}`);

      await scrollToDeckProgress(page, 1);
      await shot(page, `card05-${name}`);

      const threadsTab = page.getByRole("button", { name: "Threads", exact: true });
      await threadsTab.scrollIntoViewIfNeeded();
      await threadsTab.click();
      await page.waitForTimeout(400);
      await shot(page, `platform-threads-${name}`);

      await page.locator(".tile-stage").scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await shot(page, `tiles-${name}`);

      const faqButtons = page.locator('button[id^="faq-button-"]');
      await faqButtons.nth(1).scrollIntoViewIfNeeded();
      await faqButtons.nth(1).click();
      await page.waitForTimeout(400);
      await shot(page, `faq-open-${name}`);

      await page.locator("footer").scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot(page, `footer-${name}`);
    });
  }
});
