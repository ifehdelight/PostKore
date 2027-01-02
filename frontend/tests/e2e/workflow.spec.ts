import { expect, test } from "@playwright/test";
import {
  HAS_TEST_USER,
  TEST_USER_GATE_MESSAGE,
  loginAndEnterApp,
} from "./support";

const UNIQUE = Date.now().toString().slice(-6);

async function createDraftFromHome(page: import("@playwright/test").Page) {
  await loginAndEnterApp(page);
  await page.goto("/app/home");
  await page.getByRole("link", { name: /Write a post/ }).click();
  await page.waitForURL("**/app/create?workflow=create_for_me");
  await page.getByLabel("Topic or idea", { exact: true }).fill(
    `Shipping our first update today ${UNIQUE}. Original wording stays right here.`,
  );
  await page.getByRole("button", { name: /^X$/ }).first().click();
  await page.getByLabel("X version").fill("Shipping our first update today!");
}

test.describe("end to end post workflow (local workspace store)", () => {
  test.beforeAll(() => {
    test.skip(!HAS_TEST_USER, TEST_USER_GATE_MESSAGE);
  });
  test("save draft persists in Library drafts after reload", async ({ page }) => {
    await createDraftFromHome(page);
    await page.getByRole("button", { name: "Save Draft", exact: true }).click();
    await expect(page.getByText(/Draft saved\./)).toBeVisible();
    await page.getByRole("link", { name: "View drafts", exact: true }).click();
    await page.waitForURL("**/app/library?tab=drafts");
    await expect(
      page.getByText(new RegExp(`Shipping our first update today ${UNIQUE}`)).first(),
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByText(new RegExp(`Shipping our first update today ${UNIQUE}`)).first(),
    ).toBeVisible();
  });

  test("rough notes keep original intact and version approval notifies", async ({
    page,
  }) => {
    await loginAndEnterApp(page);
    await page.goto("/app/home");
    await expect(
      page.getByRole("link", { name: /From a note or link/ }),
    ).toBeVisible({ timeout: 60_000 });
    await page.getByRole("link", { name: /From a note or link/ }).click();
    await page.waitForURL("**/app/create?workflow=work_with_ideas");
    const original = page.getByLabel("Rough notes or thoughts", { exact: true });
    await original.fill("Raw launch thought: we shipped the update.");
    await page.getByRole("button", { name: /LinkedIn/ }).first().click();
    await page.getByLabel("LinkedIn version").fill("We shipped the update today.");
    await expect(original).toHaveValue("Raw launch thought: we shipped the update.");

    await page
      .getByRole("button", { name: "Approve LinkedIn version", exact: true })
      .click();
    await expect(page.getByText("Approved", { exact: true }).first()).toBeVisible();

    await loginAndEnterApp(page);
    await page.goto("/app/home");
    await expect(
      page.getByText("Waiting for your approval", { exact: true }),
    ).toBeVisible({ timeout: 60_000 });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("header").getByRole("button", { name: "Notifications" }).click();
    await expect(page.getByText("Version approved", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Mark all read", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Mark all read", exact: true }),
    ).toHaveCount(0);
  });

  test("approve version and schedule lands on the calendar day", async ({ page }) => {
    await loginAndEnterApp(page);
    await page.goto("/app/create?workflow=create_for_me");
    await page.getByLabel("Topic or idea", { exact: true }).fill(
      `Weekly update ready to schedule ${UNIQUE}.`,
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
      page.getByText(new RegExp(`Weekly update ready to schedule ${UNIQUE}`)).first(),
    ).toBeVisible({ timeout: 60_000 });
    await expect(page.getByText(/scheduled/, { exact: false }).first()).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Ready to schedule/ }),
    ).toBeVisible();

    await loginAndEnterApp(page);
    await page.goto("/app/home");
    await expect(page.getByText("Nothing scheduled this week", { exact: true })).toHaveCount(0);
  });

  test("writing voice saves and resets, social drawer opens honestly", async ({
    page,
  }) => {
    await loginAndEnterApp(page);
    await page.goto("/app/profile#persona");
    const toneValue = `Calm and direct ${UNIQUE}`;
    await expect(page.getByLabel("Tone style", { exact: true })).toBeVisible({
      timeout: 60_000,
    });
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

    await page.getByRole("button", { name: "Reset Persona", exact: true }).click();
    await page
      .getByRole("dialog", { name: "Reset Persona" })
      .getByRole("button", { name: "Reset Persona", exact: true })
      .click();
    await expect(page.getByLabel("Tone style", { exact: true })).toHaveValue("");

    await loginAndEnterApp(page);
    await page.goto("/app/profile#socials");
    await page.getByRole("button", { name: "Connect", exact: true }).first().click();
    const dialog = page.getByRole("dialog", { name: "Connection details" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("None connected yet");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
  });
});
