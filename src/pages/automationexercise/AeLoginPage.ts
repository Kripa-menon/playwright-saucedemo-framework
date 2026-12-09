import type { Locator, Page } from "@playwright/test";

/** Automation Exercise "Login to your account" form at /login. */
export class AeLoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly loginError: Locator;
  readonly loggedInAs: Locator;
  readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    // This site marks elements with data-qa; the project sets testIdAttribute to match.
    this.emailInput = page.getByTestId("login-email");
    this.passwordInput = page.getByTestId("login-password");
    this.loginButton = page.getByTestId("login-button");
    this.loginError = page.getByText("Your email or password is incorrect!");
    this.loggedInAs = page.getByText("Logged in as");
    this.logoutLink = page.getByRole("link", { name: "Logout" });
  }

  async goto(): Promise<void> {
    await this.page.goto("/login");
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
