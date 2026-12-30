import "./globals.css";
import type { Metadata } from "next";
import Offline from "@/components/Offline";
import { Plus_Jakarta_Sans } from "next/font/google";
import Sheets from "@/components/Sheets";
import Intro from "@/components/Intro";
import TabBar from "@/components/TabBar";
import Floating from "@/components/Floating";
import { getContent } from "@/lib/content";
import { toNigerian } from "@/lib/whatsapp";
import TextProvider from "@/components/Text";
import { words } from "@/lib/text";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });
export async function generateMetadata(): Promise<Metadata> {
  const s: Record<string, string> = await getContent().then((c) => c.s, () => Object.fromEntries(words.map(([k, , d]) => [k, d])));
  return {
    metadataBase: new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000"),
    title: { default: s.gn_company, template: `%s | ${s.gn_short}` },
    description: s.gn_description,
    openGraph: { siteName: s.gn_company, type: "website", locale: "en_NG", images: "/icon-512.png" },
    icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
    appleWebApp: { capable: true, title: s.gn_short },
  };
}
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0E2E1E" };
const once = `try{if(sessionStorage.getItem("intro"))document.documentElement.classList.add("seen");else sessionStorage.setItem("intro","1")}catch(e){}`;

export const dynamic = "force-dynamic";

export default async function Layout({ children }: { children: React.ReactNode }) {
  let number = "";
  let text: Record<string, string> = Object.fromEntries(words.map(([k, , d]) => [k, d]));
  try {
    const { s } = await getContent();
    text = s;
    number = toNigerian(s.whatsapp_main);
  } catch {} // a database problem must not take down the whole app shell
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={font.className}>
        <script dangerouslySetInnerHTML={{ __html: once }} />
        <TextProvider value={text}>
        <a className="skip" href="#content">Skip to content</a>
        <Intro />
        <main id="content">{children}  <footer className="mt-10 text-center"><a href="/admin/login" rel="nofollow" className="inline-block p-2 text-[11px] opacity-40 focus-visible:opacity-100">Admin</a></footer>
        </main>
        <TabBar />
        <Offline />
        <Sheets />
        <Floating number={number} />
        </TextProvider>
      </body>
    </html>
  );
}
