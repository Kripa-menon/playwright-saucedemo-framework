import { randomUUID } from "node:crypto";

export interface NewUser {
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

/**
 * A brand-new user for every test: unique email, generated password.
 * Tests never share accounts, so they can run in parallel and be re-run safely.
 */
export function buildNewUser(): NewUser {
  const id = randomUUID().slice(0, 8);
  return {
    name: `QA User ${id}`,
    firstName: "QA",
    lastName: `User${id}`,
    email: `qa.${id}@example.com`,
    password: `Pw-${randomUUID()}`,
  };
}
