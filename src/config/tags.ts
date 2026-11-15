/**
 * Test tags used with Playwright's `tag` option and `--grep`.
 * Keeping them in one place prevents typos like '@smok' silently excluding tests.
 */
export const TAGS = {
  smoke: "@smoke",
  regression: "@regression",
} as const;
