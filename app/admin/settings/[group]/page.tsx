import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/auth";
import { setting } from "@/db/schema";
import { getContent } from "@/lib/content";
import { canUpload, guard, upload } from "@/lib/admin";
import { groups, groupFields } from "@/lib/groups";
import PhotoInput from "@/components/PhotoInput";
import Save from "@/components/Save";
import { toNigerian } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";
type Group = keyof typeof groups;
const links = ["demo_url", "map_url", "facebook", "instagram", "tiktok"];
const long = ["intro_text", "about", "address", "hours"];

async function save(group: Group, data: FormData) {
  "use server";
  await guard();
  if (!Object.hasOwn(groups, group)) return;
  const fail = (m: string): never => redirect(`/admin/settings/${group}?error=${encodeURIComponent(m)}`);
  const values = groupFields(group).map(([key, label]) => {
    const value = String(data.get(key) ?? "").replace(/\r\n/g, "\n").trim();
    if (value && key.startsWith("whatsapp_") && !toNigerian(value)) fail(`${label}: enter a Nigerian number.`);
    if (value && links.includes(key) && !value.startsWith("https://")) fail(`${label}: the link must start with https://`);
    return { key: key as string, value };
  });
  if (group === "home") {
    const image = await upload(data.get("hero_file"));
    if (image.error) fail(image.error);
    const hero = values.find((v) => v.key === "hero_image");
    if (hero && image.url) hero.value = image.url;
  }
  for (const { key, value } of values)
    await db.insert(setting).values({ key, value }).onConflictDoUpdate({ target: setting.key, set: { value } });
  revalidatePath("/", "layout");
  redirect(`/admin/settings/${group}?saved=1`);
}

export default async function Settings({ params, searchParams }: { params: Promise<{ group: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await guard();
  const { group } = await params;
  if (!Object.hasOwn(groups, group)) notFound();
  const g = group as Group;
  const [{ s }, { saved, error }] = await Promise.all([getContent(), searchParams]);
  return (
    <>
      <a className="back" href="/admin">‹ Dashboard</a>
      <h1>{groups[g].title}</h1>
      {saved && <p className="notice" style={{ background: "var(--soft)" }} role="status">Saved.</p>}
      {error && <p className="notice" role="alert">{error} Nothing was saved.</p>}
      {/^(pages|contactText|forms|general|privacy)$/.test(g) && <p>Clear a box to restore the original wording.</p>}
      {g === "messages" && <p>You can use {"{name} {product} {service} {items} {location} {details} {link} {rating}"}.</p>}
      <form action={save.bind(null, g)} className="grid gap-3">
        <div className="fields">
        {groupFields(g).map(([k, label]) => (
          <label key={k}>{label}
            <textarea name={k} defaultValue={s[k]} rows={long.includes(k) || k.startsWith("template_") || (s[k]?.length ?? 0) > 40 || s[k]?.includes("\n") ? 4 : 1} />
          </label>
        ))}
        {g === "home" && canUpload() && <label>Upload a new hero photo (replaces the link above)<PhotoInput name="hero_file" /></label>}
        </div>
        <Save />
      </form>
    </>
  );
}
