"use client";
import { useText } from "@/components/Text";
import { useRef } from "react";
import { fill, waLink } from "@/lib/whatsapp";

export default function ReviewForm({ number, template }: { number: string; template: string }) {
  const t = useText();
  const sheet = useRef<HTMLDialogElement>(null);
  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const v = {
      name: String(data.get("name") ?? ""),
      location: String(data.get("location") ?? ""),
      rating: String(data.get("rating") ?? ""),
      details: String(data.get("details") ?? ""),
    };
    window.open(waLink(number, fill(template, v)), "_blank", "noopener");
  }
  return (
    <>
      <button type="button" className="btn" onClick={() => sheet.current?.showModal()}>{t.fm_review}</button>
      <dialog ref={sheet} className="sheet" aria-label={t.fm_review}>
        <form onSubmit={send} className="grid gap-3">
          <h2>{t.fm_review}</h2>
          <label>{t.fm_name}<input name="name" required autoComplete="name" /></label>
          <label>{t.fm_location}<input name="location" required /></label>
          <label>{t.fm_rating}<select name="rating" required defaultValue="">
            <option value="" disabled>{t.fm_choose}</option>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {t.fm_outof}</option>)}
          </select></label>
          <label>{t.fm_your_review}<textarea name="details" required rows={4} /></label>
          <button className="btn">{t.fm_continue}</button>
          <button type="button" className="p-3" onClick={() => sheet.current?.close()}>{t.fm_close}</button>
        </form>
      </dialog>
    </>
  );
}
