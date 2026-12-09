import { test, expect } from "../../src/fixtures/ae-fixtures";

test.describe("Automation Exercise API", { tag: "@api" }, () => {
  test("GET productsList returns the product catalogue", async ({ aeApi }) => {
    const result = await aeApi.getAllProducts();

    expect(result.responseCode).toBe(200);
    expect(result.products.length).toBeGreaterThan(0);
    for (const product of result.products) {
      expect(product).toMatchObject({
        id: expect.any(Number),
        name: expect.any(String),
        price: expect.stringMatching(/^Rs\. \d+$/),
      });
    }
  });

  test("POST productsList is rejected with 405 in the response body", async ({
    aeApi,
  }) => {
    const result = await aeApi.postToProductsList();

    // HTTP was 200 (the client checked); the real answer is in the body.
    expect(result).toMatchObject({
      responseCode: 405,
      message: "This request method is not supported.",
    });
  });

  test("verifyLogin rejects an unknown user", async ({ aeApi }) => {
    const result = await aeApi.verifyLogin(
      "nobody.qa.portfolio@example.com",
      "wrong-password",
    );

    expect(result).toMatchObject({
      responseCode: 404,
      message: "User not found!",
    });
  });
});
