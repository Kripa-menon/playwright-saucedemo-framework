import { defineConfig, devices } from "@playwright/test";
import { env } from "./src/config/env";
import { STANDARD_USER_STATE } from "./src/config/paths";

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: [["list"], ["html", { open: "never" }]],

  use: {
    baseURL: env.saucedemo.baseUrl,
    testIdAttribute: "data-test",
    // Evidence for failures. Locally there are no retries, so keep traces of failed tests;
    // in CI, record a trace only when a test is retried (cheaper, still catches flaky tests).
    trace: isCI ? "on-first-retry" : "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },

  projects: [
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
    },
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        storageState: STANDARD_USER_STATE,
      },
      dependencies: ["setup"],
    },
  ],
});
