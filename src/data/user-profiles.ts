import { USERS } from "./users";

/** The user journeys the user matrix checks for every user. */
export type Journey =
  "catalog" | "images" | "sorting" | "addAllToCart" | "checkout";

export interface UserProfile {
  username: string;
  description: string;
  /**
   * Journeys this user is known to break, with a short bug description.
   * Each entry turns the matching test into an expected failure (test.fail).
   * This is a living defect register: update it from evidence (traces), not from memory.
   */
  knownIssues: Partial<Record<Journey, string>>;
}

export const USER_PROFILES: readonly UserProfile[] = [
  {
    username: USERS.standard,
    description: "Baseline user: everything should work",
    knownIssues: {},
  },
  {
    username: USERS.problem,
    description: "Functional bugs across the shop",
    knownIssues: {
      images: "All products show the same image",
      sorting: "Choosing a sort order does not change the product order",
      addAllToCart: 'Some "Add to cart" buttons do nothing',
      checkout:
        "Typing in Last Name changes the First Name field, so checkout cannot continue",
    },
  },
  {
    username: USERS.performanceGlitch,
    description: "Slow login; functionally correct",
    knownIssues: {},
  },
  {
    username: USERS.error,
    description: "Errors on some actions",
    knownIssues: {
      sorting: "Sorting shows an error alert instead of sorting",
      addAllToCart: 'Some "Add to cart" buttons do nothing',
      checkout: "Checkout cannot be completed",
    },
  },
  {
    username: USERS.visual,
    description: 'Visual defects (checked properly in Phase 7)',
    knownIssues: {
      catalog: 'Inventory shows product prices that differ from the catalog',
      sorting: 'Price (low to high) does not show prices in ascending order',
    },
  },
];
