import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@/db/schema";

// Content database connection. Admin authentication is handled separately.
export const db = drizzle(
  neon(process.env.DATABASE_URL || "postgresql://u:p@localhost/db"),
  { schema },
);
