import path from "node:path";
import { USERS } from "../data/users";

/** Folder for saved login sessions. Gitignored: it contains session cookies. */
export const AUTH_DIR = path.resolve(process.cwd(), "playwright/.auth");

/** One saved session file per user, e.g. playwright/.auth/problem_user.json */
export function storageStateFor(username: string): string {
  return path.join(AUTH_DIR, `${username}.json`);
}

export const STANDARD_USER_STATE = storageStateFor(USERS.standard);
