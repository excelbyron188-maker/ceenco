"use client";
import { useEffect, useRef, useState } from "react";
import { useText } from "@/components/Text";
import { estimate, getBackupRunHours, parseLoads, type Load } from "@/lib/solar";
import { createQuotationReference, renderQuotationImage } from "@/lib/quotation-image";
import { waLink } from "@/lib/whatsapp";
import { ArrowRight, BatteryCharging, Check, Clock3, Download, Eye, FileImage, MessageCircle, PencilLine, Plus, RotateCcw, Sun, X, Zap } from "lucide-react";

type Appliance = {
  name: string;
  watts: number;
  hours: number;
  category: string;
  glyph: string;
};

type CustomerDetails = { name: string; phone: string; location: string; notes: string };
type GeneratedQuote = { reference: string; fileName: string; blob: Blob; url: string };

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

export default function Calculator({ number, companyName, sunHours }: { number: string; companyName: string; sunHours: number }) {
  const t = useText();
  const [loads, setLoads] = useState<Load[]>([]);
  const [backup, setBackup] = useState(8);
  const [customer, setCustomer] = useState<CustomerDetails>({ name: "", phone: "", location: "", notes: "" });
  const [quote, setQuote] = useState<GeneratedQuote | null>(null);
  const [generating, setGenerating] = useState(false);
  const [status, setStatus] = useState("");
  const previewDialog = useRef<HTMLDialogElement>(null);
  const appliancesRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    if (quote?.url) URL.revokeObjectURL(quote.url);
  }, [quote?.url]);

  const configured = parseLoads(t.fm_appliances);
  const appliances = applianceDefaults.map((appliance) => {
    const saved = configured.find((item) => item.name.toLowerCase() === appliance.name.toLowerCase());
    return saved ? { ...appliance, watts: saved.watts, hours: saved.hours } : appliance;
  });
  const selected = (name: string) => loads.some((load) => load.name === name);
  const r = estimate(loads, backup, sunHours);

  function invalidateQuote() {
    setQuote(null);
    setStatus("");
  }

  function toggle(appliance: Appliance) {
    invalidateQuote();
    setLoads((current) =>
      current.some((load) => load.name === appliance.name)
        ? current.filter((load) => load.name !== appliance.name)
        : [...current, { name: appliance.name, watts: appliance.watts, qty: 1, hours: appliance.hours }],
    );
  }

  function updateLoad(name: string, key: "qty" | "watts" | "hours" | "backupRunHours", value: string) {
    const raw = Number(value);
    const safe = Number.isFinite(raw) ? raw : 0;
    invalidateQuote();
    setLoads((current) =>
      current.map((load) => {
        if (load.name !== name) return load;
        if (key === "qty") return { ...load, qty: Math.min(99, Math.max(1, Math.floor(safe || 1))) };
        if (key === "hours") return { ...load, hours: Math.min(24, Math.max(0, safe)) };
        if (key === "backupRunHours") return { ...load, backupRunHours: Math.min(backup, Math.max(0, safe)) };
        return { ...load, watts: Math.min(50000, Math.max(0, safe)) };
      }),
    );
  }

  function updateCustomer(key: keyof CustomerDetails, value: string) {
    invalidateQuote();
    setCustomer((current) => ({ ...current, [key]: value }));
  }

  async function requestQuote() {
    if (!loads.length || generating) return;
    setGenerating(true);
    setStatus("");
    try {
      const requestedAt = new Date();
      const reference = createQuotationReference(requestedAt);
      const blob = await renderQuotationImage({
        reference,
        requestedAt,
        companyName: companyName || "Ceenco Solar Limited",
        customer,
        appliances: loads.map((load) => ({ name: load.name, qty: load.qty, watts: load.watts, hours: load.hours, backupRunHours: getBackupRunHours(load, backup) })),
        system: r.daily > 0 ? { daily: r.daily, panels: r.panels, inverter: r.inverter, battery: r.battery, backupHours: backup } : null,
      });
      const url = URL.createObjectURL(blob);
      setQuote({ reference, fileName: `ceenco-solar-${reference.toLowerCase()}.png`, blob, url });
      setStatus("Your quotation image is ready. Preview it below, then download or share the PNG.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "We could not create the quotation image. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  function downloadQuote() {
    if (!quote) return;
    const link = document.createElement("a");
    link.href = quote.url;
    link.download = quote.fileName;
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setStatus("Your quotation PNG download has started.");
  }

  async function shareQuote() {
    if (!quote || !number) return;
    const message = [
      "Hello Ceenco Solar, please find my solar quotation request attached.",
      `Reference: ${quote.reference}`,
      customer.name.trim() ? `Name: ${customer.name.trim()}` : "",
      "Thank you.",
    ].filter(Boolean).join("\n");

    const shareNavigator = navigator as Navigator & {
      canShare?: (data: { files?: File[] }) => boolean;
      share?: (data: ShareData) => Promise<void>;
    };

    try {
      const file = new File([quote.blob], quote.fileName, { type: "image/png" });
      if (typeof shareNavigator.share === "function" && shareNavigator.canShare?.({ files: [file] })) {
        await shareNavigator.share({
          files: [file],
          title: "Ceenco Solar quotation request",
          text: message,
        });
        setStatus("Your device finished the share action. Check WhatsApp to confirm the image was sent to Ceenco Solar.");
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      // A browser can advertise file sharing but still reject a particular file share; use the WhatsApp fallback.
    }

    downloadQuote();
    window.open(waLink(number, message), "_blank", "noopener,noreferrer");
    setStatus("The PNG has been downloaded and WhatsApp is opening. In the chat with Ceenco Solar, attach the downloaded image before sending.");
  }

  function editAppliances() {
    invalidateQuote();
    previewDialog.current?.close();
    appliancesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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
            <p>Tap the appliances you want your solar system to power. Only your selections will appear in your quotation.</p>
          </div>
          <div className="estimator-icon"><Zap size={22} /></div>
        </div>

        <div className="appliance-grid" ref={appliancesRef}>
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
          <div className="estimator-usage" >
            <div className="estimator-section-heading usage-heading">
              <div>
                <span className="estimator-step">02 / SET YOUR USAGE</span>
                <h3>Make it yours.</h3>
                <p>Enter normal daily use and how long each appliance will actually run during a power outage.</p>
              </div>
              <button type="button" className="estimator-reset" onClick={() => { invalidateQuote(); setLoads([]); }}><RotateCcw size={14} /> Clear all</button>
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
                      <label>
                        <span><BatteryCharging size={13} /> Hrs in backup</span>
                        <input type="number" min="0" max={backup} step="0.5" inputMode="decimal" value={getBackupRunHours(load, backup)} onChange={(event) => updateLoad(load.name, "backupRunHours", event.target.value)} />
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="usage-backup-hint">Hours in backup starts with an even-use estimate from your daily usage. Adjust each appliance to the hours you expect it to run during the selected backup period.</p>

            <div className="backup-setting">
              <div className="backup-setting-title"><BatteryCharging size={18} /><span><strong>Backup time</strong><small>How long should your battery keep essentials running without sunlight?</small></span></div>
              <div className="backup-controls">
                <div className="backup-presets">
                  {backupPresets.map((hours) => (
                    <button key={hours} type="button" className={backup === hours ? "active" : ""} aria-pressed={backup === hours} onClick={() => { invalidateQuote(); setBackup(hours); }}>{hours}h</button>
                  ))}
                </div>
                <label className="backup-custom"><span>Custom</span><input type="number" min="1" max="72" value={backup} onChange={(event) => { invalidateQuote(); setBackup(Math.min(72, Math.max(1, Number(event.target.value) || 1))); }} /></label>
              </div>
            </div>

            <div className="quotation-customer">
              <div className="quotation-customer-heading">
                <span className="estimator-step">03 / QUOTATION DETAILS</span>
                <h3>Where should we direct your request?</h3>
                <p>These details are optional. Leave any field blank to keep it off the quotation image.</p>
              </div>
              <div className="quotation-customer-grid">
                <label>Customer name <small>OPTIONAL</small><input autoComplete="name" value={customer.name} onChange={(event) => updateCustomer("name", event.target.value)} placeholder="Your name" /></label>
                <label>Contact number <small>OPTIONAL</small><input type="tel" inputMode="tel" autoComplete="tel" value={customer.phone} onChange={(event) => updateCustomer("phone", event.target.value)} placeholder="Phone number" /></label>
                <label>Location <small>OPTIONAL</small><input autoComplete="address-level2" value={customer.location} onChange={(event) => updateCustomer("location", event.target.value)} placeholder="Area, city or state" /></label>
                <label className="quotation-notes">Project notes <small>OPTIONAL</small><textarea rows={2} value={customer.notes} onChange={(event) => updateCustomer("notes", event.target.value)} placeholder="Property type or anything else we should know" /></label>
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
                  <div><span>BATTERY BANK</span><strong>{r.battery}<small>kWh</small></strong></div>
                </div>
                <p className="estimator-disclaimer">{t.fm_disclaimer} Battery sizing assumes 80% usable battery capacity and 90% inverter efficiency. Use the actual product specifications for final design.</p>
              </div>
            )}

            <div className="quotation-request">
              <button type="button" className="quotation-generate" disabled={generating || !loads.length} onClick={requestQuote}>
                {generating ? <><span className="quotation-spinner" /> GENERATING QUOTATION…</> : <><FileImage size={18} /> REQUEST QUOTE <ArrowRight size={17} /> </>}
              </button>
              <p>We’ll create a branded PNG summary from the appliance details above. No prices or unverified specifications are added.</p>
            </div>

            {quote && (
              <div className="quotation-ready" aria-live="polite">
                <div className="quotation-ready-header">
                  <span><FileImage size={18} /> QUOTATION READY</span>
                  <strong>{quote.reference}</strong>
                </div>
                <div className="quotation-actions">
                  <button type="button" onClick={() => previewDialog.current?.showModal()}><Eye size={17} /> PREVIEW QUOTATION IMAGE</button>
                  <button type="button" onClick={downloadQuote}><Download size={17} /> DOWNLOAD IMAGE</button>
                  <button type="button" className="quotation-share" onClick={shareQuote} disabled={!number}><MessageCircle size={17} /> SHARE ON WHATSAPP</button>
                  <button type="button" className="quotation-edit" onClick={editAppliances}><PencilLine size={17} /> EDIT APPLIANCES</button>
                </div>
                <button type="button" className="quotation-preview-thumb" onClick={() => previewDialog.current?.showModal()} aria-label="Open quotation image preview">
                  <img src={quote.url} alt={`Solar quotation request ${quote.reference}`} />
                </button>
                {!number && <p className="quotation-status">WhatsApp sharing is unavailable because the company WhatsApp number is not configured.</p>}
              </div>
            )}
            {status && <p className="quotation-status" role="status">{status}</p>}
          </div>
        ) : (
          <div className="estimator-empty">
            <span className="estimator-empty-icon"><Plus size={20} /></span>
            <span><strong>Your home, your list.</strong><small>Choose an appliance above to start building your estimate.</small></span>
          </div>
        )}
      </div>
      <p className="estimator-footnote">Appliance wattages are starting estimates, not measurements. Check the label on your equipment for a more accurate result.</p>

      <dialog ref={previewDialog} className="quotation-preview-dialog" aria-labelledby="quotation-preview-title">
        <div className="quotation-preview-head">
          <div><span>CEENCO SOLAR</span><h2 id="quotation-preview-title">Quotation image preview</h2></div>
          <button type="button" aria-label="Close preview" onClick={() => previewDialog.current?.close()}><X size={20} /></button>
        </div>
        {quote && <img src={quote.url} alt={`Solar quotation request ${quote.reference}`} />}
        <div className="quotation-preview-footer">
          <span>{quote?.reference}</span>
          {quote && <button type="button" className="quotation-preview-download" onClick={downloadQuote}><Download size={16} /> Download PNG</button>}
        </div>
      </dialog>
    </div>
  );
}
