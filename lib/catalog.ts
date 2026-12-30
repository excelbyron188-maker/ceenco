import type { item } from "@/db/schema";
import { safeImage } from "@/lib/content";
import { price } from "@/lib/price";

type Row = typeof item.$inferSelect;
export const details = (i: Row) => i.data as { category?: string; stock?: string };
export const toCard = (i: Row, noPrice: string) => ({
  slug: i.slug, title: i.title, body: i.body, image: safeImage(i.imageUrl) || "", category: details(i).category,
  note: i.type === "product" || i.type === "package" ? [i.priceKobo == null ? noPrice : price(i.priceKobo), details(i).stock].filter(Boolean).join(", ") : "",
});
