// Creates the website content tables. Safe to run repeatedly.
import { neon } from "@neondatabase/serverless";
// Load local environment files for standalone script execution. Existing process.env values (e.g. Vercel) are preserved.
try { process.loadEnvFile(".env.local"); } catch {}
try { process.loadEnvFile(".env"); } catch {}
if (!process.env.DATABASE_URL) { console.warn("No DATABASE_URL: tables not created."); process.exit(0); }
const sql = neon(process.env.DATABASE_URL);
const time = "created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()";
const statements = [
  `CREATE TABLE IF NOT EXISTS setting (key text PRIMARY KEY, value text NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS item (id serial PRIMARY KEY, type text NOT NULL, slug text NOT NULL, title text NOT NULL, body text NOT NULL DEFAULT '', image_url text, price_kobo bigint CHECK (price_kobo >= 0), data jsonb NOT NULL DEFAULT '{}', status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')), sort_order integer NOT NULL DEFAULT 0, ${time}, UNIQUE (type, slug))`,
  `INSERT INTO setting (key, value) VALUES ('company_name','Ceenco Solar Limited'), ('founding_year','2019'), ('project_count','1,000+'), ('whatsapp_main',''), ('template_quote','Hello Ceenco Solar, I would like a quote for {product}. My name is {name}. Location: {location}. {details}') ON CONFLICT (key) DO NOTHING`,
];
for (const s of statements) await sql.query(s);
console.log("Database ready.");
