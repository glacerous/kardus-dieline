/**
 * fefco-dieline-core — Zero-dependency parametric FEFCO dieline SVG/DXF,
 * 2.5D isometric folding box, and DIM-weight cliff optimizer.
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
    lMm: 168,
    wMm: 140,
    hMm: 100,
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
    lMm: 278,
    wMm: 208,
    hMm: 176,
    actualKg: 1.6,
    carrierId: "dhl",
    quantity: 250,
  },
  {
    id: "mech-keyboard",
    name: "Mechanical Keyboard Kit",
    sku: "KB-75-ALUM",
    style: "0421",
    flute: "B",
    lMm: 364,
    wMm: 178,
    hMm: 80,
    actualKg: 0.85,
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
 * Compute dimensional weight, billable tier, cost, and smallest single-axis mm trim
 * needed to drop into the next lower billing tier.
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
    const candidates = [
      { axis: "lMm", trim: Math.ceil(l - (targetVolCm3 * 1000) / (w * h)) },
      { axis: "wMm", trim: Math.ceil(w - (targetVolCm3 * 1000) / (l * h)) },
      { axis: "hMm", trim: Math.ceil(h - (targetVolCm3 * 1000) / (l * w)) },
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
 * Deterministic cliff optimizer: trims the axis requiring the fewest millimeters
 * and recommends downgrading to E-flute when gross weight is <= 10 kg.
 */
export function optimizeBoxForCliff({ style = "0427", lMm, wMm, hMm, flute = "E", actualKg = 0.5, carrierId = "ups" }) {
  const before = computeDimWeight(lMm, wMm, hMm, actualKg, carrierId);
  const next = { style, lMm: Math.round(lMm), wMm: Math.round(wMm), hMm: Math.round(hMm), flute };
  let trimAxis = null;
  let trimMm = 0;

  if (before.trimToDropMm > 0) {
    trimAxis = before.trimAxis;
    trimMm = before.trimToDropMm;
    next[trimAxis] = Math.max(20, next[trimAxis] - trimMm);
  }

  const suggestedFlute = actualKg <= FLUTES.E.maxKg && flute !== "E" ? "E" : flute;
  const after = computeDimWeight(next.lMm, next.wMm, next.hMm, actualKg, carrierId);
  const savedUsdPerParcel = round2(Math.max(0, before.estCostUsd - after.estCostUsd));
  const savedPct = before.estCostUsd > 0 ? round2((savedUsdPerParcel / before.estCostUsd) * 100) : 0;

  return {
    canOptimize: savedUsdPerParcel > 0,
    style: next.style,
    optimizedDims: { lMm: next.lMm, wMm: next.wMm, hMm: next.hMm },
    trimAxis,
    trimMm,
    suggestedFlute,
    before,
    after,
    savedUsdPerParcel,
    savedPct,
    savedPer500Usd: round2(savedUsdPerParcel * 500),
    cliffDropped: after.steps < before.steps,
  };
}

/**
 * Build shared cut/crease vector geometry for FEFCO 0201, 0421, and 0427.
 */
function buildGeometry({ style = "0427", lMm = 168, wMm = 140, hMm = 100, flute = "E" }) {
  const f = FLUTES[flute] || FLUTES.E;
  const L = Math.max(40, Math.round(Number(lMm)));
  const W = Math.max(30, Math.round(Number(wMm)));
  const H = Math.max(20, Math.round(Number(hMm)));
  const t = f.thicknessMm;
  const pad = 24;

  if (style === "0201") {
    const glue = Math.max(20, Math.round(Math.min(35, H * 0.4)));
    const flap = Math.round(W / 2 + t);
    const sheetW = glue + L + W + L + W;
    const sheetH = flap + H + flap;
    const x0 = pad;
    const y0 = pad;
    const cutPts = [
      [x0, y0 + flap], [x0 + glue, y0 + flap], [x0 + glue, y0],
      [x0 + glue + L, y0], [x0 + glue + L, y0 + flap], [x0 + glue + L, y0],
      [x0 + glue + L + W, y0], [x0 + glue + L + W, y0 + flap], [x0 + glue + L + W, y0],
      [x0 + glue + 2 * L + W, y0], [x0 + glue + 2 * L + W, y0 + flap], [x0 + glue + 2 * L + W, y0],
      [x0 + sheetW, y0], [x0 + sheetW, y0 + sheetH],
      [x0 + glue + 2 * L + W, y0 + sheetH], [x0 + glue + 2 * L + W, y0 + flap + H], [x0 + glue + 2 * L + W, y0 + sheetH],
      [x0 + glue + L + W, y0 + sheetH], [x0 + glue + L + W, y0 + flap + H], [x0 + glue + L + W, y0 + sheetH],
      [x0 + glue + L, y0 + sheetH], [x0 + glue + L, y0 + flap + H], [x0 + glue + L, y0 + sheetH],
      [x0 + glue, y0 + sheetH], [x0 + glue, y0 + flap + H], [x0, y0 + flap + H],
    ];
    const creases = [
      [x0 + glue, y0 + flap, x0 + glue, y0 + flap + H],
      [x0 + glue + L, y0 + flap, x0 + glue + L, y0 + flap + H],
      [x0 + glue + L + W, y0 + flap, x0 + glue + L + W, y0 + flap + H],
      [x0 + glue + 2 * L + W, y0 + flap, x0 + glue + 2 * L + W, y0 + flap + H],
      [x0 + glue, y0 + flap, x0 + sheetW, y0 + flap],
      [x0 + glue, y0 + flap + H, x0 + sheetW, y0 + flap + H],
    ];
    const labels = [
      [x0 + glue + L / 2, y0 + flap + H / 2, `L ${L}`],
      [x0 + glue + L + W / 2, y0 + flap + H / 2, `W ${W}`],
      [x0 + glue + L + W + L / 2, y0 + flap + H / 2, `L ${L}`],
      [x0 + glue + 2 * L + W + W / 2, y0 + flap + H / 2, `W ${W}`],
    ];
    return { style: "0201", flute: f.id, sheetW, sheetH, pad, cutPts, creases, labels };
  }

  if (style === "0421") {
    // Roll-End Front Tuck (REFT) mailer — wider roll wings + front tuck ear tabs
    const wing = Math.round(H * 0.92);
    const ear = Math.round(Math.min(28, H * 0.42));
    const tuck = Math.round(Math.min(34, H * 0.55));
    const sheetW = wing + L + wing;
    const sheetH = tuck + H + W + H + W + H + ear;
    const x0 = pad;
    const y0 = pad;
    const bL = x0 + wing;
    const yTuck = y0 + tuck;
    const yLid = yTuck + H;
    const yBack = yLid + W;
    const yBase = yBack + H;
    const yFront = yBase + W;
    const cutPts = [
      [bL + ear, y0], [bL + L - ear, y0], [bL + L, yTuck],
      [bL + L + wing * 0.65, yTuck], [bL + L + wing * 0.65, yLid], [bL + L, yLid],
      [bL + L, yBack], [x0 + sheetW, yBack], [x0 + sheetW, yFront], [bL + L, yFront],
      [bL + L, yFront + H], [bL + L - ear, y0 + sheetH], [bL + ear, y0 + sheetH], [bL, yFront + H],
      [bL, yFront], [x0, yFront], [x0, yBack], [bL, yBack],
      [bL, yLid], [bL - wing * 0.65, yLid], [bL - wing * 0.65, yTuck], [bL, yTuck],
    ];
    const creases = [
      [bL, yTuck, bL + L, yTuck],
      [bL, yLid, bL + L, yLid],
      [bL, yBack, bL + L, yBack],
      [bL, yBase, bL + L, yBase],
      [bL, yFront, bL + L, yFront],
      [bL, yFront + H, bL + L, yFront + H],
      [bL, yBack, bL, yFront],
      [bL + L, yBack, bL + L, yFront],
    ];
    const labels = [
      [bL + L / 2, yLid + W / 2, `LID ${L}×${W}`],
      [bL + L / 2, yBase + W / 2, `BASE ${L}×${W}`],
      [bL + L / 2, yBack + H / 2, `REFT H ${H}`],
    ];
    return { style: "0421", flute: f.id, sheetW, sheetH, pad, cutPts, creases, labels };
  }

  // FEFCO 0427 tab-lock mailer (default)
  const wing = Math.round(H * 0.85);
  const tuck = Math.round(Math.min(32, H * 0.5));
  const sheetW = H + L + H;
  const sheetH = tuck + H + W + H + W + H;
  const x0 = pad;
  const y0 = pad;
  const bL = x0 + H;
  const yLid = y0 + tuck + H;
  const yBack = yLid + W;
  const yBase = yBack + H;
  const yFront = yBase + W;
  const cutPts = [
    [bL, y0], [bL + L, y0], [bL + L, y0 + tuck],
    [bL + L + wing * 0.5, yLid], [bL + L, yLid], [bL + L, yBack],
    [x0 + sheetW, yBack], [x0 + sheetW, yFront], [bL + L, yFront],
    [bL + L, y0 + sheetH], [bL, y0 + sheetH], [bL, yFront],
    [x0, yFront], [x0, yBack], [bL, yBack],
    [bL, yLid], [bL - wing * 0.5, yLid], [bL, y0 + tuck],
  ];
  const creases = [
    [bL, y0 + tuck, bL + L, y0 + tuck],
    [bL, yLid, bL + L, yLid],
    [bL, yBack, bL + L, yBack],
    [bL, yBase, bL + L, yBase],
    [bL, yFront, bL + L, yFront],
    [bL, yBack, bL, yFront],
    [bL + L, yBack, bL + L, yFront],
  ];
  const labels = [
    [bL + L / 2, yLid + W / 2, `LID ${L}×${W}`],
    [bL + L / 2, yBase + W / 2, `BASE ${L}×${W}`],
    [x0 + H / 2, yBase + W / 2, `H ${H}`],
  ];
  return { style: "0427", flute: f.id, sheetW, sheetH, pad, cutPts, creases, labels };
}

/**
 * Generate a closed parametric 2D SVG dieline for FEFCO 0201, 0421, or 0427.
 */
export function generateFefcoSvg(spec) {
  const g = buildGeometry(spec);
  const pathD = g.cutPts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ") + " Z";
  const vbW = g.sheetW + g.pad * 2;
  const vbH = g.sheetH + g.pad * 2;
  const creaseLines = g.creases
    .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1F568B" stroke-width="1.4" stroke-dasharray="6 4"/>`)
    .join("\n  ");
  const texts = g.labels
    .map(([x, y, t]) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#171A1C">${t}</text>`)
    .join("\n  ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" data-fefco="${g.style}" data-valid="true">
  <path d="${pathD}" fill="#EAE4D7" fill-opacity="0.5" stroke="#B83A24" stroke-width="1.8" stroke-linejoin="miter"/>
  ${creaseLines}
  ${texts}
</svg>`;
  return { valid: true, style: g.style, sheetWMm: g.sheetW, sheetHMm: g.sheetH, flute: g.flute, svg };
}

/**
 * Export parametric FEFCO dieline as ASCII R12 DXF with CUT and CREASE layers.
 */
export function generateDxf(spec) {
  const g = buildGeometry(spec);
  const lines = ["0", "SECTION", "2", "ENTITIES"];
  const addLine = (layer, x1, y1, x2, y2) => {
    lines.push("0", "LINE", "8", layer, "10", String(round2(x1)), "20", String(round2(y1)), "11", String(round2(x2)), "21", String(round2(y2)));
  };
  for (let i = 0; i < g.cutPts.length; i++) {
    const [x1, y1] = g.cutPts[i];
    const [x2, y2] = g.cutPts[(i + 1) % g.cutPts.length];
    addLine("CUT", x1, y1, x2, y2);
  }
  for (const [x1, y1, x2, y2] of g.creases) {
    addLine("CREASE", x1, y1, x2, y2);
  }
  lines.push("0", "ENDSEC", "0", "EOF");
  return lines.join("\n");
}

/**
 * Render a 2.5D isometric kraft carton preview with adjustable lid fold ratio (0..1).
 * 4-tone drafting shading: #DFC7A0 top/lid, #C9A472 left, #AE8452 right, #7B5C38 interior.
 */
export function generateIsometricBoxSvg({ lMm = 168, wMm = 140, hMm = 100, flute = "E", foldRatio = 1 }) {
  const maxD = Math.max(lMm, wMm, hMm, 40);
  const scale = 128 / maxD;
  const L = lMm * scale;
  const W = wMm * scale;
  const H = hMm * scale;
  const r = Math.max(0, Math.min(1, Number(foldRatio)));

  const iso = (x, y, z) => [
    Math.round((165 + (x - y) * 0.866) * 10) / 10,
    Math.round((185 + (x + y) * 0.5 - z) * 10) / 10,
  ];
  const poly = (pts) => pts.map(([x, y]) => `${x},${y}`).join(" ");

  const p000 = iso(0, 0, 0);
  const pL00 = iso(L, 0, 0);
  const pLW0 = iso(L, W, 0);
  const p0W0 = iso(0, W, 0);
  const p00H = iso(0, 0, H);
  const pL0H = iso(L, 0, H);
  const pLWH = iso(L, W, H);
  const p0WH = iso(0, W, H);

  // Lid hinges along back-right edge (0,0,H) -> (L,0,H): angle 0 = folded back, 1 = closed flat
  const angle = (1 - r) * 1.9;
  const lidY = W * Math.cos(angle);
  const lidZ = H + W * Math.sin(angle);
  const pLidL = iso(0, lidY, lidZ);
  const pLidR = iso(L, lidY, lidZ);

  const f = FLUTES[flute] || FLUTES.E;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 250" data-iso="true" data-fold="${r.toFixed(2)}">
  <polygon points="${poly([p000, pL00, pLW0, p0W0])}" fill="#D8D0C0" fill-opacity="0.55" transform="translate(0,10)"/>
  <polygon points="${poly([p00H, pL0H, pLWH, p0WH])}" fill="#7B5C38" stroke="#525960" stroke-width="0.9"/>
  <polygon points="${poly([p000, p0W0, p0WH, p00H])}" fill="#C9A472" stroke="#171A1C" stroke-width="1.1" stroke-linejoin="round"/>
  <polygon points="${poly([p0W0, pLW0, pLWH, p0WH])}" fill="#AE8452" stroke="#171A1C" stroke-width="1.1" stroke-linejoin="round"/>
  <polygon points="${poly([pL00, pLW0, pLWH, pL0H])}" fill="#997044" stroke="#171A1C" stroke-width="1.1" stroke-linejoin="round"/>
  <polygon points="${poly([p00H, pL0H, pLidR, pLidL])}" fill="#DFC7A0" stroke="#B83A24" stroke-width="1.2" stroke-linejoin="round"/>
  <line x1="${p00H[0]}" y1="${p00H[1]}" x2="${pL0H[0]}" y2="${pL0H[1]}" stroke="#1F568B" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="165" y="238" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#525960">${Math.round(lMm)}×${Math.round(wMm)}×${Math.round(hMm)} mm · ${f.id}-flute (${f.thicknessMm} mm)</text>
</svg>`;
}
