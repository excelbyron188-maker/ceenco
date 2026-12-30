import { getContent } from "@/lib/content";
export async function generateMetadata() {
  return { title: (await getContent()).s.pv_title, alternates: { canonical: "/privacy" } };
}
export const dynamic = "force-dynamic";
export default async function Privacy() {
  const { s } = await getContent();
  const parts = [1, 2, 3, 4, 5].map((n) => [s[`pv_t${n}`], s[`pv_b${n}`]]);
  return (
    <>
      <h1>{s.pv_title}</h1>
      {parts.map(([t, body]) => <section key={t}><h2>{t}</h2><p>{body}</p></section>)}
      <p className="whitespace-pre-line">{[s.gn_company, s.address, s.email, s.phone].filter(Boolean).join("\n")}</p>
    </>
  );
}
