import Basket from "@/components/Basket";
import Card from "@/components/Card";
import Catalog from "@/components/Catalog";
import { toCard } from "@/lib/catalog";
import { getContent } from "@/lib/content";
import { toNigerian } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: (await getContent()).s.gn_solutions, alternates: { canonical: "/solutions" } };
}

export default async function Solutions() {
  const { s, items } = await getContent();
  const of = (t: string) => items.filter((i) => i.type === t).map((i) => toCard(i, s.fm_noprice));
  return (
    <>
      <h1>{s.pg_sol_title}</h1>
      <p>{s.pg_sol_intro}</p>
      {of("solution").map((i) => <Card key={i.slug} i={i} />)}
      {s.savings && <p className="card !bg-[var(--soft)] font-bold !text-[var(--ink)]">{s.savings}</p>}
      {of("package").length > 0 && <section><h2>{s.pg_packages}</h2>{of("package").map((i) => <Card key={i.slug} i={i} />)}</section>}
      {of("product").length > 0 && <section><h2 className="mb-3">{s.pg_products}</h2><Catalog items={of("product")} /></section>}
      {!items.some((i) => ["solution", "package", "product"].includes(i.type)) && <p>{s.pg_sol_empty}</p>}
      <Basket number={toNigerian(s.whatsapp_sales) || toNigerian(s.whatsapp_main)} template={s.template_basket} />
    </>
  );
}
