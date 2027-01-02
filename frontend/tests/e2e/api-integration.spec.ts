import { expect, test, type Page } from "@playwright/test";

const UNIQUE = Date.now().toString().slice(-6);
const HAS_TEST_USER = Boolean(
  process.env.TEST_USER_EMAIL && process.env.TEST_USER_PASSWORD,
);

async function loginAndEnterApp(page: Page) {
  page.on("console", (message) => {
    const text = message.text();
    if (text.startsWith("[diag")) console.log(`BROWSER: ${text}`);
  });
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
  await page.waitForURL("**/app/home", { timeout: 30_000 });
}

test.describe("api integration (supabase auth + fastapi backend)", () => {
  test.skip(
    !HAS_TEST_USER,
    "TEST_USER_EMAIL/TEST_USER_PASSWORD secrets not configured",
  );

  test("draft saved in the composer persists after reload via the backend", async ({
    page,
  }) => {
    await loginAndEnterApp(page);
    await page.getByRole("link", { name: /Write a post/ }).click();
    await page.waitForURL("**/app/create?workflow=create_for_me");
    await page.getByLabel("Topic or idea", { exact: true }).fill(
      `API draft ${UNIQUE}. Original wording stays right here.`,
    );
    await page.getByRole("button", { name: /^X$/ }).first().click();
    await page.getByLabel("X version").fill("API draft version!");
    const postSaved = page.waitForResponse(
      (response) =>
        response.url().endsWith("/posts") &&
        response.request().method() === "POST",
    );
    await page.getByRole("button", { name: "Save Draft", exact: true }).click();
    await postSaved;
    await expect(page.getByText(/Draft saved\./)).toBeVisible();
    await page.getByRole("link", { name: "View drafts", exact: true }).click();
    await page.waitForURL("**/app/library?tab=drafts");
    await expect(
      page.getByText(new RegExp(`API draft ${UNIQUE}`)).first(),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByText(/Drafts, approvals, and saved originals\./)).toBeVisible({
      timeout: 60_000,
    });
    await expect(
      page.getByText(new RegExp(`API draft ${UNIQUE}`)).first(),
    ).toBeVisible();
  });

  test("approve version and schedule lands on the calendar day", async ({
    page,
  }) => {
    await loginAndEnterApp(page);
    await page.goto("/app/create?workflow=create_for_me");
    await page.getByLabel("Topic or idea", { exact: true }).fill(
      `API weekly update ${UNIQUE}.`,
    );
    await page.getByRole("button", { name: /^Threads$/ }).click();
    await page
      .getByRole("button", { name: "Approve Threads version", exact: true })
      .click();
    await expect(page.getByText("Approved", { exact: true }).first()).toBeVisible();

    await page.getByRole("button", { name: "Schedule", exact: true }).click();
    const target = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, "0");
    const dateKey = `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}`;
    await page.getByLabel("Date", { exact: true }).fill(dateKey);
    await page.getByLabel("Time", { exact: true }).fill("09:00");
    await page.getByRole("button", { name: "Confirm schedule", exact: true }).click();
    await expect(page.getByText("Scheduled in PostKore", { exact: true }).first()).toBeVisible();

    await page.getByRole("link", { name: /View in Calendar/ }).click();
    await page.waitForURL(`**/app/calendar?date=${dateKey}`);
    await expect(
      page.getByText(new RegExp(`API weekly update ${UNIQUE}`)).first(),
    ).toBeVisible();
    await expect(page.getByText("1 scheduled", { exact: true })).toBeVisible();
  });

  test("writing voice persists after reload", async ({ page }) => {
    await loginAndEnterApp(page);
    await page.goto("/app/profile#persona");
    const toneValue = `Calm and direct ${UNIQUE}`;
    await page.getByLabel("Tone style", { exact: true }).fill(toneValue);
    await page.getByLabel("Writing notes", { exact: true }).fill("Short sentences.");
    const personaSaved = page.waitForResponse(
      (response) =>
        response.url().includes("/persona") &&
        response.request().method() === "PATCH",
    );
    await page.getByRole("button", { name: "Save voice", exact: true }).click();
    await personaSaved;
    await expect(page.getByText("Voice saved.", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Tone style", { exact: true })).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.getByLabel("Tone style", { exact: true })).toHaveValue(
      toneValue,
    );
  });
});
