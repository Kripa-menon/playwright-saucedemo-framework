import fs from "node:fs";
import type { TestInfo } from "@playwright/test";
import { test, expect } from "../../src/fixtures/test-fixtures";
import { ALL_PRODUCTS, PRODUCTS } from "../../src/data/products";
import { USERS } from "../../src/data/users";
import { storageStateFor } from "../../src/config/paths";

/** Shared by the standard_user baseline test and the visual_user comparison. */
const INVENTORY_SNAPSHOT = "inventory-page.png";

/** True when the run was started with --update-snapshots (which writes new baselines). */
function isUpdatingBaselines(testInfo: TestInfo): boolean {
  return ["all", "changed"].includes(testInfo.config.updateSnapshots);
}

test.describe("Visual regression", { tag: "@visual" }, () => {
  test.describe("logged out", () => {
    test.use({ storageState: { cookies: [], origins: [] }, uiLogin: false });

    test("login page matches the baseline", async ({ page, loginPage }) => {
      await loginPage.goto();
      await expect(loginPage.loginButton).toBeVisible();

      await expect(page).toHaveScreenshot("login-page.png", { fullPage: true });
    });
  });

  test("inventory page matches the baseline", async ({
    page,
    inventoryPage,
  }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);

    // EXERCISE ONLY: simulate a CSS bug. Remove after checking the diff.
    //await page.addStyleTag({ content: '.inventory_item_price { color: red !important; }' });

    await expect(page).toHaveScreenshot(INVENTORY_SNAPSHOT, { fullPage: true });
  });

  test("backpack product card matches the baseline", async ({
    inventoryPage,
  }) => {
    await inventoryPage.goto();
    const card = inventoryPage.productCard(PRODUCTS.backpack.name);
    await expect(card).toBeVisible();

    await expect(card).toHaveScreenshot("backpack-card.png");
  });

  test.describe("visual_user", () => {
    test.use({ storageState: storageStateFor(USERS.visual) });

    test("inventory page matches the standard_user baseline", async ({
      page,
      inventoryPage,
    }, testInfo) => {
      // A baseline must only ever be written from a known-good user.
      test.skip(
        isUpdatingBaselines(testInfo),
        "Baselines are only created from standard_user",
      );
      test.skip(
        !fs.existsSync(
          testInfo.snapshotPath(INVENTORY_SNAPSHOT, { kind: "screenshot" }),
        ),
        "Create the standard_user baseline first (run with --update-snapshots)",
      );
      test.fail(
        true,
        "visual_user has known visual defects (see the user defect register)",
      );

      await inventoryPage.goto();
      await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);

      await expect(page).toHaveScreenshot(INVENTORY_SNAPSHOT, {
        fullPage: true,
      });
    });
  });
});
