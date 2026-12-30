"use client";
import { useText } from "@/components/Text";
import { useState } from "react";
import Card, { type CardItem } from "./Card";

export default function Catalog({ items }: { items: CardItem[] }) {
  const t = useText();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))] as string[];
  const shown = items.filter((i) => (!category || i.category === category) && `${i.title} ${i.body}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <input type="search" aria-label={t.fm_search} placeholder={t.fm_search} value={q} onChange={(e) => setQ(e.target.value)} />
      {categories.length > 0 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {["", ...categories].map((c) => (
            <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full border border-[var(--line)] px-4 py-2 text-sm ${category === c ? "bg-[var(--brand)] text-white" : "bg-white"}`}>
              {c || t.fm_all}
            </button>
          ))}
        </div>
      )}
      {shown.map((i) => <Card key={i.slug} i={i} />)}
      {shown.length === 0 && <p>{t.fm_nomatch}</p>}
    </>
  );
}
