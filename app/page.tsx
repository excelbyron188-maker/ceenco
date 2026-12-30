import Quote from "@/components/Quote";
import { getContent, safeImage } from "@/lib/content";
import { toNigerian } from "@/lib/whatsapp";
import { Play, Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { s, items } = await getContent();
  const number = toNigerian(s.whatsapp_sales) || toNigerian(s.whatsapp_main);
  const hero = safeImage(s.hero_image);
  const of = (t: string) => items.filter((i) => i.type === t);
  const stars = Math.min(5, Math.max(0, Number(s.rating) || 0));
  const business = {
    "@context": "https://schema.org", "@type": "LocalBusiness", name: s.gn_company,
    url: process.env.BETTER_AUTH_URL, telephone: s.phone || undefined, email: s.email || undefined,
    address: s.address || undefined, sameAs: [s.facebook, s.instagram, s.tiktok].filter(Boolean),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business).replace(/</g, "\\u003c") }} />
      {s.badge && <span className="inline-flex items-center gap-2 rounded-full bg-[var(--soft)] px-4 py-2 text-sm font-semibold"><i className="size-2.5 rounded-full bg-[var(--brand)]" />{s.badge}</span>}
      <h1 className="mt-6 !text-[clamp(32px,10vw,44px)]">{s.headline} <span className="block text-[var(--brand)]">{s.headline_accent}</span></h1>
      <p>{s.intro_text}</p>
      {(hero || (s.stat_value && s.stat_label)) && (
        <div className="relative mt-4">
          {hero && <img src={hero} alt={s.gn_hero_alt} fetchPriority="high" className="w-full rounded-xl" />}
          {s.stat_value && s.stat_label && (
            <div className={`card w-fit ${hero ? "absolute right-2 top-2" : ""}`}>
              <small>{s.stat_label}</small><strong className="block text-2xl">{s.stat_value}</strong>
            </div>
          )}
        </div>
      )}
      <div className="flex flex-col items-start">
        {number && <Quote number={number} template={s.template_quote} label={s.cta_label} />}
        {s.demo_url.startsWith("https://") && (
          <a className="btn outline" href={s.demo_url} target="_blank" rel="noopener noreferrer"><Play size={16} fill="currentColor" />{s.demo_label}</a>
        )}
      </div>
      {stars > 0 && s.rating_text && (
        <div className="mt-6">
          <div className="flex items-center gap-1" role="img" aria-label={`Rated ${s.rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={20} color="#FFC21A" fill={n <= Math.round(stars) ? "#FFC21A" : "none"} />)}
            <strong className="ml-2">{s.rating}</strong>
          </div>
          <p className="!mt-1 text-sm">{s.rating_text}</p>
        </div>
      )}
      {of("step").length > 0 && (
        <section><h2>{s.pg_steps}</h2>
          <ol className="list-decimal pl-5">{of("step").map((i) => <li key={i.id} className="mt-4"><strong>{i.title}</strong><p className="!mt-1">{i.body}</p></li>)}</ol>
        </section>
      )}
      {of("project").length > 0 && (
        <section><h2>{s.pg_projects}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">{of("project").map((i) => (
            <article key={i.id} className="card">
              {safeImage(i.imageUrl) && <img src={safeImage(i.imageUrl)} alt={i.title} loading="lazy" className="mb-3 w-full rounded-xl" />}
              <h3 className="font-bold">{i.title}</h3><p className="!mt-1">{i.body}</p>
            </article>))}
          </div>
        </section>
      )}
      {of("faq").length > 0 && (
        <section><h2>{s.pg_faq}</h2>
          {of("faq").map((i) => <details key={i.id} className="card mt-3"><summary className="font-semibold">{i.title}</summary><p>{i.body}</p></details>)}
        </section>
      )}
      {s.about && <section><h2>{s.pg_about}</h2><p className="whitespace-pre-line">{s.about}</p></section>}
    </>
  );
}
