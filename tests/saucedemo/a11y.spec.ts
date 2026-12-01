import type AxeBuilder from "@axe-core/playwright";
import { test, expect } from "../../src/fixtures/test-fixtures";
import type { TestInfo } from "@playwright/test";
import {
  KNOWN_A11Y_VIOLATIONS,
  type A11yPage,
} from "../../src/data/a11y-known-violations";
import { PRODUCTS } from "../../src/data/products";

/**
 * Runs axe, attaches the full results to the report, and fails on
 * (1) violations not in the known list and (2) known violations that are gone.
 */
async function expectAccessibilityMatchesRegister(
  axe: AxeBuilder,
  pageName: A11yPage,
  testInfo: TestInfo,
): Promise<void> {
  const results = await axe.analyze();
  await testInfo.attach(`axe-violations-${pageName}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: "application/json",
  });

  const known = KNOWN_A11Y_VIOLATIONS[pageName];
  const foundIds = results.violations.map((violation) => violation.id);

  const newViolations = results.violations
    .filter((violation) => !known.includes(violation.id))
    .map(
      (violation) =>
        `${violation.id} (${violation.impact ?? "unknown impact"}): ${violation.help} ` +
        `[${violation.nodes.length} element(s)] ${violation.helpUrl}`,
    );
  const fixedViolations = known.filter((id) => !foundIds.includes(id));

  expect(
    newViolations,
    `New accessibility violations on the ${pageName} page`,
  ).toEqual([]);
  expect(
    fixedViolations,
    `Known violations no longer found on the ${pageName} page: remove them from the register`,
  ).toEqual([]);
}

test.describe("Accessibility (WCAG 2.1 A/AA)", { tag: "@a11y" }, () => {
  test.describe("logged out", () => {
    test.use({ storageState: { cookies: [], origins: [] }, uiLogin: false });

    test("login page", async ({ loginPage, makeAxeBuilder }, testInfo) => {
      await loginPage.goto();
      await expect(loginPage.loginButton).toBeVisible();

      await expectAccessibilityMatchesRegister(
        makeAxeBuilder(),
        "login",
        testInfo,
      );
    });
  });

  test("inventory page", async ({
    inventoryPage,
    makeAxeBuilder,
  }, testInfo) => {
    await inventoryPage.goto();
    await expect(inventoryPage.items).toHaveCount(6);

    await expectAccessibilityMatchesRegister(
      makeAxeBuilder(),
      "inventory",
      testInfo,
    );
  });

  test("cart page", async ({ cartWithBackpack, makeAxeBuilder }, testInfo) => {
    await expect(cartWithBackpack.itemNames).toHaveText([
      PRODUCTS.backpack.name,
    ]);

    await expectAccessibilityMatchesRegister(
      makeAxeBuilder(),
      "cart",
      testInfo,
    );
  });

  test("checkout information page", async ({
    cartWithBackpack,
    checkoutInfoPage,
    makeAxeBuilder,
  }, testInfo) => {
    await cartWithBackpack.checkout();
    await expect(checkoutInfoPage.title).toHaveText(
      "Checkout: Your Information",
    );

    await expectAccessibilityMatchesRegister(
      makeAxeBuilder(),
      "checkoutInfo",
      testInfo,
    );
  });
});
