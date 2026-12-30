import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type CardItem = { slug: string; title: string; body: string; image: string; note?: string; category?: string };

export default function Card({ i }: { i: CardItem }) {
  return (
    <Link href={`/item/${i.slug}`} className="card mt-3 flex items-center gap-3 !p-2">
      {i.image && <img src={i.image} alt="" loading="lazy" className="size-24 shrink-0 rounded-xl object-cover" />}
      <span className="min-w-0 flex-1 p-1">
        <strong className="block">{i.title}</strong>
        <span className="line-clamp-3 text-sm text-[var(--muted)]">{i.body}</span>
        {i.note && <span className="mt-1 block text-sm font-bold">{i.note}</span>}
      </span>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--soft)]"><ArrowRight size={18} /></span>
    </Link>
  );
}
