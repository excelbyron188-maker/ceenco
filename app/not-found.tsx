import Link from "next/link";
import { getContent } from "@/lib/content";
import { words } from "@/lib/text";

export default async function NotFound() {
  const s: Record<string, string> = await getContent().then((c) => c.s, () => Object.fromEntries(words.map(([k, , d]) => [k, d])));
  return (<><h1>{s.gn_missing_title}</h1><p>{s.gn_missing_text}</p><Link className="btn" href="/">{s.gn_home}</Link></>);
}
