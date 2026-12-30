"use client";
import { useText } from "@/components/Text";
import { useRef } from "react";
import { ArrowUpRight, CheckCircle2, MapPin, MessageCircle, X } from "lucide-react";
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
      <button type="button" className="btn" onClick={() => sheet.current?.showModal()}>{label} <ArrowUpRight size={17}/></button>
      <dialog ref={sheet} className="sheet enquiry-sheet" aria-labelledby="quote-title">
        <div className="enquiry-cover"><span><MessageCircle size={16}/> LET’S PLAN YOUR POWER</span><button type="button" aria-label="Close enquiry" onClick={() => sheet.current?.close()}><X size={19}/></button><div><small>YOUR NEXT STEP</small><strong>A better energy<br/>conversation starts here.</strong></div></div>
        <form onSubmit={send} className="enquiry-form">
          <div className="enquiry-intro"><h2 id="quote-title">{t.fm_quote_title}</h2><p>Tell us a little about your space and what you need. Our team will pick up the conversation with you on WhatsApp.</p></div>
          <label><span>What would you like help with?</span><input name="product" required placeholder={t.fm_example}/></label>
          <div className="enquiry-two"><label><span>Your name</span><input name="name" required autoComplete="name" placeholder="e.g. Ada Okafor"/></label><label><span>Your location</span><input name="location" required placeholder="Area / city"/></label></div>
          <label><span>Anything else we should know? <small>OPTIONAL</small></span><textarea name="details" rows={3} placeholder="Tell us about the appliances, property or system you have in mind..."/></label>
          <div className="enquiry-assurance"><CheckCircle2 size={17}/><span>Your details are used only to help us respond to your enquiry.</span></div>
          <button className="enquiry-submit">{t.fm_continue} <ArrowUpRight size={17}/></button>
          <p className="enquiry-foot"><MapPin size={13}/> No commitment. Just a helpful conversation.</p>
        </form>
      </dialog>
    </>
  );
}
