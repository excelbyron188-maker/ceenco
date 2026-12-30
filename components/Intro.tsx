"use client";
import { useText } from "@/components/Text";
import { usePathname } from "next/navigation";
import { Cormorant_Garamond } from "next/font/google";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: "700", variable: "--font-intro" });
export default function Intro() {
  const t = useText();
  const path = usePathname();
  if (/^\/(admin|setup)/.test(path)) return null;
  return (
    <div id="intro" className={serif.variable} aria-hidden="true">
      <svg viewBox="170 240 910 760">
        <defs>
          <linearGradient id="gG" gradientUnits="userSpaceOnUse" x1="470" y1="560" x2="760" y2="460">
            <stop offset="0" stopColor="#0B8A3A" /><stop offset=".55" stopColor="#4FC943" /><stop offset="1" stopColor="#C6FA72" />
          </linearGradient>
          <linearGradient id="gR" gradientUnits="userSpaceOnUse" x1="0" y1="280" x2="0" y2="771">
            <stop offset="0" stopColor="#E9FCC4" /><stop offset=".49" stopColor="#9EE84A" /><stop offset=".5" stopColor="#F5F8F2" /><stop offset="1" stopColor="#E4E9E1" />
          </linearGradient>
          <radialGradient id="gl"><stop offset="0" stopColor="#9EE84A" stopOpacity=".55" /><stop offset="1" stopColor="#9EE84A" stopOpacity="0" /></radialGradient>
        </defs>
        <circle className="glow" cx="621" cy="525" r="300" fill="url(#gl)" />
        <path className="ring" pathLength={1} stroke="#F1F4EE" d="M612 279.2A246 246 0 0 0 612 770.8" />
        <path className="ring" pathLength={1} stroke="url(#gR)" d="M630 279.2A246 246 0 0 1 630 770.8" />
        <path className="g" fill="url(#gG)" d="M761 437A163 163 0 1 0 762.4 602L693.9 602A109 109 0 1 1 714.4 465Z" />
        <rect className="bar" x="619" y="516" width="163" height="45" fill="#A9EE55" />
        <text className="name" x="625" y="905" textAnchor="middle" textLength="868" lengthAdjust="spacingAndGlyphs">
          <tspan fill="#F3F6F1">{t.gn_intro1} </tspan><tspan fill="#B4F25C">{t.gn_intro2}</tspan>
        </text>
        <rect className="rule" x="343" y="960" width="142" height="5" rx="2" fill="#8FDC45" />
        <rect className="rule" x="775" y="960" width="135" height="5" rx="2" fill="#8FDC45" />
        <text className="ltd" x="630" y="978" textAnchor="middle">{t.gn_intro3}</text>
      </svg>
    </div>
  );
}
