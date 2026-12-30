export default function robots() {
  const base = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/setup", "/api"] }, sitemap: `${base}/sitemap.xml` };
}
