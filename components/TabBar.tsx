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
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 flex justify-around border-t border-[var(--line)] bg-white pt-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:right-auto lg:top-0 lg:w-24 lg:flex-col lg:justify-center lg:gap-6 lg:border-r lg:border-t-0">
      {tabs.map(([href, label, Icon]) => {
        const on = path === href;
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined}
            className={`flex min-w-14 flex-col items-center gap-1 text-[11px] ${on ? "font-bold text-[var(--brand)]" : ""}`}>
            <Icon size={22} fill={on ? "currentColor" : "none"} />
            {t[label]}
            <span className={`h-0.5 w-8 ${on ? "bg-[var(--brand)]" : ""}`} />
          </Link>
        );
      })}
    </nav>
  );
}
