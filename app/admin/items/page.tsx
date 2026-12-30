import { asc, and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canPublish } from "@/lib/publish";
import { db } from "@/lib/auth";
import { item } from "@/db/schema";
import { kinds, safeImage } from "@/lib/content";
import { ChevronLeft, Plus } from "lucide-react";
import { guard } from "@/lib/admin";

export const dynamic = "force-dynamic";

async function toggle(data: FormData) {
  "use server";
  await guard();
  const where = and(eq(item.id, Number(data.get("id"))), inArray(item.type, Object.keys(kinds)));
  const [row] = await db.select().from(item).where(where);
  if (!row) return;
  if (row.status !== "published" && !canPublish(row.type, row.body, row.data))
    redirect(`/admin/items/${row.id}?error=${encodeURIComponent("A published review needs its text and the customer’s permission.")}`);
  await db.update(item).set({ status: row.status === "published" ? "draft" : "published", updatedAt: new Date() }).where(where);
  revalidatePath("/", "layout");
}

export default async function Items({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  await guard();
  const { type = "" } = await searchParams;
  const types = Object.hasOwn(kinds, type) ? [type] : Object.keys(kinds);
  const rows = await db.select().from(item).where(inArray(item.type, types)).orderBy(asc(item.type), asc(item.sortOrder), asc(item.id));
  return (
    <>
      <a className="back" href="/admin"><ChevronLeft size={20} />Dashboard</a>
      <h1>Items</h1>
      <nav className="chips" aria-label="Filter">
        <a href="/admin/items" aria-current={types.length > 1 ? "page" : undefined}>All</a>
        {Object.entries(kinds).map(([k, v]) => <a key={k} href={`/admin/items?type=${k}`} aria-current={k === type ? "page" : undefined}>{v}</a>)}
      </nav>
      {!rows.length && <p>Nothing here yet. Add the first one.</p>}
      {rows.length > 0 && <div className="group">
        {rows.map((i) => (
          <div key={i.id} className="row">
            <a className="row tap" style={{ padding: 0 }} href={`/admin/items/${i.id}`}>
              {safeImage(i.imageUrl) ? <img className="icon" src={safeImage(i.imageUrl)} alt="" /> : <span className="icon">{i.title.slice(0, 1).toUpperCase()}</span>}
              <span className="grow">{i.title}<small>{kinds[i.type as keyof typeof kinds]} · {i.status === "published" ? "Live" : "Hidden"}</small></span>
            </a>
            <form action={toggle}>
              <input type="hidden" name="id" value={i.id} />
              <button className="switch" role="switch" aria-checked={i.status === "published"} aria-label={`Show ${i.title} on website`} />
            </form>
          </div>
        ))}
      </div>}
      <div className="dock"><a className="btn primary" href={`/admin/items/new?type=${type}`}><Plus size={20} />Add item</a></div>
    </>
  );
}
