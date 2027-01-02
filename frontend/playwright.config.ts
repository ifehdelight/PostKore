import { defineConfig } from "@playwright/test";

const PORT = 3100;
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${PORT}`;
const HAS_TEST_USER = Boolean(
  process.env.TEST_USER_EMAIL && process.env.TEST_USER_PASSWORD,
);

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 180_000,
  expect: {
    timeout: 15_000,
  },
  fullyParallel: true,
  workers: HAS_TEST_USER ? 4 : 2,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: baseURL,
    timeout: 240_000,
    reuseExistingServer: false,
  },
  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
      use: { browserName: "chromium" },
    },
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        ...(HAS_TEST_USER
          ? { storageState: "tests/e2e/.auth/user.json" }
          : {}),
      },
      dependencies: HAS_TEST_USER ? ["setup"] : [],
    },
  ],
});
