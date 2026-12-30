import { notFound } from "next/navigation";
import Basket, { AddButton } from "@/components/Basket";
import { details, toCard } from "@/lib/catalog";
import { getContent, safeImage } from "@/lib/content";
import { fill, toNigerian, waLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const i = (await getContent()).items.find((x) => x.slug === slug);
  return i ? { ...(safeImage(i.imageUrl) && { openGraph: { title: i.title, images: safeImage(i.imageUrl) } }), title: i.title, description: i.body.slice(0, 155) || undefined, alternates: { canonical: `/item/${i.slug}` } } : {};
}

export default async function Item({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { s, items } = await getContent();
  const i = items.find((x) => x.slug === slug && ["solution", "product", "service", "package"].includes(x.type));
  if (!i) notFound();
  const card = toCard(i, s.fm_noprice);
  const number = toNigerian(s.whatsapp_sales) || toNigerian(s.whatsapp_main);
  const base = (process.env.BETTER_AUTH_URL || "").replace(/\/$/, "");
  const service = i.type === "service";
  const message = fill(service ? s.template_service : s.template_product, {
    product: i.title, service: i.title, link: base ? `${base}/item/${i.slug}` : "",
  });
  return (
    <>
      {card.image && <img src={card.image} alt={i.title} className="mb-4 w-full rounded-xl" />}
      <h1>{i.title}</h1>
      {card.note && <p className="!text-xl font-bold !text-[var(--ink)]">{card.note}</p>}
      {details(i).category && <p className="text-sm">{details(i).category}</p>}
      <p className="whitespace-pre-line">{i.body}</p>
      <div className="flex flex-col items-start">
        {number && <a className="btn" href={waLink(number, message)} target="_blank" rel="noopener noreferrer">{s.fm_ask}</a>}
        {number && !service && <AddButton slug={i.slug} title={i.title} />}
      </div>
      <Basket number={number} template={s.template_basket} />
    </>
  );
}
