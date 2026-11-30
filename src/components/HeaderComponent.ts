import { expect, type Locator, type Page } from "@playwright/test";

/**
 * The header is shown on every page after login, so it is a component
 * that page objects contain, not a page of its own.
 */
export class HeaderComponent {
  readonly cartLink: Locator;
  readonly cartBadge: Locator;
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.cartLink = page.getByTestId("shopping-cart-link");
    this.cartBadge = page.getByTestId("shopping-cart-badge");
    this.menuButton = page.getByRole("button", { name: "Open Menu" });
    this.logoutLink = page.getByTestId("logout-sidebar-link");
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }

  /**
   * Opens the side menu. A click that arrives before the menu's handler is ready
   * (seen in WebKit) does nothing, so retry "click, then check it opened" as one unit.
   */
  async openMenu(): Promise<void> {
    await expect(async () => {
      if (!(await this.isMenuOpen())) {
        await this.menuButton.click();
      }
      await expect(this.logoutLink).toBeInViewport({ timeout: 2_000 });
    }).toPass({ timeout: 10_000 });
  }
  private async isMenuOpen(): Promise<boolean> {
    try {
      await expect(this.logoutLink).toBeInViewport({ timeout: 200 });
      return true;
    } catch {
      return false;
    }
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.logoutLink.click();
  }
}
