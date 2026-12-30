import { redirect } from "next/navigation";
import { guard, logoutAdmin, canUpload } from "@/lib/admin";
import { groups } from "@/lib/groups";
import { getContent } from "@/lib/content";
import { toNigerian } from "@/lib/whatsapp";
import { Building2, ChevronRight, ExternalLink, FileText, Home, Link2, Lock, LogOut, MessageCircle, Package, Phone, Plus, Send, Shield, Type } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Admin() {
  await guard();
  const { s: c, items } = await getContent();

  async function signOut() {
    "use server";
    await logoutAdmin();
    redirect("/admin/login");
  }

  const live = items.length;
  const icons = {
    pages: Type,
    contactText: Phone,
    forms: FileText,
    general: Building2,
    privacy: Shield,
    numbers: MessageCircle,
    messages: Send,
    contact: Link2,
    home: Home,
  };
  const row = (href: string, Icon: typeof Home, label: string) => (
    <a key={href} className="row" href={href}>
      <span className="icon"><Icon size={20} /></span>
      <span className="grow">{label}</span>
      <ChevronRight size={18} color="#9a9da2" />
    </a>
  );
  const main = ["numbers", "home", "contact", "messages"];
  const list = (first: boolean) =>
    Object.entries(groups)
      .filter(([key]) => main.includes(key) === first)
      .map(([key, group]) =>
        row(`/admin/settings/${key}`, icons[key as keyof typeof icons], group.title),
      );

  return (
    <>
      <h1>Dashboard</h1>
      <p>Welcome to your Ceenco admin dashboard.</p>

      <div className="hero">
        <strong>{live}</strong>
        items live on your website
      </div>

      {!toNigerian(c.whatsapp_main) && (
        <p className="notice" role="alert">
          <a href="/admin/settings/numbers">Add your main WhatsApp number →</a>
        </p>
      )}
      {!canUpload() && (
        <p className="notice">
          Photo upload is off. Add the three Cloudinary keys when ready.
        </p>
      )}

      <a className="btn primary" href="/admin/items/new">
        <Plus size={20} />Add new item
      </a>
      <a className="btn outline" href="/" target="_blank">
        <ExternalLink size={18} />View website
      </a>

      <h2>Content</h2>
      <nav className="group">
        {row("/admin/items", Package, "Products, services, reviews and more")}
      </nav>

      <h2>Business</h2>
      <nav className="group">{list(true)}</nav>

      <h2>Website wording</h2>
      <nav className="group">{list(false)}</nav>

      <h2>Security</h2>
      <div className="group">
        <div className="row">
          <span className="icon"><Lock size={20} /></span>
          <span className="grow">
            Admin login credentials
            <small>Managed through ADMIN_EMAIL and ADMIN_PASSWORD in your environment variables.</small>
          </span>
        </div>
      </div>

      <form action={signOut}>
        <button className="btn danger">
          <LogOut size={18} />Sign out
        </button>
      </form>
    </>
  );
}
