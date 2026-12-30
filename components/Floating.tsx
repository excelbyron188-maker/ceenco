"use client";
import { useText } from "@/components/Text";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { waLink } from "@/lib/whatsapp";

export default function Floating({ number }: { number: string }) {
  const t = useText();
  const path = usePathname();
  if (/^\/(admin|setup)/.test(path) || !number) return null;
  return (
    <a className="float" aria-label="Chat on WhatsApp" href={waLink(number, t.ct_hello)} target="_blank" rel="noopener noreferrer">
      <MessageCircle size={26} />
    </a>
  );
}
