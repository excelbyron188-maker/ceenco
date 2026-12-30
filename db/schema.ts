import { pgTable, text, timestamp, boolean, integer, bigint, serial, jsonb, unique } from "drizzle-orm/pg-core";

const id = () => text("id").primaryKey();
const time = (n: string) => timestamp(n).notNull().defaultNow();
const owner = () => text("user_id").notNull().references(() => user.id, { onDelete: "cascade" });

export const user = pgTable("user", {
  id: id(), name: text("name").notNull(), email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false), image: text("image"),
  singleton: boolean("singleton").notNull().default(true).unique(), // only one admin
  createdAt: time("created_at"), updatedAt: time("updated_at"),
});
export const session = pgTable("session", {
  id: id(), userId: owner(), token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(), ipAddress: text("ip_address"), userAgent: text("user_agent"),
  createdAt: time("created_at"), updatedAt: time("updated_at"),
});
export const account = pgTable("account", {
  id: id(), userId: owner(), accountId: text("account_id").notNull(), providerId: text("provider_id").notNull(),
  accessToken: text("access_token"), refreshToken: text("refresh_token"), idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"), refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"), password: text("password"),
  createdAt: time("created_at"), updatedAt: time("updated_at"),
});
export const verification = pgTable("verification", {
  id: id(), identifier: text("identifier").notNull(), value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(), createdAt: time("created_at"), updatedAt: time("updated_at"),
});
export const rateLimit = pgTable("rate_limit", {
  id: id(), key: text("key").unique(), count: integer("count"), lastRequest: bigint("last_request", { mode: "number" }),
});
export const setting = pgTable("setting", { key: text("key").primaryKey(), value: text("value").notNull().default("") });
export const item = pgTable("item", {
  id: serial("id").primaryKey(), type: text("type").notNull(), slug: text("slug").notNull(),
  title: text("title").notNull(), body: text("body").notNull().default(""), imageUrl: text("image_url"),
  priceKobo: bigint("price_kobo", { mode: "number" }), data: jsonb("data").notNull().default({}),
  status: text("status").notNull().default("draft"), sortOrder: integer("sort_order").notNull().default(0),
  createdAt: time("created_at"), updatedAt: time("updated_at"),
}, (t) => [unique().on(t.type, t.slug)]);
