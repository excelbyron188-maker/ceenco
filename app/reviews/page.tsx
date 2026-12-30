import { Star } from "lucide-react";
import ReviewForm from "@/components/ReviewForm";
import PageHero from "@/components/PageHero";
import { getContent, safeImage } from "@/lib/content";
import { toNigerian } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: (await getContent()).s.gn_reviews, alternates: { canonical: "/reviews" } };
}

export default async function Reviews() {
  const { s, items } = await getContent();
  const of = (t: string) => items.filter((i) => i.type === t);
  const number = toNigerian(s.whatsapp_main) || toNigerian(s.whatsapp_sales);
  const reviews = of("review");
  return (
    <>
      <PageHero eyebrow="REAL EXPERIENCES MATTER" title={s.pg_rev_title} description={s.pg_rev_intro} image="https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1400&q=85" index="03"/>
      <div id="page-content" className="page-content">
        {of("team").length > 0 && <section className="page-content-section"><div className="page-section-intro"><span className="section-kicker">THE PEOPLE BEHIND THE WORK</span><h2>Meet the people<br/><em>powering progress.</em></h2><p>Good solar decisions come from people who listen, plan carefully and care about the result.</p></div><div className="team-grid">{of("team").map((i) => <figure key={i.id} className="team-card">{safeImage(i.imageUrl) ? <img src={safeImage(i.imageUrl)} alt={i.title} loading="lazy"/> : <div className="team-placeholder">{i.title.split(" ").map(x=>x[0]).slice(0,2).join("")}</div>}<figcaption><strong>{i.title}</strong><span>{i.body}</span></figcaption></figure>)}</div></section>}
        <section className="page-content-section"><div className="page-section-intro compact"><span className="section-kicker">CUSTOMER STORIES</span><h2>Experiences worth<br/><em>sharing.</em></h2><p>Hear directly from customers about their experience with Ceenco Solar.</p></div>
          <div className="review-grid">{reviews.map((i) => { const d = i.data as { rating?: number; category?: string }; return <blockquote key={i.id} className="review-card"><div className="review-stars" role="img" aria-label={`${d.rating || 5} ${s.fm_outof}`}>{[1,2,3,4,5].map((n)=><Star key={n} size={16} fill={n <= (d.rating || 5) ? "currentColor" : "none"}/>)}</div><p>“{i.body}”</p><footer>{safeImage(i.imageUrl) && <img src={safeImage(i.imageUrl)} alt="" loading="lazy"/>}<span><strong>{i.title}</strong><small>{d.category || "Ceenco customer"}</small></span></footer></blockquote>;})}</div>
          {reviews.length === 0 && <p>{s.pg_rev_empty}</p>}
          {number && <ReviewForm number={number} template={s.template_review} />}
        </section>
        {of("project").length > 0 && <section className="page-content-section"><div className="page-section-intro compact"><span className="section-kicker">WORK THAT SPEAKS</span><h2>{s.pg_projects}</h2></div><div className="review-project-grid">{of("project").map((i,index)=><article key={i.id} className="review-project-card">{safeImage(i.imageUrl) ? <img src={safeImage(i.imageUrl)} alt={i.title} loading="lazy"/> : <img src={index%2===0?"https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=80":"https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=900&q=80"} alt="" loading="lazy"/>}<div><small>CEENCO PROJECT / 0{index+1}</small><h3>{i.title}</h3><p>{i.body}</p></div></article>)}</div></section>}
      </div>
    </>
  );
}
