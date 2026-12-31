"use client";
import { useText } from "@/components/Text";
import { useRef } from "react";
import { ArrowUpRight, CheckCircle2, MapPin, X, Sun } from "lucide-react";
import { fill, waLink } from "@/lib/whatsapp";

export default function Quote({ number, template, label, topic }: { number: string; template: string; label: string; topic?: string }) {
  const t = useText();
  const sheet = useRef<HTMLDialogElement>(null);
  function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const v = {
      product: String(data.get("product") ?? ""),
      name: String(data.get("name") ?? ""),
      location: String(data.get("location") ?? ""),
      details: String(data.get("details") ?? ""),
    };
    window.open(waLink(number, fill(template, { ...v, product: topic || v.product, service: topic || v.product })), "_blank", "noopener");
  }
  return (
    <>
      <button type="button" className="btn" onClick={() => sheet.current?.showModal()}>{label} <ArrowUpRight size={17}/></button>
      <dialog ref={sheet} className="sheet enquiry-sheet" aria-labelledby="quote-title">
        <div className="enquiry-cover">
          <span><Sun size={16}/> CEENCO SOLAR / LET’S PLAN YOUR POWER</span>
          <button type="button" aria-label="Close enquiry" onClick={() => sheet.current?.close()}><X size={19}/></button>
          <div><small>YOUR NEXT STEP</small><strong>{topic ? "Let's talk about your energy needs." : "A better energy conversation starts here."}</strong></div>
          <p>Thoughtful guidance. The right questions. A clear way forward.</p>
        </div>
        <form onSubmit={send} className="enquiry-form">
          <div className="enquiry-intro"><h2 id="quote-title">{topic ? "A little about your enquiry" : t.fm_quote_title}</h2><p>Share a few details and we'll take the conversation to WhatsApp, where our team can help you further.</p></div>
          {topic ? <div className="enquiry-topic"><small>YOU'RE ASKING ABOUT</small><strong>{topic}</strong><input type="hidden" name="product" value={topic}/></div> : <label><span>What would you like help with?</span><input name="product" required placeholder={t.fm_example}/></label>}
          <div className="enquiry-two"><label><span>Your name</span><input name="name" required autoComplete="name" placeholder="e.g. Ada Okafor"/></label><label><span>Your location</span><input name="location" required placeholder="Area / city"/></label></div>
          <label><span>Anything else we should know? <small>OPTIONAL</small></span><textarea name="details" rows={3} placeholder="Tell us about your appliances, property or current system..."/></label>
          <div className="enquiry-assurance"><CheckCircle2 size={17}/><span>Your details are used only to help us respond to your enquiry.</span></div>
          <button className="enquiry-submit">{t.fm_continue} <ArrowUpRight size={17}/></button>
          <p className="enquiry-foot"><MapPin size={13}/> No commitment. Just a helpful conversation.</p>
        </form>
      </dialog>
    </>
  );
}
