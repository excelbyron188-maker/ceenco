import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { missing } from "@/lib/env";
import { groups } from "@/lib/groups";
import { canUpload } from "@/lib/admin";
import { getContent } from "@/lib/content";
import { toNigerian } from "@/lib/whatsapp";
import Password from "./password";
import { Building2, ChevronRight, ExternalLink, FileText, Home, Link2, Lock, LogOut, MessageCircle, Package, Phone, Plus, Send, Shield, Type } from "lucide-react";

export default async function Admin() {
  if (missing.length) return <p>Add these keys first: {missing.join(", ")}</p>;
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) redirect("/admin/login");
  const { s: c, items } = await getContent();
  async function signOutAll() {
    "use server";
    await auth.api.revokeSessions({ headers: await headers() });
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
      <p>Welcome, {s.user.name}</p>
      <div className="hero"><strong>{live}</strong>items live on your website</div>
      {!toNigerian(c.whatsapp_main) && <p className="notice" role="alert"><a href="/admin/settings/numbers">Add your main WhatsApp number →</a></p>}
      {!canUpload() && <p className="notice">Photo upload is off. Add the three Cloudinary keys (see SETUP.md).</p>}
      <a className="btn primary" href="/admin/items/new"><Plus size={20} />Add new item</a>
      <a className="btn outline" href="/" target="_blank"><ExternalLink size={18} />View website</a>
      <h2>Content</h2>
      <nav className="group">{row("/admin/items", Package, "Products, services, reviews and more")}</nav>
      <h2>Business</h2>
      <nav className="group">{list(true)}</nav>
      <h2>Website wording</h2>
      <nav className="group">{list(false)}</nav>
      <h2>Security</h2>
      <details className="group"><summary className="row"><span className="icon"><Lock size={20} /></span><span className="grow">Change password</span></summary><div style={{ padding: 14 }}><Password /></div></details>
      <form action={signOutAll}><button className="btn danger"><LogOut size={18} />Sign out everywhere</button></form>
    </>
  );
}
