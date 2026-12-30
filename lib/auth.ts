import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@/db/schema";

// The placeholder lets the site build before keys are added.
export const db = drizzle(neon(process.env.DATABASE_URL || "postgresql://u:p@localhost/db"), { schema });

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
  rateLimit: { enabled: true, storage: "database", customRules: { "/sign-in/email": { window: 900, max: 5 } } },
});
