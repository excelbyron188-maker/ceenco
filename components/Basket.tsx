"use client";
import { useText } from "@/components/Text";
import { useEffect, useRef, useState } from "react";
import { ShoppingBasket } from "lucide-react";
import { fill, waLink } from "@/lib/whatsapp";

type Line = { slug: string; title: string; qty: number };
const read = (): Line[] => {
  try { const v = JSON.parse(localStorage.getItem("basket") || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
};
const write = (lines: Line[]) => {
  try { localStorage.setItem("basket", JSON.stringify(lines)); } catch {}
  window.dispatchEvent(new CustomEvent("basket", { detail: lines }));
};

export function AddButton({ slug, title }: { slug: string; title: string }) {
  const t = useText();
  const [added, setAdded] = useState(false);
  function add() {
    const lines = read();
    const found = lines.find((l) => l.slug === slug);
    if (found) found.qty += 1; else lines.push({ slug, title, qty: 1 });
    write(lines);
    setAdded(true);
  }
  return <button type="button" className="btn outline" onClick={add}>{added ? t.fm_added : t.fm_add}</button>;
}

export default function Basket({ number, template }: { number: string; template: string }) {
  const t = useText();
  const [lines, setLines] = useState<Line[]>([]);
  const sheet = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    setLines(read());
    const update = (e: Event) => setLines((e as CustomEvent<Line[]>).detail);
    window.addEventListener("basket", update);
    return () => window.removeEventListener("basket", update);
  }, []);
  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const v = {
      name: String(data.get("name") ?? ""),
      location: String(data.get("location") ?? ""),
      details: String(data.get("details") ?? ""),
    };
    const items = lines.map((l) => `- ${l.title} x ${l.qty}`).join("\n");
    window.open(waLink(number, fill(template, { ...v, items })), "_blank", "noopener");
  }
  if (!number) return null;
  return (
    <>
      {lines.length > 0 && (
        <button type="button" className="btn basket" onClick={() => sheet.current?.showModal()}>
          <ShoppingBasket size={18} /> {t.fm_basket}
          <span key={lines.reduce((n, l) => n + l.qty, 0)} className="count">{lines.reduce((n, l) => n + l.qty, 0)}</span>
        </button>
      )}
      <dialog ref={sheet} className="sheet" aria-label={t.fm_basket_title}>
        <h2>{t.fm_basket_title}</h2>
        {lines.length === 0 && <p>{t.fm_basket_empty}</p>}
        {lines.map((l) => (
          <div key={l.slug} className="card mt-3 flex justify-between gap-3">
            <span className="self-center">{l.title}</span>
            <span className="ml-auto flex items-center gap-1">
              {([-1, 1] as const).map((d) => <button key={d} type="button" className="step" aria-label={`${d < 0 ? "Fewer" : "More"}: ${l.title}`} disabled={l.qty + d < 1} onClick={() => write(lines.map((x) => (x.slug === l.slug ? { ...x, qty: x.qty + d } : x)))} style={{ order: d }}>{d < 0 ? "−" : "+"}</button>)}
              <output className="w-7 text-center font-bold">{l.qty}</output>
            </span>
            <button type="button" onClick={() => write(lines.filter((x) => x.slug !== l.slug))}>{t.fm_remove}</button>
          </div>
        ))}
        {lines.length > 0 && (
          <form onSubmit={send} className="mt-4 grid gap-3">
            <label>{t.fm_name}<input name="name" required autoComplete="name" /></label>
            <label>{t.fm_location}<input name="location" required /></label>
            <label>{t.fm_details}<textarea name="details" rows={2} /></label>
            <button className="btn">{t.fm_continue}</button>
          </form>
        )}
        <button type="button" className="w-full p-3" onClick={() => sheet.current?.close()}>{t.fm_close}</button>
      </dialog>
    </>
  );
}
