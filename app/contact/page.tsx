import { ArrowUpRight, Facebook, FileText, HardHat, Instagram, LifeBuoy, Mail, MessageCircle, Music2, Phone, ShieldCheck } from "lucide-react";
import Ask from "@/components/Ask";
import Calculator from "@/components/Calculator";
import { getContent } from "@/lib/content";
import { toNigerian, waLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return { title: (await getContent()).s.gn_contact, alternates: { canonical: "/contact" } };
}

export default async function Contact() {
  const { s } = await getContent();
  const main = toNigerian(s.whatsapp_main);
  const sales = toNigerian(s.whatsapp_sales) || main;
  const support = toNigerian(s.whatsapp_support) || main;
  const mobile = toNigerian(s.phone);
  const tel = mobile ? `+${mobile}` : s.phone.replace(/[^\d+]/g, "");
  const socials = ([["Facebook", s.facebook], ["Instagram", s.instagram], ["TikTok", s.tiktok]] as const).filter(([, u]) => u.startsWith("https://"));
  return (
    <>
      <h1>{s.ct_title}</h1>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {main && <a className="tile" href={waLink(main, s.ct_hello)} target="_blank" rel="noopener noreferrer"><MessageCircle />{s.ct_whatsapp}</a>}
        {tel && <a className="tile" href={`tel:${tel}`}><Phone />{s.ct_call}</a>}
        {s.email && <a className="tile" href={`mailto:${s.email}`}><Mail />{s.ct_email}</a>}
        {sales && <Ask label={s.ct_quote} number={sales} template={s.template_quote} ask={s.ct_need}><FileText /></Ask>}
        {sales && <Ask label={s.ct_survey} number={sales} template={s.template_survey} ask={s.ct_property}><HardHat /></Ask>}
        {support && <Ask label={s.ct_support} number={support} template={s.template_support} ask={s.ct_problem}><LifeBuoy /></Ask>}
      </div>
      <div className="card mt-4 !bg-red-50">
        <strong>{s.ct_warn_title}</strong>
        <p className="!mt-1">{s.ct_warn_text}</p>
        <div className="flex flex-wrap gap-3">
          <a className="btn" href={`tel:${s.ct_emergency.replace(/[^\d+]/g, "")}`}>{s.ct_emergency_btn}</a>
          {tel && <a className="btn" href={`tel:${tel}`}>{s.ct_call_us}</a>}
        </div>
      </div>
      {(s.address || s.hours || s.map_url) && (
        <section><h2>{s.ct_visit}</h2>
          {s.address && <p className="whitespace-pre-line">{s.address}</p>}
          {s.hours && <p className="whitespace-pre-line">{s.hours}</p>}
          {s.map_url.startsWith("https://") && <a className="btn outline" href={s.map_url} target="_blank" rel="noopener noreferrer">{s.ct_map}</a>}
        </section>
      )}

      <section className="contact-connect">
        <div className="contact-connect-heading">
          <span className="section-kicker">KEEP UP WITH CEENCO</span>
          <h2>Good energy.<br/><em>Stay connected.</em></h2>
          <p>Follow our work, get useful updates and see more of what we're building.</p>
        </div>
        <div className="contact-connect-grid">
          {socials.map(([name, url]) => (
            <a key={name} className="contact-action-card" href={url} target="_blank" rel="noopener noreferrer">
              <span className={`contact-action-icon social-${name.toLowerCase()}`}>
                {name === "Facebook" ? <Facebook size={21}/> : name === "Instagram" ? <Instagram size={21}/> : <Music2 size={21}/>}
              </span>
              <span className="contact-action-copy"><strong>{name}</strong><small>Follow Ceenco on {name}</small></span>
              <ArrowUpRight className="contact-action-arrow" size={18}/>
            </a>
          ))}
          <a className="contact-action-card privacy-action" href="/privacy">
            <span className="contact-action-icon"><ShieldCheck size={21}/></span>
            <span className="contact-action-copy"><strong>Your privacy matters</strong><small>Read our privacy notice</small></span>
            <ArrowUpRight className="contact-action-arrow" size={18}/>
          </a>
        </div>
      </section>

      <section className="solar-estimator-section">
        <div className="solar-estimator-intro">
          <span className="section-kicker">A CLEARER WAY TO PLAN</span>
          <h2>Estimate your solar needs.</h2>
          <p>Start with the appliances you actually use. Set your daily routine and backup time to get a useful first estimate for your home.</p>
        </div>
        <Calculator number={sales} companyName={s.gn_company || "Ceenco Solar Limited"} sunHours={Number(s.sun_hours) > 0 ? Number(s.sun_hours) : 4.5} />
      </section>
    </>
  );
}
