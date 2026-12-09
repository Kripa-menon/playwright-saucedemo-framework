import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { NewUser } from "../data/ae-users";

/** Every Automation Exercise API reply carries its real status in the body. */
export interface ApiResult {
  responseCode: number;
  message?: string;
}

export interface ApiProduct {
  id: number;
  name: string;
  price: string;
  brand: string;
}

export interface ProductsResult extends ApiResult {
  products: ApiProduct[];
}

/**
 * Thin client for https://automationexercise.com/api_list.
 * It sends requests and parses replies; the tests decide what is correct.
 *
 * Quirk of this API: the HTTP status is 200 even for errors. The meaningful status
 * is `responseCode` in the JSON body, so callers must check that, not just HTTP.
 */
export class AutomationExerciseApi {
  private readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  async getAllProducts(): Promise<ProductsResult> {
    return this.parse<ProductsResult>(
      await this.request.get("/api/productsList"),
    );
  }

  async postToProductsList(): Promise<ApiResult> {
    return this.parse<ApiResult>(await this.request.post("/api/productsList"));
  }

  async searchProducts(term: string): Promise<ProductsResult> {
    return this.parse<ProductsResult>(
      await this.request.post("/api/searchProduct", {
        form: { search_product: term },
      }),
    );
  }

  async createAccount(user: NewUser): Promise<ApiResult> {
    return this.parse<ApiResult>(
      await this.request.post("/api/createAccount", {
        form: {
          name: user.name,
          email: user.email,
          password: user.password,
          title: "Mrs",
          birth_date: "15",
          birth_month: "6",
          birth_year: "1992",
          firstname: user.firstName,
          lastname: user.lastName,
          company: "QA Portfolio",
          address1: "1 Test Street",
          address2: "",
          country: "India",
          zipcode: "682001",
          state: "Kerala",
          city: "Kochi",
          mobile_number: "9000000000",
        },
      }),
    );
  }

  async verifyLogin(email: string, password: string): Promise<ApiResult> {
    return this.parse<ApiResult>(
      await this.request.post("/api/verifyLogin", {
        form: { email, password },
      }),
    );
  }

  async deleteAccount(email: string, password: string): Promise<ApiResult> {
    return this.parse<ApiResult>(
      await this.request.delete("/api/deleteAccount", {
        form: { email, password },
      }),
    );
  }

  /** Fails loudly on transport errors (non-2xx HTTP); otherwise returns the parsed body. */
  private async parse<T extends ApiResult>(response: APIResponse): Promise<T> {
    if (!response.ok()) {
      throw new Error(`${response.url()} returned HTTP ${response.status()}`);
    }
    return (await response.json()) as T;
  }
}
