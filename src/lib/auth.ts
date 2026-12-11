import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import { account, session, user, verification } from "@/db/schema";

/** Emails listed in ADMIN_EMAILS become admins when they sign up. */
function isAdminEmail(email: string) {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      // Never settable from sign-up input: roles change only through the
      // admin portal (or ADMIN_EMAILS at sign-up).
      role: { type: "string", required: false, defaultValue: "customer", input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (data) => ({
          data: { ...data, role: isAdminEmail(data.email) ? "admin" : "customer" },
        }),
      },
    },
  },
  // The site uses trailing-slash URLs, so /api/auth/x is redirected to /api/auth/x/.
  advanced: { skipTrailingSlashes: true },
  // Must be last: lets server actions set the session cookie.
  plugins: [nextCookies()],
});
