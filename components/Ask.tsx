"use client";
import { useText } from "@/components/Text";
import { useRef } from "react";
import { fill, waLink } from "@/lib/whatsapp";

type Props = { label: string; number: string; template: string; ask: string; children: React.ReactNode };
export default function Ask({ label, number, template, ask, children }: Props) {
  const t = useText();
  const sheet = useRef<HTMLDialogElement>(null);
  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const v = {
      name: String(data.get("name") ?? ""),
      location: String(data.get("location") ?? ""),
      details: String(data.get("details") ?? ""),
    };
    window.open(waLink(number, fill(template, { ...v, product: v.details, service: v.details })), "_blank", "noopener");
  }
  return (
    <>
      <button type="button" className="tile" onClick={() => sheet.current?.showModal()}>{children}{label}</button>
      <dialog ref={sheet} className="sheet" aria-label={label}>
        <form onSubmit={send} className="grid gap-3">
          <h2>{label}</h2>
          <label>{t.fm_name}<input name="name" required autoComplete="name" /></label>
          <label>{t.fm_location}<input name="location" required /></label>
          <label>{ask}<textarea name="details" required rows={3} /></label>
          <p className="text-sm">{t.fm_photos}</p>
          <button className="btn">{t.fm_continue}</button>
          <button type="button" className="p-3" onClick={() => sheet.current?.close()}>{t.fm_close}</button>
        </form>
      </dialog>
    </>
  );
}
