"use client";
import { useText } from "@/components/Text";
import { useState } from "react";
import { estimate, parseLoads, type Load } from "@/lib/solar";
import { fill, waLink } from "@/lib/whatsapp";

export default function Calculator({ number, template, sunHours }: { number: string; template: string; sunHours: number }) {
  const t = useText();
  const [loads, setLoads] = useState<Load[]>(() => parseLoads(t.fm_appliances));
  const [backup, setBackup] = useState(8);
  const r = estimate(loads, backup, sunHours);
  const result = fill(t.fm_result, { daily: String(r.daily), panels: String(r.panels), inverter: String(r.inverter), battery: String(r.battery), backup: String(backup) });
  const set = (i: number, key: "watts" | "qty" | "hours", v: string) => setLoads(loads.map((l, n) => (n === i ? { ...l, [key]: Math.max(0, Number(v) || 0) } : l)));
  return (
    <>
      {loads.map((l, i) => (
        <fieldset key={i} className="card mt-3 grid grid-cols-3 gap-2">
          <legend className="float-left col-span-3 font-bold">{l.name}</legend>
          {(["qty", "watts", "hours"] as const).map((k) => (
            <label key={k}>{{ qty: t.fm_qty, watts: t.fm_watts, hours: t.fm_hours }[k]}
              <input type="number" min="0" inputMode="decimal" defaultValue={l[k] || ""} max={k === "hours" ? 24 : undefined} placeholder="0" onChange={(e) => set(i, k, e.target.value)} />
            </label>
          ))}
        </fieldset>
      ))}
      <label className="mt-3">{t.fm_backup}<input type="number" min="0" max="72" defaultValue={backup} onChange={(e) => setBackup(Math.max(0, Number(e.target.value) || 0))} /></label>
      {r.daily > 0 && (
        <div className="card mt-4" role="status">
          <p className="whitespace-pre-line !mt-0 font-semibold">{result}</p>
          <p className="text-sm">{t.fm_disclaimer}</p>
          {number && <a className="btn" href={waLink(number, fill(template, { details: result }))} target="_blank" rel="noopener noreferrer">{t.fm_send}</a>}
        </div>
      )}
    </>
  );
}
