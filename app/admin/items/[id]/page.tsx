import { and, eq, inArray } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/auth";
import { item } from "@/db/schema";
import { kinds, safeImage } from "@/lib/content";
import { canUpload, guard, upload } from "@/lib/admin";
import PhotoInput from "@/components/PhotoInput";
import Save from "@/components/Save";
import { canPublish } from "@/lib/publish";

export const dynamic = "force-dynamic";
const match = (id: number) => and(eq(item.id, id), inArray(item.type, Object.keys(kinds)));
const find = async (id: string) => (/^\d{1,9}$/.test(id) ? (await db.select().from(item).where(match(Number(id))))[0] : undefined);

async function save(id: string, data: FormData) {
  "use server";
  await guard();
  const old = await find(id);
  if (id !== "new" && !old) redirect("/admin/items");
  const get = (k: string) => String(data.get(k) ?? "").trim();
  const fail = (m: string): never => redirect(`/admin/items/${old ? old.id : "new"}?error=${encodeURIComponent(m)}`);
  const type = old?.type ?? get("type");
  const title = get("title");
  const body = get("body");
  const status = get("status") === "published" ? "published" : "draft";
  if (!Object.hasOwn(kinds, type) || !title) fail("Choose a section and enter a title.");
  const amount = get("price").replace(/[₦,\s]/g, "");
  if (amount && !/^\d+(\.\d{1,2})?$/.test(amount)) fail("Enter the price as numbers only.");
  if (get("image") && !safeImage(get("image"))) fail("Use an image link from Cloudinary.");
  const permission = get("permission") === "yes";
  if (status === "published" && !canPublish(type, body, { permission })) fail("A published review needs its text and the customer’s permission.");
  const photo = await upload(data.get("file"));
  if (photo.error) fail(photo.error);
  const rating = Number(get("rating"));
  const values = {
    title, body, status,
    imageUrl: photo.url || get("image") || null,
    priceKobo: amount ? Math.round(Number(amount) * 100) : null,
    sortOrder: Math.trunc(Number(get("order"))) % 100000 || 0,
    data: { ...(old?.data as object), category: get("category"), stock: get("stock"), permission, rating: rating >= 1 && rating <= 5 ? rating : undefined },
    updatedAt: new Date(),
  };
  if (old) await db.update(item).set(values).where(match(old.id));
  else {
    const name = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    await db.insert(item).values({ ...values, type, slug: `${name || "item"}-${crypto.randomUUID().slice(0, 6)}` });
  }
  revalidatePath("/", "layout");
  redirect(`/admin/items?type=${type}`);
}

async function remove(id: number, data: FormData) {
  "use server";
  await guard();
  if (data.get("sure") !== "yes") return;
  await db.delete(item).where(match(id));
  revalidatePath("/", "layout");
  redirect("/admin/items");
}

export default async function Edit({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string; error?: string }> }) {
  await guard();
  const { id } = await params;
  const { type, error } = await searchParams;
  const row = await find(id);
  if (id !== "new" && !row) notFound();
  const d = (row?.data ?? {}) as { category?: string; stock?: string; rating?: number; permission?: boolean };
  return (
    <>
      <a className="back" href="/admin/items">‹ Items</a>
      <h1>{row ? "Edit item" : "Add item"}</h1>
      {error && <p className="notice" role="alert">{error} Nothing was saved.</p>}
      <form action={save.bind(null, id)} className="grid gap-3">
        <div className="fields">
        {row ? <p>{kinds[row.type as keyof typeof kinds]}</p> :
          <label>Section<select name="type" defaultValue={type || "solution"}>{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>}
        <label>Title, question or person’s name<input name="title" defaultValue={row?.title} required /></label>
        <label>Text, answer, job title or review<textarea name="body" rows={5} defaultValue={row?.body} /></label>
        {row && safeImage(row.imageUrl) && <img src={row.imageUrl!} alt="" className="rounded-xl" />}
        <label>Image link (clear it to remove the photo)<input name="image" type="url" defaultValue={row?.imageUrl ?? ""} /></label>
        {canUpload() && <label>Or upload a photo<PhotoInput name="file" /></label>}
        <label>Price in ₦ (empty shows Request price)<input name="price" inputMode="decimal" defaultValue={row?.priceKobo != null ? row.priceKobo / 100 : ""} /></label>
        <label>Category or location<input name="category" defaultValue={d.category} /></label>
        <label>Stock label<input name="stock" defaultValue={d.stock} /></label>
        <label>Review rating<select name="rating" defaultValue={d.rating ?? ""}><option value="">None</option>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>Position (lower numbers show first)<input name="order" type="number" defaultValue={row?.sortOrder ?? 0} /></label>
        <label>Visibility<select name="status" defaultValue={row?.status ?? "published"}><option value="published">Published</option><option value="draft">Hidden</option></select></label>
        <label className="!flex items-center gap-2"><input type="checkbox" name="permission" value="yes" className="!w-auto" defaultChecked={d.permission ?? row?.status === "published"} />Reviews: this is real and the customer allowed us to publish it</label>
        </div>
        <Save />
      </form>
      {row && (
        <form action={remove.bind(null, row.id)} className="mt-10">
          <label className="!flex items-center gap-2"><input type="checkbox" name="sure" value="yes" required className="!w-auto" />Delete this item for good</label>
          <button className="btn danger">Delete</button>
        </form>
      )}
    </>
  );
}
