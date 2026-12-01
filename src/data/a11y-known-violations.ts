/** Pages covered by the accessibility suite. */
export type A11yPage = "login" | "inventory" | "cart" | "checkoutInfo";

/**
 * Accessibility violations (axe rule ids) already known on each page.
 * Like the user defect register: the suite fails on NEW violations, and also when a
 * known one disappears, so this list always matches reality. Fill it from the
 * attached axe results, not from guesses.
 */
export const KNOWN_A11Y_VIOLATIONS: Record<A11yPage, readonly string[]> = {
  login: [],
  inventory: [],
  cart: [],
  checkoutInfo: [],
};
