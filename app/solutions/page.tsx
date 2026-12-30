import Basket from "@/components/Basket";
import Card from "@/components/Card";
import Catalog from "@/components/Catalog";
import PageHero from "@/components/PageHero";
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
      <PageHero eyebrow="DESIGNED AROUND YOUR NEEDS" title={s.pg_sol_title} description={s.pg_sol_intro} image="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=85" index="01"/>
      <div id="page-content" className="page-content">
        <div className="page-section-intro"><span className="section-kicker">FIND YOUR FIT</span><h2>Energy that works<br/><em>the way you do.</em></h2><p>Start with the space you want to power. We’ll help you explore the right combination of solar generation, storage and supporting equipment.</p></div>
        <div className="page-card-list">{of("solution").map((i) => <Card key={i.slug} i={i} />)}</div>
        {s.savings && <p className="card !bg-[var(--soft)] font-bold !text-[var(--ink)]">{s.savings}</p>}
        {of("package").length > 0 && <section className="page-content-section"><div className="page-section-intro compact"><span className="section-kicker">READY-MADE OPTIONS</span><h2>{s.pg_packages}</h2></div>{of("package").map((i) => <Card key={i.slug} i={i} />)}</section>}
        {of("product").length > 0 && <section className="page-content-section"><div className="page-section-intro compact"><span className="section-kicker">EQUIPMENT SELECTION</span><h2>{s.pg_products}</h2></div><Catalog items={of("product")} /></section>}
        {!items.some((i) => ["solution", "package", "product"].includes(i.type)) && <p>{s.pg_sol_empty}</p>}
      </div>
      <Basket number={toNigerian(s.whatsapp_sales) || toNigerian(s.whatsapp_main)} template={s.template_basket} />
    </>
  );
}
