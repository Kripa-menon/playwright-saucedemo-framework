import { test as base, expect } from "@playwright/test";
import { AutomationExerciseApi } from "../api/AutomationExerciseApi";
import { AeLoginPage } from "../pages/automationexercise/AeLoginPage";
import { AeProductsPage } from "../pages/automationexercise/AeProductsPage";
import { buildNewUser, type NewUser } from "../data/ae-users";

/** Third-party ad and tracking hosts. Their pop-ups and slow scripts make UI tests flaky. */
const AD_AND_TRACKING_HOSTS =
  /(googlesyndication|doubleclick|googleadservices|adservice\.google|google-analytics|googletagmanager|fundingchoicesmessages)\./;

type AeFixtures = {
  blockAds: void;
  aeApi: AutomationExerciseApi;
  aeLoginPage: AeLoginPage;
  aeProductsPage: AeProductsPage;
  registeredUser: NewUser;
};

export const test = base.extend<AeFixtures>({
  /** Runs for every test: aborts ad and tracking requests before the page loads. */
  blockAds: [
    async ({ context }, use) => {
      await context.route(AD_AND_TRACKING_HOSTS, (route) => route.abort());
      await use();
    },
    { auto: true },
  ],

  aeApi: async ({ request }, use) => {
    await use(new AutomationExerciseApi(request));
  },
  aeLoginPage: async ({ page }, use) => {
    await use(new AeLoginPage(page));
  },
  aeProductsPage: async ({ page }, use) => {
    await use(new AeProductsPage(page));
  },

  /**
   * Arrange through the API (fast, no UI), hand the user to the test,
   * then clean up through the API even if the test failed.
   */
  registeredUser: async ({ aeApi }, use) => {
    const user = buildNewUser();
    const created = await aeApi.createAccount(user);
    expect(created, "API should create the test user").toMatchObject({
      responseCode: 201,
      message: "User created!",
    });

    await use(user);

    // Teardown: best effort. A test may already have deleted the account itself.
    await aeApi.deleteAccount(user.email, user.password);
  },
});

export { expect };
