import { cache } from "react";
import { asc, and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/auth";
import { item, setting } from "@/db/schema";
import { isWord, words } from "@/lib/text";

// [key, admin label, default]. Empty value = hidden on the site.
export const fields = [
  ...words,
  ["whatsapp_main", "WhatsApp number", ""],
  ["whatsapp_sales", "Sales WhatsApp (optional)", ""],
  ["badge", "Badge", "1,000+ Completed Projects"],
  ["headline", "Headline", "Your Energy. Your Control."],
  ["headline_accent", "Headline, green part", "Your Clean Future."],
  ["intro_text", "Intro text", "Switch to smart sustainable energy solutions that reduce bills, protect the planet, and future-proof your home or business."],
  ["hero_image", "Hero image (Cloudinary link)", ""],
  ["stat_label", "Stat card label", ""],
  ["stat_value", "Stat card value", ""],
  ["cta_label", "Main button", "Get Started"],
  ["demo_url", "Demo video link (https)", ""],
  ["demo_label", "Demo button", "Watch demo"],
  ["rating", "Rating (real only, e.g. 4.8)", ""],
  ["rating_text", "Rating caption", ""],
  ["about", "About us", "Ceenco Solar Limited has been providing solar energy in Nigeria since 2019."],
  ["template_quote", "Quote message", "Hello Ceenco Solar, I would like a quote for {product}. My name is {name}. Location: {location}. {details}"],
  ["savings", "Savings banner (real figures only)", ""],
  ["template_product", "Product message", "Hello Ceenco Solar, I am interested in {product}.\n{link}"],
  ["template_service", "Service message", "Hello Ceenco Solar, I would like to book {service}.\n{link}"],
  ["template_basket", "Basket message", "Hello Ceenco Solar, please send me a quote for:\n{items}\nMy name is {name}. Location: {location}.\n{details}"],
  ["template_review", "Review message", "Hello Ceenco Solar, here is my review.\nName: {name}\nLocation: {location}\nRating: {rating} out of 5\n{details}"],
  ["whatsapp_support", "Support WhatsApp (optional)", ""],
  ["phone", "Phone number for calls", ""],
  ["email", "Email", ""],
  ["address", "Address", ""],
  ["hours", "Opening hours", ""],
  ["map_url", "Google Maps link", ""],
  ["facebook", "Facebook link", ""],
  ["instagram", "Instagram link", ""],
  ["tiktok", "TikTok link", ""],
  ["sun_hours", "Calculator: sun hours a day", "4.5"],
  ["template_survey", "Site survey message", "Hello Ceenco Solar, I would like a site survey.\nName: {name}\nLocation: {location}\n{details}"],
  ["template_support", "Support message", "Hello Ceenco Solar, I need support.\nName: {name}\nLocation: {location}\n{details}"],
  ["template_calculator", "Calculator message", "Hello Ceenco Solar, here is my solar estimate. Please advise.\n{details}"],
] as const;
export const kinds = { step: "How it works", project: "Projects", faq: "Questions", solution: "Solution", product: "Product", service: "Service", package: "Package", team: "Team member", review: "Customer review" } as const;

export const getContent = cache(async () => {
  const s: Record<string, string> = Object.fromEntries(fields.map(([k, , d]) => [k, d]));
  if (!process.env.DATABASE_URL) return { s, items: [] as (typeof item.$inferSelect)[] };
  const [rows, items] = await Promise.all([
    db.select().from(setting),
    db.select().from(item).where(and(eq(item.status, "published"), inArray(item.type, Object.keys(kinds)))).orderBy(asc(item.sortOrder), asc(item.id)),
  ]);
  for (const r of rows) if (r.value.trim() || !isWord(r.key)) s[r.key] = r.value;
  return { s, items };
});
// Valid Cloudinary links only, resized and compressed for phones.
export const safeImage = (u?: string | null) => {
  if (!u?.startsWith("https://res.cloudinary.com/")) return "";
  return u.includes("/upload/f_auto") ? u : u.replace("/image/upload/", "/image/upload/f_auto,q_auto,c_limit,w_1200/");
};
