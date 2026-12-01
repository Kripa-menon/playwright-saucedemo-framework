import { test as base, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { LoginPage } from "../pages/LoginPage";
import { InventoryPage } from "../pages/InventoryPage";
import { CartPage } from "../pages/CartPage";
import { CheckoutInfoPage } from "../pages/CheckoutInfoPage";
import { CheckoutOverviewPage } from "../pages/CheckoutOverviewPage";
import { CheckoutCompletePage } from "../pages/CheckoutCompletePage";
import { PRODUCTS } from "../data/products";
import { USERS } from "../data/users";
import { env } from "../config/env";

/** Options can be set per project in playwright.config.ts or per file with test.use(). */
export type SauceDemoOptions = {
  /** When true, every test logs in through the UI instead of using the saved session. */
  uiLogin: boolean;
};

type SauceDemoFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
  cartWithBackpack: CartPage;
  autoLogin: void;
  makeAxeBuilder: () => AxeBuilder;
};

/**
 * Our own `test` with page objects ready to use.
 * A fixture is created only when a test asks for it by name,
 * and each test gets its own fresh instance.
 */
export const test = base.extend<SauceDemoFixtures & SauceDemoOptions>({
  uiLogin: [false, { option: true }],

  /** Runs before every test automatically. Only does something when uiLogin is on. */
  autoLogin: [
    async ({ uiLogin, loginPage }, use) => {
      if (uiLogin) {
        await loginPage.goto();
        await loginPage.login(USERS.standard, env.saucedemo.password);
        await expect(loginPage.page).toHaveURL(/\/inventory\.html$/);
      }
      await use();
    },
    { auto: true },
  ],

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInfoPage: async ({ page }, use) => {
    await use(new CheckoutInfoPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },

  /** A cart page that already contains the backpack. Builds on two other fixtures. */
  cartWithBackpack: async ({ inventoryPage, cartPage }, use) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(PRODUCTS.backpack.name);
    await inventoryPage.header.openCart();
    await use(cartPage);
  },

  /** A pre-configured axe scanner, so every accessibility test checks the same WCAG rules. */
  makeAxeBuilder: async ({ page }, use) => {
    await use(() =>
      new AxeBuilder({ page }).withTags([
        "wcag2a",
        "wcag2aa",
        "wcag21a",
        "wcag21aa",
      ]),
    );
  },
});

export { expect };
