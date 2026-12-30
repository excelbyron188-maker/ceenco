import { pgTable, text, integer, bigint, serial, jsonb, unique, timestamp } from "drizzle-orm/pg-core";

const time = (n: string) => timestamp(n).notNull().defaultNow();

export const setting = pgTable("setting", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});

export const item = pgTable("item", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  imageUrl: text("image_url"),
  priceKobo: bigint("price_kobo", { mode: "number" }),
  data: jsonb("data").notNull().default({}),
  status: text("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: time("created_at"),
  updatedAt: time("updated_at"),
}, (t) => [unique().on(t.type, t.slug)]);
