import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type CardItem = { slug: string; title: string; body: string; image: string; note?: string; category?: string };

const photo = (i: CardItem) => {
  if (i.image) return i.image;
  const text = `${i.title} ${i.body} ${i.category || ""}`.toLowerCase();
  if (/battery|storage|backup|lithium/.test(text))
    return "https://images.unsplash.com/photo-1592833159155-c62df1b65634?auto=format&fit=crop&w=1000&q=85";
  if (/inverter|smart|monitor|control|system/.test(text))
    return "https://images.unsplash.com/photo-1558008258-3256797b43f3?auto=format&fit=crop&w=1000&q=85";
  if (/commercial|business|office|factory|industrial/.test(text))
    return "https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1000&q=85";
  if (/install|maintenance|repair|engineer|technician|service/.test(text))
    return "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1000&q=85";
  return "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1000&q=85";
};

export default function Card({ i }: { i: CardItem }) {
  return (
    <Link href={`/item/${i.slug}`} className="card mt-3 flex items-center gap-3 !p-2">
      <img src={photo(i)} alt={i.title} loading="lazy" className="size-24 shrink-0 rounded-xl object-cover" />
      <span className="min-w-0 flex-1 p-1">
        <strong className="block">{i.title}</strong>
        <span className="line-clamp-3 text-sm text-[var(--muted)]">{i.body}</span>
        {i.note && <span className="mt-1 block text-sm font-bold">{i.note}</span>}
      </span>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--soft)]"><ArrowRight size={18} /></span>
    </Link>
  );
}
