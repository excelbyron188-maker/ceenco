// Saves website content (not the admin login) to backups/. Photos stay in Cloudinary.
import { mkdirSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
try { process.loadEnvFile(".env.local"); } catch {}
if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL first.");
const sql = neon(process.env.DATABASE_URL);
const data = { setting: await sql.query("SELECT * FROM setting"), item: await sql.query("SELECT * FROM item ORDER BY id") };
mkdirSync("backups", { recursive: true });
const file = `backups/content-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
writeFileSync(file, JSON.stringify(data, null, 2));
console.log(`Saved ${file}: ${data.setting.length} settings, ${data.item.length} items.`);
