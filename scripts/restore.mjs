// Usage: npm run restore -- backups/file.json  (adds or overwrites; never deletes)
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
try { process.loadEnvFile(".env.local"); } catch {}
const file = process.argv[2];
if (!process.env.DATABASE_URL || !file) throw new Error("Set DATABASE_URL and give a backup file.");
const sql = neon(process.env.DATABASE_URL);
const data = JSON.parse(readFileSync(file, "utf8"));
for (const r of data.setting)
  await sql.query("INSERT INTO setting (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [r.key, r.value]);
for (const r of data.item)
  await sql.query(`INSERT INTO item (type, slug, title, body, image_url, price_kobo, data, status, sort_order) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
    ON CONFLICT (type, slug) DO UPDATE SET title=EXCLUDED.title, body=EXCLUDED.body, image_url=EXCLUDED.image_url, price_kobo=EXCLUDED.price_kobo, data=EXCLUDED.data, status=EXCLUDED.status, sort_order=EXCLUDED.sort_order`,
    [r.type, r.slug, r.title, r.body, r.image_url, r.price_kobo, JSON.stringify(r.data), r.status, r.sort_order]);
console.log("Restored.");
