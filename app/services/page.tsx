import Card from "@/components/Card";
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
      <h1>{s.pg_srv_title}</h1>
      {services.map((i) => <Card key={i.slug} i={i} />)}
      {services.length === 0 && <p>{s.pg_srv_empty}</p>}
    </>
  );
}
