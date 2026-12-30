"use client";
import { useText } from "@/components/Text";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Settings, Star, Mail } from "lucide-react";

const tabs = [
  ["/", "gn_home", Home], ["/solutions", "gn_solutions", LayoutGrid], ["/services", "gn_services", Settings],
  ["/reviews", "gn_reviews", Star], ["/contact", "gn_contact", Mail],
] as const;

export default function TabBar() {
  const t = useText();
  const path = usePathname();
  if (/^\/(admin|setup)/.test(path)) return null;
  return (
    <nav aria-label="Main" className="app-tabbar">
      {tabs.map(([href, label, Icon]) => {
        const on = path === href;
        return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={on ? "active" : ""}>
          <Icon size={21} strokeWidth={on ? 2.5 : 1.8}/>
          <span>{t[label]}</span>
          <i/>
        </Link>;
      })}
    </nav>
  );
}
