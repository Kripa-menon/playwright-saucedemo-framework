import { test, expect } from "../../src/fixtures/test-fixtures";
import {
  USER_PROFILES,
  type Journey,
  type UserProfile,
} from "../../src/data/user-profiles";
import { ALL_PRODUCTS, PRODUCTS } from "../../src/data/products";
import { DEFAULT_CUSTOMER } from "../../src/data/customers";
import { storageStateFor } from "../../src/config/paths";
import { formatPrice, parsePrice } from "../../src/utils/money";

/** Products in the page's default order (name A to Z). */
const PRODUCTS_A_TO_Z = [...ALL_PRODUCTS].sort((a, b) =>
  a.name.localeCompare(b.name),
);

/**
 * If this user has a known bug in this journey, mark the test as an expected failure.
 * The report then shows "expected to fail", and if the bug is ever fixed the test
 * fails with "expected to fail but passed", telling us to update the defect register.
 */
function expectKnownIssue(profile: UserProfile, journey: Journey): void {
  const issue = profile.knownIssues[journey];
  test.fail(issue !== undefined, issue);
}

for (const profile of USER_PROFILES) {
  test.describe(
    `User matrix: ${profile.username}`,
    { tag: "@regression" },
    () => {
      test.use({ storageState: storageStateFor(profile.username) });

      test.beforeEach(async ({ inventoryPage }) => {
        await inventoryPage.goto();
        await expect(inventoryPage.title).toHaveText("Products");
      });

      test("catalog shows every product with the right price", async ({
        inventoryPage,
      }) => {
        expectKnownIssue(profile, "catalog");

        await expect(inventoryPage.itemNames).toHaveText(
          PRODUCTS_A_TO_Z.map((p) => p.name),
        );
        await expect(inventoryPage.itemPrices).toHaveText(
          PRODUCTS_A_TO_Z.map((p) => formatPrice(p.price)),
        );
      });

      test("every product has its own image", async ({ inventoryPage }) => {
        expectKnownIssue(profile, "images");

        await expect(inventoryPage.itemImages).toHaveCount(ALL_PRODUCTS.length);
        const imageSources = await inventoryPage.itemImages.evaluateAll(
          (images) => images.map((image) => image.getAttribute("src")),
        );
        expect(new Set(imageSources).size).toBe(ALL_PRODUCTS.length);
      });

      test("sorting by price low to high works", async ({ inventoryPage }) => {
        expectKnownIssue(profile, "sorting");
        await inventoryPage.sortBy("lohi");

        // Check the order only, not the exact prices: wrong prices are the catalog test's job.
        await expect(inventoryPage.itemPrices).toHaveCount(ALL_PRODUCTS.length);
        await expect(async () => {
          const prices = (await inventoryPage.itemPrices.allTextContents()).map(
            parsePrice,
          );
          expect(prices).toEqual([...prices].sort((a, b) => a - b));
        }).toPass({ timeout: 5_000 });
      });

      test("every product can be added to the cart", async ({
        inventoryPage,
      }) => {
        expectKnownIssue(profile, "addAllToCart");

        for (const product of ALL_PRODUCTS) {
          await inventoryPage.addToCart(product.name);
        }

        await expect(inventoryPage.header.cartBadge).toHaveText(
          String(ALL_PRODUCTS.length),
        );
      });

      test("checkout can be completed", async ({
        inventoryPage,
        cartPage,
        checkoutInfoPage,
        checkoutOverviewPage,
        checkoutCompletePage,
      }) => {
        expectKnownIssue(profile, "checkout");

        await inventoryPage.addToCart(PRODUCTS.backpack.name);
        await inventoryPage.header.openCart();
        await cartPage.checkout();
        await checkoutInfoPage.fillCustomerInfo(DEFAULT_CUSTOMER);
        await checkoutInfoPage.continue();
        await expect(checkoutOverviewPage.title).toHaveText(
          "Checkout: Overview",
        );
        await checkoutOverviewPage.finish();

        await expect(checkoutCompletePage.completeHeader).toHaveText(
          "Thank you for your order!",
        );
      });
    },
  );
}
