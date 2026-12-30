export function toNigerian(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("234")) d = d.slice(3);
  d = d.replace(/^0/, "");
  return /^[789]\d{9}$/.test(d) ? "234" + d : "";
}
export function fill(template: string, v: Record<string, string>) {
  return template.split("\n").flatMap((line) => {
    const keys = [...line.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (keys.length && keys.every((k) => !v[k]?.trim())) return [];
    return [line.replace(/\{(\w+)\}/g, (_, k) => v[k]?.trim() ?? "").trim()];
  }).join("\n");
}
export const waLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
