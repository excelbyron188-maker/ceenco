import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BatteryCharging, CheckCircle2, ChevronRight, ClipboardCheck, Home, Sun, Zap } from "lucide-react";
import Basket, { AddButton } from "@/components/Basket";
import Quote from "@/components/Quote";
import { details, toCard } from "@/lib/catalog";
import { getContent, safeImage } from "@/lib/content";
import { fill, toNigerian } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const photoFor = (title: string, body: string, type: string) => {
  const value = `${title} ${body}`.toLowerCase();
  if (/battery|storage|backup|lithium/.test(value)) return "https://images.unsplash.com/photo-1592833159155-c62df1b65634?auto=format&fit=crop&w=1500&q=90";
  if (/inverter|monitor|smart|control/.test(value)) return "https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=1500&q=90";
  if (/office|business|commercial|factory/.test(value)) return "https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1500&q=90";
  if (type === "service" || /install|maintenance|consult|assessment|engineer/.test(value)) return "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1500&q=90";
  return "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1500&q=90";
};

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
  const service = i.type === "service";
  const typeLabel = service ? "SERVICE" : i.type === "product" ? "SOLAR PRODUCT" : i.type === "package" ? "SOLAR PACKAGE" : "ENERGY SOLUTION";
  const section = service ? "Services" : "Solutions";
  const image = safeImage(i.imageUrl) || photoFor(i.title, i.body, i.type);
  const base = (process.env.BETTER_AUTH_URL || "").replace(/\/$/, "");
  const template = fill(service ? s.template_service : s.template_product, {
    product: i.title, service: i.title, link: base ? `${base}/item/${i.slug}` : "",
  });

  return (
    <div className="item-detail-page">
      <div className="item-breadcrumb">
        <Link href="/"><Home size={13}/> Home</Link><ChevronRight size={13}/>
        <Link href={service ? "/services" : "/solutions"}>{section}</Link><ChevronRight size={13}/>
        <span>{i.title}</span>
      </div>

      <section className="item-detail-hero">
        <div className="item-detail-copy">
          <span className="item-detail-kicker"><i/>{typeLabel} <b>·</b> CEENCO SOLAR</span>
          <h1>{i.title}</h1>
          {details(i).category && <span className="item-category">{details(i).category}</span>}
          <p className="item-detail-description">{i.body}</p>
          {card.note && <div className="item-detail-price"><small>INDICATIVE PRICE</small><strong>{card.note}</strong></div>}
          <div className="item-detail-actions">
            {number && <Quote number={number} template={template} label={s.fm_ask || "Ask about this"} topic={i.title}/>}
            {number && !service && <AddButton slug={i.slug} title={i.title}/>}
          </div>
          <span className="item-detail-reassurance"><CheckCircle2 size={15}/> Talk through your requirements before making a decision.</span>
        </div>
        <div className="item-detail-visual">
          <img src={image} alt={i.title} fetchPriority="high"/>
          <div className="item-detail-image-shade"/>
          <span className="item-image-label"><Sun size={15}/> A smarter way to power your space</span>
          <span className="item-image-number">CEENCO / ENERGY {i.type.toUpperCase()}</span>
        </div>
      </section>

      <section className="item-detail-process">
        <div className="item-process-heading"><span className="page-section-kicker">A GOOD PLACE TO BEGIN</span><h2>Let's make the next step <em>clear.</em></h2><p>Every property and energy need is different. Start with a conversation and get guidance based on what matters to your space.</p></div>
        <div className="item-process-grid">
          <article><span><ClipboardCheck size={20}/></span><small>01 / UNDERSTAND</small><h3>Tell us what you need</h3><p>Share a little about your property, current setup and the appliances or equipment you want to power.</p></article>
          <article><span><BatteryCharging size={20}/></span><small>02 / EXPLORE</small><h3>Review suitable options</h3><p>Discuss system choices, compatibility and the questions worth considering before you proceed.</p></article>
          <article><span><Zap size={20}/></span><small>03 / PLAN</small><h3>Agree on a way forward</h3><p>Take the next step with a clearer understanding of the requirements and possible approach.</p></article>
        </div>
      </section>

      <section className="item-detail-bottom">
        <div><span className="page-section-kicker">HAVE A QUESTION?</span><h2>Let's talk about <em>your energy needs.</em></h2><p>Tell Ceenco what you're planning and start a helpful conversation.</p></div>
        {number && <Quote number={number} template={template} label="Start an enquiry" topic={i.title}/>}
        <ArrowRight className="item-bottom-arrow" size={34}/>
      </section>
      <Basket number={number} template={s.template_basket}/>
    </div>
  );
}
