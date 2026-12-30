import { getContent } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const base = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
  const { items } = await getContent();
  const pages = items.filter((i) => ["solution", "product", "service", "package"].includes(i.type));
  return [
    ...["", "/solutions", "/services", "/reviews", "/contact", "/privacy"].map((p) => ({ url: base + p })),
    ...pages.map((i) => ({ url: `${base}/item/${i.slug}`, lastModified: i.updatedAt })),
  ];
}
