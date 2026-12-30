import { Star } from "lucide-react";
import ReviewForm from "@/components/ReviewForm";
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
  return (
    <>
      <h1>{s.pg_rev_title}</h1>
      <p>{s.pg_rev_intro}</p>
      {of("team").length > 0 && (
        <div className="mt-5 grid grid-cols-3 gap-3">
          {of("team").map((i) => (
            <figure key={i.id} className="text-center">
              {safeImage(i.imageUrl) && <img src={safeImage(i.imageUrl)} alt={i.title} loading="lazy" className="aspect-[2/3] w-full rounded-xl bg-[var(--soft)] object-cover" />}
              <figcaption className="mt-2 text-xs"><strong className="block">{i.title}</strong>{i.body}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {of("review").map((i) => {
        const d = i.data as { rating?: number; category?: string };
        return (
          <blockquote key={i.id} className="card mt-4">
            {d.rating && (
              <div className="flex gap-1" role="img" aria-label={`${d.rating} ${s.fm_outof}`}>
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} color="#FFC21A" fill={n <= d.rating! ? "#FFC21A" : "none"} />)}
              </div>
            )}
            <p className="whitespace-pre-line">“{i.body}”</p>
            <footer className="mt-3 flex items-center gap-3 text-sm">
              {safeImage(i.imageUrl) && <img src={safeImage(i.imageUrl)} alt="" className="size-11 rounded-full object-cover" />}
              <span><strong className="block">{i.title}</strong>{d.category}</span>
            </footer>
          </blockquote>
        );
      })}
      {of("review").length === 0 && <p>{s.pg_rev_empty}</p>}
      {number && <ReviewForm number={number} template={s.template_review} />}
      {of("project").length > 0 && (
        <section><h2>{s.pg_projects}</h2>
          {of("project").map((i) => {
            const place = (i.data as { category?: string }).category;
            return (
              <article key={i.id} className="card mt-3">
                {safeImage(i.imageUrl) && <img src={safeImage(i.imageUrl)} alt={i.title} loading="lazy" className="mb-3 w-full rounded-xl" />}
                <h3 className="font-bold">{i.title}</h3>
                {place && <small>{place}</small>}
                <p className="!mt-1">{i.body}</p>
              </article>
            );
          })}
        </section>
      )}
    </>
  );
}
