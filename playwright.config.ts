import { defineConfig, devices } from "@playwright/test";
import type { SauceDemoOptions } from "./src/fixtures/test-fixtures";
import { env } from "./src/config/env";
import { STANDARD_USER_STATE } from "./src/config/paths";

const isCI = !!process.env.CI;
const isBenchmark = !!process.env.BENCHMARK;

/**
 * AUTH_MODE=ui      -> every test logs in through the UI (no setup project)
 * AUTH_MODE=storage -> log in once in the setup project, reuse the session (default)
 */
const useStorageState = process.env.AUTH_MODE !== "ui";

const authUse = useStorageState
  ? { storageState: STANDARD_USER_STATE }
  : { uiLogin: true };
const authDependencies = useStorageState ? ["setup"] : [];

/**
 * The user matrix (Phase 6) tests behaviour per user, not per browser, so it runs on Chromium only.
 * It needs saved sessions for every user, and it is left out of benchmark runs so the
 * benchmark keeps measuring the same 18 tests.
 */
const runUserMatrix = useStorageState && !isBenchmark;

const browsers = [
  { name: "chromium", device: devices["Desktop Chrome"] },
  { name: "firefox", device: devices["Desktop Firefox"] },
  { name: "webkit", device: devices["Desktop Safari"] },
];

export default defineConfig<SauceDemoOptions>({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: isCI
    ? [["github"], ["list"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],

  use: {
    baseURL: env.saucedemo.baseUrl,
    testIdAttribute: "data-test",
    // Evidence for failures. Switched off for benchmark runs so recording doesn't skew timings.
    trace: isBenchmark ? "off" : isCI ? "on-first-retry" : "retain-on-failure",
    screenshot: isBenchmark ? "off" : "only-on-failure",
    video: isBenchmark ? "off" : "retain-on-failure",
  },

  projects: [
    ...(useStorageState
      ? [{ name: "setup", testMatch: /auth\.setup\.ts/ }]
      : []),
    ...(runUserMatrix
      ? [{ name: "setup-users", testMatch: /users\.setup\.ts/ }]
      : []),
    ...browsers.map(({ name, device }) => {
      const withUserMatrix = runUserMatrix && name === "chromium";
      return {
        name,
        use: { ...device, ...authUse },
        dependencies: withUserMatrix
          ? [...authDependencies, "setup-users"]
          : authDependencies,
        testIgnore: withUserMatrix ? undefined : /user-matrix\.spec\.ts/,
      };
    }),
  ],
});
