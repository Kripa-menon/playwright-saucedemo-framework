import { test, expect } from "../../src/fixtures/ae-fixtures";

test.describe("API + UI hybrid", { tag: "@regression" }, () => {
  test("user created through the API can log in through the UI", async ({
    registeredUser,
    aeLoginPage,
    aeApi,
  }) => {
    await test.step("UI: log in with the API-created account", async () => {
      await aeLoginPage.goto();
      await aeLoginPage.login(registeredUser.email, registeredUser.password);
      await expect(aeLoginPage.loggedInAs).toContainText(registeredUser.name);
    });

    await test.step("API: the same credentials are valid", async () => {
      const result = await aeApi.verifyLogin(
        registeredUser.email,
        registeredUser.password,
      );
      expect(result).toMatchObject({
        responseCode: 200,
        message: "User exists!",
      });
    });
  });

  test("account deleted through the API can no longer log in through the UI", async ({
    registeredUser,
    aeLoginPage,
    aeApi,
  }) => {
    await test.step("API: delete the account", async () => {
      const result = await aeApi.deleteAccount(
        registeredUser.email,
        registeredUser.password,
      );
      expect(result).toMatchObject({
        responseCode: 200,
        message: "Account deleted!",
      });
    });

    await test.step("UI: login is refused", async () => {
      await aeLoginPage.goto();
      await aeLoginPage.login(registeredUser.email, registeredUser.password);
      await expect(aeLoginPage.loginError).toBeVisible();
      await expect(aeLoginPage.loggedInAs).toBeHidden();
    });
  });

  test("UI search shows the same products as the search API", async ({
    aeApi,
    aeProductsPage,
  }) => {
    const term = "top";

    const apiResult = await aeApi.searchProducts(term);
    expect(apiResult.responseCode).toBe(200);
    const apiNames = apiResult.products.map((product) => product.name).sort();
    expect(
      apiNames.length,
      "the search term should match some products",
    ).toBeGreaterThan(0);

    await aeProductsPage.goto();
    await aeProductsPage.search(term);
    await expect(aeProductsPage.searchedProductsHeading).toBeVisible();
    await expect(aeProductsPage.productNames).toHaveCount(apiNames.length);

    const uiNames = (
      await aeProductsPage.productNames.allTextContents()
    ).sort();
    expect(uiNames).toEqual(apiNames);
  });
});
