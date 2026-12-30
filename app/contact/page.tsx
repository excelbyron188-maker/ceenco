import { FileText, HardHat, LifeBuoy, Mail, MessageCircle, Phone } from "lucide-react";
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
      {socials.length > 0 && <p className="flex gap-5">{socials.map(([n, u]) => <a key={n} className="underline" href={u} target="_blank" rel="noopener noreferrer">{n}</a>)}</p>}
      <p><a className="underline" href="/privacy">{s.ct_privacy}</a></p>
      <section><h2>{s.ct_calc}</h2>
        <p>{s.ct_calc_intro}</p>
        <Calculator number={sales} template={s.template_calculator} sunHours={Number(s.sun_hours) > 0 ? Number(s.sun_hours) : 4.5} />
      </section>
    </>
  );
}
