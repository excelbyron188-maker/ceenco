import { fields } from "@/lib/content";

const contact = ["phone", "email", "address", "hours", "map_url", "facebook", "instagram", "tiktok"];
export const groups = {
  pages: { title: "Page headings", has: (k: string) => k.startsWith("pg_") },
  contactText: { title: "Contact page and safety warning", has: (k: string) => k.startsWith("ct_") },
  forms: { title: "Forms, buttons and calculator", has: (k: string) => k.startsWith("fm_") },
  general: { title: "Company name, menu and general", has: (k: string) => k.startsWith("gn_") },
  privacy: { title: "Privacy notice", has: (k: string) => k.startsWith("pv_") },
  numbers: { title: "WhatsApp numbers", has: (k: string) => k.startsWith("whatsapp_") },
  messages: { title: "Message templates", has: (k: string) => k.startsWith("template_") },
  contact: { title: "Contact and social links", has: (k: string) => contact.includes(k) },
  home: { title: "Home page, About and calculator", has: (k: string) => !k.startsWith("whatsapp_") && !k.startsWith("template_") && !contact.includes(k) && !/^(pg|ct|fm|gn|pv)_/.test(k) },
};
export const groupFields = (g: keyof typeof groups) => fields.filter(([k]) => groups[g].has(k));
