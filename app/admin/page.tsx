import { redirect } from "next/navigation";
import { guard, logoutAdmin, canUpload } from "@/lib/admin";
import { groups } from "@/lib/groups";
import { getContent } from "@/lib/content";
import { toNigerian } from "@/lib/whatsapp";
import { Building2, ChevronRight, ExternalLink, FileText, Home, Link2, LogOut, MessageCircle, Package, Phone, Plus, Send, Shield, Type } from "lucide-react";

export default async function Admin() {
  await guard();
  const { s: c, items } = await getContent();
  async function signOut() {
    "use server";
    await logoutAdmin();
    redirect("/admin/login");
  }
  const live = items.length;
  const icons = { pages: Type, contactText: Phone, forms: FileText, general: Building2, privacy: Shield, numbers: MessageCircle, messages: Send, contact: Link2, home: Home };
  const row = (href: string, Icon: typeof Home, label: string) => (
    <a key={href} className="row" href={href}><span className="icon"><Icon size={20} /></span><span className="grow">{label}</span><ChevronRight size={18} color="#9a9da2" /></a>
  );
  const main = ["numbers", "home", "contact", "messages"];
  const list = (first: boolean) => Object.entries(groups).filter(([k]) => main.includes(k) === first)
    .map(([k, g]) => row(`/admin/settings/${k}`, icons[k as keyof typeof icons], g.title));
  return (
    <>
      <h1>Dashboard</h1>
      <p>Welcome to your Ceenco admin dashboard.</p>
      <div className="hero"><strong>{live}</strong> items live on your website</div>
      {!toNigerian(c.whatsapp_main) && <p className="notice" role="alert"><a href="/admin/settings/numbers">Add your main WhatsApp number →</a></p>}
      {!canUpload() && <p className="notice">Photo upload is off. Add the three Cloudinary keys when ready.</p>}
      <a className="btn primary" href="/admin/items/new"><Plus size={20} />Add new item</a>
      <a className="btn outline" href="/" target="_blank"><ExternalLink size={18} />View website</a>
      <h2>Content</h2>
      <nav className="group">{row("/admin/items", Package, "Products, services, reviews and more")}</nav>
      <h2>Business</h2>
      <nav className="group">{list(true)}</nav>
      <h2>Website wording</h2>
      <nav className="group">{list(false)}</nav>
      <form action={signOut}><button className="btn danger"><LogOut size={18} />Sign out</button></form>
    </>
  );
}
