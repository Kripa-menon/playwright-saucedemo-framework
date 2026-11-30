import { test as setup, expect } from "../src/fixtures/test-fixtures";
import { USERS } from "../src/data/users";
import { USER_PROFILES } from "../src/data/user-profiles";
import { env } from "../src/config/env";
import { storageStateFor } from "../src/config/paths";

// standard_user is already saved by auth.setup.ts; writing the same file twice in parallel would race.
const otherUsers = USER_PROFILES.filter(
  (profile) => profile.username !== USERS.standard,
);

for (const { username } of otherUsers) {
  setup(
    `log in as ${username} and save the session`,
    async ({ page, loginPage, inventoryPage }) => {
      const start = Date.now();

      await loginPage.goto();
      await loginPage.login(username, env.saucedemo.password);
      // performance_glitch_user takes several seconds to log in, so allow more than the default 5s.
      await expect(inventoryPage.title).toHaveText("Products", {
        timeout: 15_000,
      });

      setup.info().annotations.push({
        type: "login time",
        description: `${Date.now() - start} ms (page load + login)`,
      });
      await page.context().storageState({ path: storageStateFor(username) });
    },
  );
}
