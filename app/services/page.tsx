import Card from "@/components/Card";
import PageHero from "@/components/PageHero";
import { toCard } from "@/lib/catalog";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: (await getContent()).s.gn_services, alternates: { canonical: "/services" } };
}

export default async function Services() {
  const { s, items } = await getContent();
  const services = items.filter((i) => i.type === "service").map((i) => toCard(i, s.fm_noprice));
  return (
    <>
      <PageHero eyebrow="SUPPORT FROM START TO SWITCH-ON" title={s.pg_srv_title} description="From the first conversation to installation and ongoing support, get practical guidance at every stage of your solar journey." image="https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1400&q=85" index="02"/>
      <div id="page-content" className="page-content">
        <div className="page-section-intro"><span className="section-kicker">HOW WE HELP</span><h2>Good work is in<br/><em>the details.</em></h2><p>Explore the services that help you plan confidently, install safely and get the best from your energy system.</p></div>
        <div className="page-card-list">{services.map((i) => <Card key={i.slug} i={i} />)}</div>
        {services.length === 0 && <p>{s.pg_srv_empty}</p>}
      </div>
    </>
  );
}
