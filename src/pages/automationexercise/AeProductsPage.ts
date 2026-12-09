import type { Locator, Page } from "@playwright/test";

/** Automation Exercise "All Products" page at /products, including search. */
export class AeProductsPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchedProductsHeading: Locator;
  readonly productNames: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByPlaceholder("Search Product");
    // The search button is an icon with no accessible name or test id, so an id is the best option.
    this.searchButton = page.locator("#submit_search");
    this.searchedProductsHeading = page.getByRole("heading", {
      name: "Searched Products",
    });
    // One name per product card; the hover overlay repeats the name, so scope to .productinfo.
    this.productNames = page.locator(".features_items .productinfo p");
  }

  async goto(): Promise<void> {
    await this.page.goto("/products");
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }
}
