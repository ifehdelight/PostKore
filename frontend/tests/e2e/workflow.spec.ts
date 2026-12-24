import { expect, test } from "@playwright/test";

const UNIQUE = Date.now().toString().slice(-6);
const DRAFT_TITLE = `Launch note ${UNIQUE}`;

async function createDraftFromHome(page: import("@playwright/test").Page) {
  await page.goto("/app/home");
  await page.getByRole("link", { name: /Write a post/ }).click();
  await page.waitForURL("**/app/create?mode=post");
  await page.getByLabel(/Title or label/).fill(DRAFT_TITLE);
  await page.getByLabel("Original draft", { exact: true }).fill(
    "Shipping our first update today. Original wording stays right here.",
  );
  await page.getByRole("button", { name: "X", exact: true }).click();
  await page.getByLabel("X version").fill("Shipping our first update today!");
}

test.describe("end to end post workflow (local workspace store)", () => {
  test("save draft persists in Library drafts after reload", async ({ page }) => {
    await createDraftFromHome(page);
    await page.getByRole("button", { name: "Save draft", exact: true }).click();
    await page.waitForURL("**/app/library?tab=drafts");
    await expect(page.getByText(DRAFT_TITLE, { exact: true }).first()).toBeVisible();

    await page.reload();
    await expect(page.getByText(DRAFT_TITLE, { exact: true }).first()).toBeVisible();
  });

  test("note mode keeps original intact, approval updates home, bell and library", async ({
    page,
  }) => {
    await page.goto("/app/home");
    await page.getByRole("link", { name: /From a note or link/ }).click();
    await page.waitForURL("**/app/create?mode=note");
    await page.getByLabel("Note or link", { exact: true }).fill(
      "Raw launch thought: we shipped the update.",
    );
    await page.getByRole("button", { name: /Start from this note/ }).click();
    const original = page.getByLabel("Original draft", { exact: true });
    await expect(original).toHaveValue("Raw launch thought: we shipped the update.");
    await page.getByLabel(/Title or label/).fill(`Note post ${UNIQUE}`);
    await page.getByRole("button", { name: "LinkedIn", exact: true }).click();
    await page.getByLabel("LinkedIn version").fill("We shipped the update today.");
    await expect(original).toHaveValue("Raw launch thought: we shipped the update.");

    await page.getByRole("button", { name: "Send for approval", exact: true }).click();
    await page.waitForURL("**/app/library?tab=pending**");
    await expect(page.getByText(`Note post ${UNIQUE}`, { exact: true }).first()).toBeVisible();

    await page.goto("/app/home");
    await expect(page.getByText("1 waiting", { exact: true })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("header").getByRole("button", { name: "Notifications" }).click();
    await expect(page.getByText("Sent for approval", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Mark all read", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Mark all read", exact: true }),
    ).toHaveCount(0);
  });

  test("approve and schedule lands on the calendar day", async ({ page }) => {
    await page.goto("/app/create?mode=post");
    await page.getByLabel("Original draft", { exact: true }).fill(
      "Weekly update ready to schedule.",
    );
    await page.getByLabel(/Title or label/).fill(`Schedule me ${UNIQUE}`);
    await page.getByRole("button", { name: "Threads", exact: true }).click();
    await page.getByRole("button", { name: "Send for approval", exact: true }).click();
    await page.waitForURL("**/app/library?tab=pending**");

    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.locator("#schedule-picker")).toBeVisible();

    // Schedule for tomorrow morning.
    const target = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, "0");
    const localValue = `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}T09:00`;
    const dateKey = `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}`;
    await page.locator("#schedule-picker").fill(localValue);
    await page.getByRole("button", { name: "Schedule", exact: true }).click();
    await expect(
      page.getByText("Scheduled in PostKore", { exact: false }).first(),
    ).toBeVisible();

    await page.getByRole("link", { name: /View in Calendar/ }).click();
    await page.waitForURL(`**/app/calendar?date=${dateKey}`);
    await expect(page.getByText(`Schedule me ${UNIQUE}`, { exact: true })).toBeVisible();
    await expect(page.getByText("1 scheduled", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Ready to schedule/ }),
    ).toBeVisible();

    await page.goto("/app/home");
    await expect(
      page.getByText("Weekly update ready to schedule.", { exact: false }),
    ).toHaveCount(0);
    await expect(page.getByText("Nothing scheduled this week", { exact: true })).toHaveCount(0);
  });

  test("writing voice saves and resets, social drawer opens honestly", async ({
    page,
  }) => {
    await page.goto("/app/profile#voice");
    await page.getByLabel("Tone style", { exact: true }).fill("Calm and direct");
    await page.getByLabel("Writing notes", { exact: true }).fill("Short sentences.");
    await page.getByRole("button", { name: "Save voice", exact: true }).click();
    await expect(page.getByText("Voice saved.", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Tone style", { exact: true })).toHaveValue(
      "Calm and direct",
    );

    await page.getByRole("button", { name: /Reset memory/ }).click();
    await page.getByRole("button", { name: "Confirm reset", exact: true }).click();
    await expect(page.getByLabel("Tone style", { exact: true })).toHaveValue("");

    await page.goto("/app/profile#socials");
    await page.getByRole("button", { name: "Connect", exact: true }).first().click();
    await expect(page.getByRole("dialog").first()).toBeVisible();
    await expect(page.getByText(/is not connected in this build yet/)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog").first()).toHaveCount(0);
  });
});
