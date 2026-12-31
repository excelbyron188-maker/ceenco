"use client";
import { useState } from "react";
import { useText } from "@/components/Text";
import { estimate, parseLoads, type Load } from "@/lib/solar";
import { fill, waLink } from "@/lib/whatsapp";
import { ArrowRight, BatteryCharging, Check, Clock3, Plus, RotateCcw, Sun, Zap } from "lucide-react";

type Appliance = {
  name: string;
  watts: number;
  hours: number;
  category: string;
  glyph: string;
};

const applianceDefaults: Appliance[] = [
  { name: "LED lights", watts: 10, hours: 6, category: "Lighting", glyph: "💡" },
  { name: "Ceiling fan", watts: 75, hours: 8, category: "Cooling", glyph: "🌀" },
  { name: "Standing fan", watts: 75, hours: 6, category: "Cooling", glyph: "🌬️" },
  { name: "Television", watts: 100, hours: 5, category: "Entertainment", glyph: "📺" },
  { name: "TV decoder", watts: 25, hours: 6, category: "Entertainment", glyph: "📡" },
  { name: "Refrigerator", watts: 180, hours: 10, category: "Kitchen", glyph: "🧊" },
  { name: "Chest freezer", watts: 200, hours: 10, category: "Kitchen", glyph: "❄️" },
  { name: "Air conditioner (1 HP)", watts: 900, hours: 6, category: "Cooling", glyph: "❄️" },
  { name: "Washing machine", watts: 500, hours: 1, category: "Cleaning", glyph: "🧺" },
  { name: "Microwave", watts: 1200, hours: 0.5, category: "Kitchen", glyph: "🍲" },
  { name: "Electric kettle", watts: 1500, hours: 0.3, category: "Kitchen", glyph: "🫖" },
  { name: "Electric cooker / hot plate", watts: 2000, hours: 1, category: "Kitchen", glyph: "🍳" },
  { name: "Blender", watts: 300, hours: 0.2, category: "Kitchen", glyph: "🥤" },
  { name: "Water dispenser", watts: 500, hours: 4, category: "Kitchen", glyph: "🚰" },
  { name: "Laptop", watts: 65, hours: 6, category: "Work", glyph: "💻" },
  { name: "Desktop computer", watts: 200, hours: 6, category: "Work", glyph: "🖥️" },
  { name: "Phone chargers", watts: 10, hours: 2, category: "Devices", glyph: "🔌" },
  { name: "Wi-Fi router", watts: 15, hours: 24, category: "Devices", glyph: "📶" },
  { name: "Electric iron", watts: 1000, hours: 1, category: "Cleaning", glyph: "👕" },
  { name: "Water pump", watts: 750, hours: 1, category: "Utilities", glyph: "🚿" },
];

const backupPresets = [4, 8, 12, 24];

export default function Calculator({ number, template, sunHours }: { number: string; template: string; sunHours: number }) {
  const t = useText();
  const [loads, setLoads] = useState<Load[]>([]);
  const [backup, setBackup] = useState(8);
  const configured = parseLoads(t.fm_appliances);
  const appliances = applianceDefaults.map((appliance) => {
    const saved = configured.find((item) => item.name.toLowerCase() === appliance.name.toLowerCase());
    return saved ? { ...appliance, watts: saved.watts, hours: saved.hours } : appliance;
  });
  const selected = (name: string) => loads.some((load) => load.name === name);
  const r = estimate(loads, backup, sunHours);
  const result = fill(t.fm_result, {
    daily: String(r.daily),
    panels: String(r.panels),
    inverter: String(r.inverter),
    battery: String(r.battery),
    backup: String(backup),
  });
  const detailedResult = [
    result,
    "",
    "Appliances selected:",
    ...loads.map((load) => `- ${load.name}: ${load.qty} × ${load.watts}W, ${load.hours} hours/day`),
  ].join("\n");

  function toggle(appliance: Appliance) {
    setLoads((current) =>
      current.some((load) => load.name === appliance.name)
        ? current.filter((load) => load.name !== appliance.name)
        : [...current, { name: appliance.name, watts: appliance.watts, qty: 1, hours: appliance.hours }],
    );
  }

  function updateLoad(name: string, key: "qty" | "watts" | "hours", value: string) {
    const raw = Number(value);
    const safe = Number.isFinite(raw) ? raw : 0;
    setLoads((current) =>
      current.map((load) => {
        if (load.name !== name) return load;
        if (key === "qty") return { ...load, qty: Math.min(99, Math.max(1, Math.floor(safe || 1))) };
        if (key === "hours") return { ...load, hours: Math.min(24, Math.max(0, safe)) };
        return { ...load, watts: Math.min(50000, Math.max(0, safe)) };
      }),
    );
  }

  return (
    <div className="estimator-shell">
      <div className="estimator-progress">
        <span><span className="estimator-live-dot" /> HOME ENERGY PROFILE</span>
        <span>{loads.length} of 20 selected</span>
      </div>

      <div className="estimator-card">
        <div className="estimator-section-heading">
          <div>
            <span className="estimator-step">01 / CHOOSE YOUR APPLIANCES</span>
            <h3>What do you use at home?</h3>
            <p>Tap the appliances you want your solar system to power. Only your selections will appear in the next step.</p>
          </div>
          <div className="estimator-icon"><Zap size={22} /></div>
        </div>

        <div className="appliance-grid">
          {appliances.map((appliance) => {
            const active = selected(appliance.name);
            return (
              <button
                key={appliance.name}
                type="button"
                className={`appliance-option${active ? " is-selected" : ""}`}
                aria-pressed={active}
                onClick={() => toggle(appliance)}
              >
                <span className="appliance-glyph" aria-hidden="true">{appliance.glyph}</span>
                <span className="appliance-copy">
                  <strong>{appliance.name}</strong>
                  <small>{appliance.category} · ~{appliance.watts.toLocaleString()}W</small>
                </span>
                <span className="appliance-choice" aria-hidden="true">{active ? <Check size={16} /> : <Plus size={16} />}</span>
              </button>
            );
          })}
        </div>

        {loads.length > 0 ? (
          <div className="estimator-usage">
            <div className="estimator-section-heading usage-heading">
              <div>
                <span className="estimator-step">02 / SET YOUR USAGE</span>
                <h3>Make it yours.</h3>
                <p>Set the quantity, actual wattage per appliance and average daily use.</p>
              </div>
              <button type="button" className="estimator-reset" onClick={() => setLoads([])}><RotateCcw size={14} /> Clear all</button>
            </div>

            <div className="usage-list">
              {loads.map((load) => {
                const appliance = appliances.find((item) => item.name === load.name);
                return (
                  <div className="usage-item" key={load.name}>
                    <div className="usage-item-title">
                      <span className="usage-glyph" aria-hidden="true">{appliance?.glyph ?? "🔌"}</span>
                      <span><strong>{load.name}</strong><small>Adjust the device rating below</small></span>
                      <button type="button" className="usage-remove" aria-label={`Remove ${load.name}`} onClick={() => toggle(appliance ?? { ...load, category: "", glyph: "🔌" })}>Remove</button>
                    </div>
                    <div className="usage-inputs">
                      <label>
                        <span>Quantity</span>
                        <input type="number" min="1" max="99" step="1" inputMode="numeric" value={load.qty} onChange={(event) => updateLoad(load.name, "qty", event.target.value)} />
                      </label>
                      <label>
                        <span>Watts each</span>
                        <input type="number" min="0" max="50000" step="1" inputMode="numeric" value={load.watts} onChange={(event) => updateLoad(load.name, "watts", event.target.value)} />
                      </label>
                      <label>
                        <span><Clock3 size={13} /> Hours / day</span>
                        <input type="number" min="0" max="24" step="0.5" inputMode="decimal" value={load.hours} onChange={(event) => updateLoad(load.name, "hours", event.target.value)} />
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="backup-setting">
              <div className="backup-setting-title"><BatteryCharging size={18} /><span><strong>Backup time</strong><small>How long should your battery keep essentials running without sunlight?</small></span></div>
              <div className="backup-controls">
                <div className="backup-presets">
                  {backupPresets.map((hours) => (
                    <button key={hours} type="button" className={backup === hours ? "active" : ""} aria-pressed={backup === hours} onClick={() => setBackup(hours)}>{hours}h</button>
                  ))}
                </div>
                <label className="backup-custom"><span>Custom</span><input type="number" min="1" max="72" value={backup} onChange={(event) => setBackup(Math.min(72, Math.max(1, Number(event.target.value) || 1)))} /></label>
              </div>
            </div>

            {r.daily > 0 && (
              <div className="estimator-result" role="status" aria-live="polite">
                <div className="estimator-result-heading">
                  <span className="estimator-step">YOUR STARTING ESTIMATE</span>
                  <Sun size={20} />
                </div>
                <h3>A first look at your solar setup.</h3>
                <div className="estimate-metrics">
                  <div><span>DAILY ENERGY</span><strong>{r.daily}<small>kWh</small></strong></div>
                  <div><span>SOLAR ARRAY</span><strong>{r.panels}<small>kW</small></strong></div>
                  <div><span>INVERTER</span><strong>{r.inverter}<small>kVA</small></strong></div>
                  <div><span>BATTERY</span><strong>{r.battery}<small>kWh</small></strong></div>
                </div>
                <p className="estimator-disclaimer">{t.fm_disclaimer} Figures are indicative; actual appliance ratings and starting surges can vary.</p>
                {number && (
                  <a className="estimator-submit" href={waLink(number, fill(template, { details: detailedResult }))} target="_blank" rel="noopener noreferrer">
                    <span>{t.fm_send}</span><ArrowRight size={17} />
                  </a>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="estimator-empty">
            <span className="estimator-empty-icon"><Plus size={20} /></span>
            <span><strong>Your home, your list.</strong><small>Choose an appliance above to start building your estimate.</small></span>
          </div>
        )}
      </div>
      <p className="estimator-footnote">Appliance wattages are starting estimates, not measurements. Check the label on your equipment for a more accurate result.</p>
    </div>
  );
}
