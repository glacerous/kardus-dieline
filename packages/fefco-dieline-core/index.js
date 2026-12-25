/**
 * fefco-dieline-core — Zero-dependency parametric FEFCO dieline SVG & DIM-weight cliff solver.
 * MIT License.
 */

export const FLUTES = {
  E: { id: "E", label: "E-Flute (1.5 mm)", thicknessMm: 1.5, kerfMm: 1.0, maxKg: 10 },
  B: { id: "B", label: "B-Flute (3.0 mm)", thicknessMm: 3.0, kerfMm: 2.0, maxKg: 20 },
  C: { id: "C", label: "C-Flute (4.0 mm)", thicknessMm: 4.0, kerfMm: 2.5, maxKg: 30 },
};

export const CARRIERS = {
  usps: { id: "usps", name: "USPS Ground Advantage", divisorCm3PerKg: 6000, stepKg: 0.453592, baseUsd: 4.75, perStepUsd: 1.65, currency: "USD" },
  ups: { id: "ups", name: "UPS Ground", divisorCm3PerKg: 5000, stepKg: 0.453592, baseUsd: 7.4, perStepUsd: 2.15, currency: "USD" },
  dhl: { id: "dhl", name: "DHL Express", divisorCm3PerKg: 5000, stepKg: 0.5, baseUsd: 14.5, perStepUsd: 4.2, currency: "USD" },
  jne: { id: "jne", name: "JNE Reguler", divisorCm3PerKg: 6000, stepKg: 1.0, baseUsd: 0.95, perStepUsd: 0.72, currency: "USD" },
  pos_id: { id: "pos_id", name: "Pos Indonesia", divisorCm3PerKg: 6000, stepKg: 1.0, baseUsd: 0.85, perStepUsd: 0.65, currency: "USD" },
};

export const PRESETS = [
  {
    id: "ceramic-mug",
    name: "Ceramic Mug Mailer",
    sku: "MUG-11OZ-WHT",
    style: "0427",
    flute: "E",
    lMm: 132,
    wMm: 112,
    hMm: 108,
    actualKg: 0.42,
    carrierId: "ups",
    quantity: 500,
  },
  {
    id: "cold-brew-12",
    name: "12-Pack Cold-Brew Cans",
    sku: "CBW-12X355",
    style: "0201",
    flute: "C",
    lMm: 274,
    wMm: 204,
    hMm: 162,
    actualKg: 4.4,
    carrierId: "dhl",
    quantity: 250,
  },
  {
    id: "mech-keyboard",
    name: "Mechanical Keyboard Kit",
    sku: "KB-75-ALUM",
    style: "0427",
    flute: "B",
    lMm: 356,
    wMm: 172,
    hMm: 62,
    actualKg: 1.15,
    carrierId: "dhl",
    quantity: 300,
  },
];

function round2(n) {
  return Math.round(n * 100) / 100;
}

/**
 * Compute outer parcel dimensions from inner SKU clearance + flute thickness/kerf.
 */
export function outerDimsFromInner(lMm, wMm, hMm, fluteId = "E") {
  const f = FLUTES[fluteId] || FLUTES.E;
  return {
    lMm: Math.round(lMm + 2 * f.thicknessMm + f.kerfMm),
    wMm: Math.round(wMm + 2 * f.thicknessMm + f.kerfMm),
    hMm: Math.round(hMm + 2 * f.thicknessMm + f.kerfMm),
  };
}

/**
 * Compute dimensional weight, billable tier, cost, and trim needed on the longest side
 * to drop into the next lower billing tier.
 */
export function computeDimWeight(lMm, wMm, hMm, actualKg = 0.5, carrierId = "ups") {
  const carrier = CARRIERS[carrierId] || CARRIERS.ups;
  const l = Math.max(10, Number(lMm));
  const w = Math.max(10, Number(wMm));
  const h = Math.max(10, Number(hMm));
  const actual = Math.max(0.01, Number(actualKg));

  const volumeCm3 = (l * w * h) / 1000;
  const dimKg = volumeCm3 / carrier.divisorCm3PerKg;
  const rawBillableKg = Math.max(actual, dimKg);
  const steps = Math.max(1, Math.ceil(rawBillableKg / carrier.stepKg));
  const billableKg = round2(steps * carrier.stepKg);
  const estCostUsd = round2(carrier.baseUsd + Math.max(0, steps - 1) * carrier.perStepUsd);

  const prevStepKg = (steps - 1) * carrier.stepKg;
  let trimToDropMm = 0;
  let trimAxis = "lMm";
  if (steps > 1 && dimKg > actual && prevStepKg >= actual) {
    const targetVolCm3 = prevStepKg * carrier.divisorCm3PerKg;
    const targetL = (targetVolCm3 * 1000) / (w * h);
    const targetW = (targetVolCm3 * 1000) / (l * h);
    const targetH = (targetVolCm3 * 1000) / (l * w);
    const candidates = [
      { axis: "lMm", trim: Math.ceil(l - targetL) },
      { axis: "wMm", trim: Math.ceil(w - targetW) },
      { axis: "hMm", trim: Math.ceil(h - targetH) },
    ].filter((c) => c.trim > 0);
    candidates.sort((a, b) => a.trim - b.trim);
    if (candidates.length > 0) {
      trimAxis = candidates[0].axis;
      trimToDropMm = candidates[0].trim;
    }
  }

  return {
    carrierId: carrier.id,
    carrierName: carrier.name,
    divisorCm3PerKg: carrier.divisorCm3PerKg,
    volumeCm3: round2(volumeCm3),
    dimKg: round2(dimKg),
    actualKg: round2(actual),
    dimDriven: dimKg > actual,
    billableKg,
    steps,
    estCostUsd,
    nextLowerCliffKg: steps > 1 ? round2(prevStepKg) : billableKg,
    trimAxis,
    trimToDropMm,
  };
}

/**
 * Generate a closed parametric 2D SVG dieline for FEFCO 0201 (RSC) or 0427 (Tab-Lock Mailer).
 * Cut lines = #B83A24, crease/fold lines = #1F568B.
 */
export function generateFefcoSvg({ style = "0427", lMm = 132, wMm = 112, hMm = 108, flute = "E" }) {
  const f = FLUTES[flute] || FLUTES.E;
  const L = Math.max(40, Math.round(Number(lMm)));
  const W = Math.max(30, Math.round(Number(wMm)));
  const H = Math.max(20, Math.round(Number(hMm)));
  const t = f.thicknessMm;
  const glue = Math.max(20, Math.round(Math.min(35, H * 0.4)));
  const pad = 24;

  if (style === "0201") {
    const flap = Math.round(W / 2 + t);
    const sheetW = glue + L + W + L + W;
    const sheetH = flap + H + flap;
    const x0 = pad;
    const y0 = pad;
    const cut = [
      `M ${x0} ${y0 + flap}`,
      `L ${x0 + glue} ${y0 + flap}`,
      `L ${x0 + glue} ${y0}`,
      `L ${x0 + glue + L} ${y0}`,
      `L ${x0 + glue + L} ${y0 + flap}`,
      `L ${x0 + glue + L} ${y0}`,
      `L ${x0 + glue + L + W} ${y0}`,
      `L ${x0 + glue + L + W} ${y0 + flap}`,
      `L ${x0 + glue + L + W} ${y0}`,
      `L ${x0 + glue + 2 * L + W} ${y0}`,
      `L ${x0 + glue + 2 * L + W} ${y0 + flap}`,
      `L ${x0 + glue + 2 * L + W} ${y0}`,
      `L ${x0 + sheetW} ${y0}`,
      `L ${x0 + sheetW} ${y0 + sheetH}`,
      `L ${x0 + glue + 2 * L + W} ${y0 + sheetH}`,
      `L ${x0 + glue + 2 * L + W} ${y0 + flap + H}`,
      `L ${x0 + glue + 2 * L + W} ${y0 + sheetH}`,
      `L ${x0 + glue + L + W} ${y0 + sheetH}`,
      `L ${x0 + glue + L + W} ${y0 + flap + H}`,
      `L ${x0 + glue + L + W} ${y0 + sheetH}`,
      `L ${x0 + glue + L} ${y0 + sheetH}`,
      `L ${x0 + glue + L} ${y0 + flap + H}`,
      `L ${x0 + glue + L} ${y0 + sheetH}`,
      `L ${x0 + glue} ${y0 + sheetH}`,
      `L ${x0 + glue} ${y0 + flap + H}`,
      `L ${x0} ${y0 + flap + H}`,
      "Z",
    ].join(" ");
    const creases = [
      [x0 + glue, y0 + flap, x0 + glue, y0 + flap + H],
      [x0 + glue + L, y0 + flap, x0 + glue + L, y0 + flap + H],
      [x0 + glue + L + W, y0 + flap, x0 + glue + L + W, y0 + flap + H],
      [x0 + glue + 2 * L + W, y0 + flap, x0 + glue + 2 * L + W, y0 + flap + H],
      [x0 + glue, y0 + flap, x0 + sheetW, y0 + flap],
      [x0 + glue, y0 + flap + H, x0 + sheetW, y0 + flap + H],
    ];
    const vbW = sheetW + pad * 2;
    const vbH = sheetH + pad * 2;
    const creaseLines = creases
      .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1F568B" stroke-width="1.4" stroke-dasharray="6 4"/>`)
      .join("\n  ");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" data-fefco="0201" data-valid="true">
  <rect x="${x0}" y="${y0}" width="${sheetW}" height="${sheetH}" fill="#FCFBF7" fill-opacity="0.4" stroke="none"/>
  <path d="${cut}" fill="#EAE4D7" fill-opacity="0.45" stroke="#B83A24" stroke-width="1.8" stroke-linejoin="miter"/>
  ${creaseLines}
  <text x="${x0 + glue + L / 2}" y="${y0 + flap + H / 2}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#171A1C">L ${L}</text>
  <text x="${x0 + glue + L + W / 2}" y="${y0 + flap + H / 2}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#171A1C">W ${W}</text>
  <text x="${x0 + glue + L + W + L / 2}" y="${y0 + flap + H / 2}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#171A1C">L ${L}</text>
  <text x="${x0 + glue + 2 * L + W + W / 2}" y="${y0 + flap + H / 2}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#171A1C">W ${W}</text>
</svg>`;
    return { valid: true, style: "0201", sheetWMm: sheetW, sheetHMm: sheetH, flute: f.id, svg };
  }

  // FEFCO 0427 tab-lock mailer (default)
  const wing = Math.round(H * 0.85);
  const tuck = Math.round(Math.min(32, H * 0.5));
  const sheetW = H + L + H;
  const sheetH = tuck + H + W + H + W + H;
  const x0 = pad;
  const y0 = pad;
  const baseLeft = x0 + H;
  const yLid = y0 + tuck + H;
  const yBack = yLid + W;
  const yBase = yBack + H;
  const yFront = yBase + W;

  const cut = [
    `M ${baseLeft} ${y0}`,
    `L ${baseLeft + L} ${y0}`,
    `L ${baseLeft + L} ${y0 + tuck}`,
    `L ${baseLeft + L + wing * 0.5} ${yLid}`,
    `L ${baseLeft + L} ${yLid}`,
    `L ${baseLeft + L} ${yBack}`,
    `L ${x0 + sheetW} ${yBack}`,
    `L ${x0 + sheetW} ${yFront}`,
    `L ${baseLeft + L} ${yFront}`,
    `L ${baseLeft + L} ${y0 + sheetH}`,
    `L ${baseLeft} ${y0 + sheetH}`,
    `L ${baseLeft} ${yFront}`,
    `L ${x0} ${yFront}`,
    `L ${x0} ${yBack}`,
    `L ${baseLeft} ${yBack}`,
    `L ${baseLeft} ${yLid}`,
    `L ${baseLeft - wing * 0.5} ${yLid}`,
    `L ${baseLeft} ${y0 + tuck}`,
    "Z",
  ].join(" ");
  const creases = [
    [baseLeft, y0 + tuck, baseLeft + L, y0 + tuck],
    [baseLeft, yLid, baseLeft + L, yLid],
    [baseLeft, yBack, baseLeft + L, yBack],
    [baseLeft, yBase, baseLeft + L, yBase],
    [baseLeft, yFront, baseLeft + L, yFront],
    [baseLeft, yBack, baseLeft, yFront],
    [baseLeft + L, yBack, baseLeft + L, yFront],
  ];
  const vbW = sheetW + pad * 2;
  const vbH = sheetH + pad * 2;
  const creaseLines = creases
    .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1F568B" stroke-width="1.4" stroke-dasharray="6 4"/>`)
    .join("\n  ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" data-fefco="0427" data-valid="true">
  <path d="${cut}" fill="#EAE4D7" fill-opacity="0.45" stroke="#B83A24" stroke-width="1.8" stroke-linejoin="miter"/>
  ${creaseLines}
  <text x="${baseLeft + L / 2}" y="${yLid + W / 2}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#171A1C">LID ${L}×${W}</text>
  <text x="${baseLeft + L / 2}" y="${yBase + W / 2}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#171A1C">BASE ${L}×${W}</text>
  <text x="${x0 + H / 2}" y="${yBase + W / 2}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#525960">H ${H}</text>
</svg>`;
  return { valid: true, style: "0427", sheetWMm: sheetW, sheetHMm: sheetH, flute: f.id, svg };
}
