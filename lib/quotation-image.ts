export type QuotationImageInput = {
  reference: string;
  requestedAt: Date;
  companyName: string;
  customer: { name: string; phone: string; location: string; notes: string };
  appliances: Array<{ name: string; qty: number; watts: number; hours: number; backupRunHours: number }>;
  system: { daily: number; panels: number; inverter: number; battery: number; backupHours: number } | null;
};

const COLORS = {
  green: "#137A1C",
  soft: "#E4F4D6",
  background: "#FAF9F4",
  dark: "#121417",
  muted: "#65716A",
  line: "#E3E9DF",
  white: "#FFFFFF",
};

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number, fill: string, stroke?: string) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function wrapText(ctx: CanvasRenderingContext2D, value: string, maxWidth: number, maxLines = 2) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  const consumed = lines.join(" ").split(/\s+/).length;
  if (consumed < words.length && lines.length) {
    let last = lines[lines.length - 1];
    while (last && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    lines[lines.length - 1] = `${last.trimEnd()}…`;
  }
  return lines;
}

function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = "left") {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillText(value, x, y);
}

function formatNumber(value: number, digits = 2) {
  return new Intl.NumberFormat("en-NG", { maximumFractionDigits: digits }).format(value);
}

export function createQuotationReference(now = new Date(), random = Math.random) {
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const safeRandom = Math.min(0.999999999999, Math.max(0, random()));
  const suffix = Math.floor(safeRandom * 36 ** 8).toString(36).toUpperCase().padStart(8, "0");
  return `CS-${date}-${suffix}`;
}

export async function renderQuotationImage(input: QuotationImageInput): Promise<Blob> {
  if (typeof document === "undefined") throw new Error("Quotation images can only be created in a browser.");
  if (!input.appliances.length) throw new Error("Select at least one appliance.");

  if (document.fonts?.ready) await document.fonts.ready;

  const width = 1200;
  const scale = 2;
  const margin = 70;
  const rows = input.appliances;
  const details = [
    ["CUSTOMER", input.customer.name],
    ["CONTACT", input.customer.phone],
    ["LOCATION", input.customer.location],
    ["PROJECT NOTES", input.customer.notes],
  ].filter((entry) => entry[1].trim());
  const note = input.customer.notes.trim();
  const contactDetails = details.filter(([label]) => label !== "PROJECT NOTES");
  const contactRows = contactDetails.length ? Math.ceil(contactDetails.length / 2) : 0;
  const noteLines = note ? Math.max(1, Math.ceil(note.length / 70)) : 0;
  const customerHeight = contactDetails.length || note
    ? 62 + contactRows * 48 + (note ? 30 + noteLines * 20 : 0)
    : 112;
  const customerY = 420;
  const sectionY = customerY + customerHeight + 54;
  const tableY = sectionY + 42;
  const rowStart = tableY + 54;
  const rowHeight = 68;
  const rowsBottom = rowStart + rows.length * rowHeight;
  const summaryY = rowsBottom + 24;
  const systemY = summaryY + 160;
  const noteY = input.system ? systemY + 164 : summaryY + 166;
  const footerY = noteY + 92;
  const height = footerY + 116;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create the quotation image.");
  ctx.scale(scale, scale);
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, width, height);

  // Branded header using the same sun mark used in the website's existing brand lockup.
  ctx.fillStyle = COLORS.green;
  ctx.fillRect(0, 0, width, 188);
  roundedRect(ctx, margin, 49, 78, 78, 22, COLORS.soft);
  ctx.strokeStyle = COLORS.green;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  const cx = margin + 39;
  const cy = 88;
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 17, cy + Math.sin(angle) * 17);
    ctx.lineTo(cx + Math.cos(angle) * 27, cy + Math.sin(angle) * 27);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 13, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.green;
  ctx.fill();

  text(ctx, input.companyName || "Ceenco Solar Limited", 172, 83, "700 30px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.white);
  text(ctx, "POWERING A CLEANER FUTURE", 174, 112, "700 13px 'Plus Jakarta Sans', Arial, sans-serif", "#D9EFD0");
  text(ctx, "PRELIMINARY SYSTEM PLANNING", width - margin, 83, "700 13px 'Plus Jakarta Sans', Arial, sans-serif", "#D9EFD0", "right");
  text(ctx, "CUSTOMER QUOTATION REQUEST", width - margin, 108, "500 12px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.white, "right");

  text(ctx, "SOLAR QUOTATION REQUEST", margin, 260, "800 39px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark);
  text(ctx, "A summary of the appliances and usage details you shared with Ceenco Solar.", margin, 292, "400 17px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);

  roundedRect(ctx, margin, 320, 510, 78, 17, COLORS.white, COLORS.line);
  roundedRect(ctx, 600, 320, 530, 78, 17, COLORS.white, COLORS.line);
  text(ctx, "QUOTATION REFERENCE", margin + 22, 350, "700 12px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
  text(ctx, input.reference, margin + 22, 381, "800 23px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.green);
  text(ctx, "DATE OF REQUEST", 624, 350, "700 12px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
  const dateLabel = new Intl.DateTimeFormat("en-NG", { dateStyle: "long", timeStyle: "short" }).format(input.requestedAt);
  text(ctx, dateLabel, 624, 381, "700 19px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark);

  roundedRect(ctx, margin, customerY, width - margin * 2, customerHeight, 17, COLORS.white, COLORS.line);
  text(ctx, "CUSTOMER DETAILS", margin + 22, customerY + 31, "800 13px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.green);
  if (!details.length) {
    text(ctx, "No customer details were provided with this request.", margin + 22, customerY + 76, "400 16px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
  } else {
    const cellWidth = (width - margin * 2 - 44) / 2;
    contactDetails.forEach(([label, value], index) => {
      const column = index % 2;
      const row = Math.floor(index / 2);
      const x = margin + 22 + column * cellWidth;
      const y = customerY + 54 + row * 48;
      text(ctx, label, x, y, "700 11px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
      ctx.font = "600 16px 'Plus Jakarta Sans', Arial, sans-serif";
      const lines = wrapText(ctx, value, cellWidth - 20, 2);
      lines.forEach((line, lineIndex) => text(ctx, line, x, y + 22 + lineIndex * 18, "600 16px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark));
    });
    if (note) {
      const y = customerY + 54 + contactRows * 48;
      text(ctx, "PROJECT NOTES", margin + 22, y, "700 11px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
      ctx.font = "500 15px 'Plus Jakarta Sans', Arial, sans-serif";
      wrapText(ctx, note, width - margin * 2 - 44, noteLines + 1).forEach((line, lineIndex) => {
        text(ctx, line, margin + 22, y + 22 + lineIndex * 18, "500 15px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark);
      });
    }
  }

  text(ctx, "APPLIANCE BREAKDOWN", margin, sectionY + 7, "800 16px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark);
  text(ctx, `${rows.length} selected item${rows.length === 1 ? "" : "s"} · based on the quantities and usage you entered`, margin, sectionY + 29, "400 13px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);

  const columns = [
    { label: "APPLIANCE", width: 300, align: "left" as const },
    { label: "QTY", width: 60, align: "right" as const },
    { label: "WATTS EACH", width: 110, align: "right" as const },
    { label: "TOTAL LOAD", width: 135, align: "right" as const },
    { label: "HOURS / DAY", width: 110, align: "right" as const },
    { label: "HRS IN BACKUP", width: 110, align: "right" as const },
    { label: "ENERGY / DAY", width: 235, align: "right" as const },
  ];
  roundedRect(ctx, margin, tableY, width - margin * 2, 54, 12, COLORS.green);
  let columnX = margin;
  columns.forEach((column) => {
    const x = column.align === "left" ? columnX + 16 : columnX + column.width - 16;
    text(ctx, column.label, x, tableY + 33, "700 11px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.white, column.align);
    columnX += column.width;
  });

  const connectedLoad = rows.reduce((total, row) => total + row.watts * row.qty, 0);
  const dailyEnergy = rows.reduce((total, row) => total + row.watts * row.qty * Math.min(24, Math.max(0, row.hours)) / 1000, 0);
  rows.forEach((row, index) => {
    const y = rowStart + index * rowHeight;
    ctx.fillStyle = index % 2 === 0 ? COLORS.white : "#F3F7EF";
    ctx.fillRect(margin, y, width - margin * 2, rowHeight);
    ctx.strokeStyle = COLORS.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, y + rowHeight);
    ctx.lineTo(width - margin, y + rowHeight);
    ctx.stroke();

    const totalLoad = row.watts * row.qty;
    const energy = totalLoad * Math.min(24, Math.max(0, row.hours)) / 1000;
    ctx.font = "600 16px 'Plus Jakarta Sans', Arial, sans-serif";
    const nameLines = wrapText(ctx, row.name, columns[0].width - 30, 2);
    nameLines.forEach((line, lineIndex) => text(ctx, line, margin + 16, y + 29 + lineIndex * 20, "600 16px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark));
    const values = [
      formatNumber(row.qty, 0),
      `${formatNumber(row.watts, 1)} W`,
      `${formatNumber(totalLoad, 1)} W`,
      formatNumber(row.hours, 1),
      formatNumber(row.backupRunHours, 1),
      `${formatNumber(energy, 2)} kWh`,
    ];
    let x = margin + columns[0].width;
    values.forEach((value, valueIndex) => {
      const column = columns[valueIndex + 1];
      text(ctx, value, x + column.width - 16, y + 40, "600 15px 'Plus Jakarta Sans', Arial, sans-serif", valueIndex === 5 ? COLORS.green : COLORS.dark, "right");
      x += column.width;
    });
  });

  roundedRect(ctx, margin, summaryY, width - margin * 2, 136, 18, COLORS.soft);
  text(ctx, "LOAD SUMMARY", margin + 24, summaryY + 31, "800 12px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.green);
  text(ctx, "TOTAL CONNECTED LOAD", margin + 24, summaryY + 65, "700 11px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
  text(ctx, `${formatNumber(connectedLoad, 1)} W`, margin + 24, summaryY + 105, "800 29px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark);
  text(ctx, "ESTIMATED DAILY ENERGY", 620, summaryY + 65, "700 11px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
  text(ctx, `${formatNumber(dailyEnergy, 2)} kWh`, 620, summaryY + 105, "800 29px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark);

  if (input.system) {
    text(ctx, "PRELIMINARY SYSTEM INDICATION", margin, systemY + 8, "800 15px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.dark);
    text(ctx, "Indicative sizing calculated from the appliance and backup details supplied.", margin, systemY + 31, "400 13px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
    const metrics = [
      ["SOLAR ARRAY", `${formatNumber(input.system.panels, 1)} kW`],
      ["INVERTER", `${formatNumber(input.system.inverter, 1)} kVA`],
      ["BATTERY BANK", `${formatNumber(input.system.battery, 1)} kWh`],
      ["BACKUP TARGET", `${formatNumber(input.system.backupHours, 0)} hours`],
    ];
    const cardGap = 12;
    const cardWidth = (width - margin * 2 - cardGap * 3) / 4;
    metrics.forEach(([label, value], index) => {
      const x = margin + index * (cardWidth + cardGap);
      roundedRect(ctx, x, systemY + 48, cardWidth, 96, 13, COLORS.white, COLORS.line);
      text(ctx, label, x + 14, systemY + 76, "700 10px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
      text(ctx, value, x + 14, systemY + 116, "800 22px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.green);
    });
  }

  text(ctx, "IMPORTANT", margin, noteY + 13, "800 11px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.green);
  const disclaimer = "This is a preliminary estimate, not a final equipment specification or price quotation. Battery sizing uses the entered hours per appliance during backup, 80% usable battery capacity and 90% inverter efficiency. Confirm actual battery data, starting surges and installation conditions during a site assessment.";
  ctx.font = "400 13px 'Plus Jakarta Sans', Arial, sans-serif";
  wrapText(ctx, disclaimer, width - margin * 2, 3).forEach((line, index) => {
    text(ctx, line, margin, noteY + 38 + index * 20, "400 13px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.muted);
  });

  ctx.fillStyle = COLORS.green;
  ctx.fillRect(0, footerY, width, height - footerY);
  text(ctx, input.companyName || "Ceenco Solar Limited", margin, footerY + 44, "700 18px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.white);
  text(ctx, "POWERING A CLEANER FUTURE", margin, footerY + 69, "600 10px 'Plus Jakarta Sans', Arial, sans-serif", "#D9EFD0");
  text(ctx, input.reference, width - margin, footerY + 54, "700 13px 'Plus Jakarta Sans', Arial, sans-serif", COLORS.white, "right");
  text(ctx, "Prepared from customer-supplied information · No prices or unverified specifications included", width / 2, height - 20, "400 10px 'Plus Jakarta Sans', Arial, sans-serif", "#D9EFD0", "center");

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Your browser could not export the PNG image.")), "image/png");
  });
}
