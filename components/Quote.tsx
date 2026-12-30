"use client";
import { useText } from "@/components/Text";
import { useRef } from "react";
import { fill, waLink } from "@/lib/whatsapp";

export default function Quote({ number, template, label }: { number: string; template: string; label: string }) {
  const t = useText();
  const sheet = useRef<HTMLDialogElement>(null);
  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    window.open(waLink(number, fill(template, v)), "_blank", "noopener");
  }
  return (
    <>
      <button type="button" className="btn" onClick={() => sheet.current?.showModal()}>{label} →</button>
      <dialog ref={sheet} className="sheet" aria-labelledby="quote-title">
        <form onSubmit={send} className="grid gap-3">
          <h2 id="quote-title">{t.fm_quote_title}</h2>
          <label>{t.fm_need}<input name="product" required placeholder={t.fm_example} /></label>
          <label>{t.fm_name}<input name="name" required autoComplete="name" /></label>
          <label>{t.fm_location}<input name="location" required /></label>
          <label>{t.fm_details}<textarea name="details" rows={3} /></label>
          <p className="text-sm">{t.fm_photos}</p>
          <button className="btn">{t.fm_continue}</button>
          <button type="button" className="p-3" onClick={() => sheet.current?.close()}>{t.fm_close}</button>
        </form>
      </dialog>
    </>
  );
}
