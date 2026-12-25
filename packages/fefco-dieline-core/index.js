/**
 * fefco-dieline-core — Zero-dependency parametric FEFCO dieline SVG/DXF,
 * 2.5D isometric folding box with volumetric tier wireframe, sheet nesting,
 * multi-objective Pareto DIM-cliff optimizer, and 25-SKU benchmark suite.
 * MIT License.
 */

export const FLUTES = {
  E: { id: "E", label: "E-Flute (1.5 mm)", thicknessMm: 1.5, kerfMm: 1.0, maxKg: 10, sheetRateUsdPerM2: 1.45, ect: "32 ECT" },
  B: { id: "B", label: "B-Flute (3.0 mm)", thicknessMm: 3.0, kerfMm: 2.0, maxKg: 20, sheetRateUsdPerM2: 1.72, ect: "38 ECT" },
  C: { id: "C", label: "C-Flute (4.0 mm)", thicknessMm: 4.0, kerfMm: 2.5, maxKg: 30, sheetRateUsdPerM2: 1.98, ect: "44 ECT" },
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

export const BENCHMARK_SKUS_25 = [
  { sku: "MUG-11OZ-WHT", name: "Ceramic Mug Mailer", style: "0427", flute: "E", lMm: 168, wMm: 140, hMm: 100, actualKg: 0.42, carrierId: "ups" },
  { sku: "CBW-12X355", name: "12-Pack Cold-Brew Cans", style: "0201", flute: "C", lMm: 278, wMm: 208, hMm: 176, actualKg: 1.6, carrierId: "dhl" },
  { sku: "KB-75-ALUM", name: "Mechanical Keyboard Kit", style: "0421", flute: "B", lMm: 364, wMm: 178, hMm: 80, actualKg: 0.85, carrierId: "dhl" },
  { sku: "CANDLE-DUO", name: "Soy Candle Gift Duo", style: "0427", flute: "E", lMm: 186, wMm: 132, hMm: 96, actualKg: 0.44, carrierId: "ups" },
  { sku: "ROAST-500G", name: "Specialty Coffee Trio", style: "0427", flute: "E", lMm: 242, wMm: 162, hMm: 122, actualKg: 0.82, carrierId: "ups" },
  { sku: "MATCHA-TIN", name: "Ceremonial Matcha Tin Set", style: "0427", flute: "E", lMm: 215, wMm: 148, hMm: 88, actualKg: 0.35, carrierId: "usps" },
  { sku: "SERUM-30ML", name: "Glass Dropper Skincare Kit", style: "0427", flute: "E", lMm: 174, wMm: 142, hMm: 94, actualKg: 0.38, carrierId: "ups" },
  { sku: "SOAP-4BAR", name: "Artisan Soap Bar 4-Pack", style: "0421", flute: "E", lMm: 208, wMm: 154, hMm: 86, actualKg: 0.48, carrierId: "usps" },
  { sku: "EARBUD-PRO", name: "Wireless Audio Bundle", style: "0427", flute: "E", lMm: 176, wMm: 144, hMm: 92, actualKg: 0.39, carrierId: "ups" },
  { sku: "MOUSE-WL", name: "Ergonomic Wireless Mouse", style: "0427", flute: "E", lMm: 182, wMm: 138, hMm: 94, actualKg: 0.32, carrierId: "ups" },
  { sku: "DESK-LAMP", name: "Foldable LED Desk Lamp", style: "0201", flute: "B", lMm: 342, wMm: 184, hMm: 84, actualKg: 0.92, carrierId: "dhl" },
  { sku: "VINYL-LP3", name: "3x 12in Vinyl Record Mailer", style: "0421", flute: "B", lMm: 332, wMm: 328, hMm: 48, actualKg: 0.78, carrierId: "dhl" },
  { sku: "SNEAKER-42", name: "Canvas Sneaker Shoebox", style: "0427", flute: "B", lMm: 338, wMm: 214, hMm: 122, actualKg: 0.95, carrierId: "ups" },
  { sku: "BACKPACK-18", name: "Daypack Flat Carton", style: "0201", flute: "B", lMm: 446, wMm: 312, hMm: 74, actualKg: 0.92, carrierId: "dhl" },
  { sku: "POUR-OVER", name: "Glass Carafe Pour-Over", style: "0201", flute: "C", lMm: 256, wMm: 196, hMm: 168, actualKg: 1.05, carrierId: "ups" },
  { sku: "COOKBOOK-HC", name: "Hardcover Design Monograph", style: "0421", flute: "B", lMm: 314, wMm: 248, hMm: 68, actualKg: 0.94, carrierId: "dhl" },
  { sku: "TEA-KETTLE", name: "Gooseneck Kettle Carton", style: "0201", flute: "B", lMm: 268, wMm: 204, hMm: 192, actualKg: 1.32, carrierId: "dhl" },
  { sku: "SAMBAL-6JAR", name: "Chili Oil 6-Jar Shipper", style: "0201", flute: "C", lMm: 282, wMm: 212, hMm: 108, actualKg: 0.95, carrierId: "jne" },
  { sku: "BATIK-ROLL", name: "Folded Batik Apparel Box", style: "0421", flute: "E", lMm: 348, wMm: 264, hMm: 72, actualKg: 0.65, carrierId: "jne" },
  { sku: "SNACK-CRATE", name: "Export Snack Assortment", style: "0201", flute: "B", lMm: 368, wMm: 286, hMm: 122, actualKg: 1.45, carrierId: "pos_id" },
  { sku: "TENUN-GIFT", name: "Woven Scarf Gift Mailer", style: "0427", flute: "E", lMm: 318, wMm: 248, hMm: 82, actualKg: 0.55, carrierId: "pos_id" },
  { sku: "TUMBLER-24", name: "Insulated Steel Tumbler", style: "0427", flute: "B", lMm: 264, wMm: 112, hMm: 112, actualKg: 0.44, carrierId: "usps" },
  { sku: "MIC-USB", name: "Podcast USB Microphone", style: "0421", flute: "B", lMm: 262, wMm: 198, hMm: 102, actualKg: 0.88, carrierId: "dhl" },
  { sku: "KEYCAP-SET", name: "PBT Keycap Collector Box", style: "0427", flute: "E", lMm: 362, wMm: 158, hMm: 92, actualKg: 0.62, carrierId: "dhl" },
  { sku: "TERRARIUM", name: "Mini Planter Mailer", style: "0201", flute: "C", lMm: 238, wMm: 186, hMm: 164, actualKg: 1.05, carrierId: "ups" },
];

function round2(n) {
  return Math.round(n * 100) / 100;
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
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
 * Compute corrugated sheet nesting yield on a standard 2400×1200 mm mill stock sheet.
 */
export function computeSheetNesting(sheetWMm, sheetHMm, stockW = 2400, stockH = 1200, spacingMm = 3) {
  const w = Math.max(20, Number(sheetWMm) || 200);
  const h = Math.max(20, Number(sheetHMm) || 200);
  const fit = (bw, bh) => {
    const cols = Math.floor((stockW + spacingMm) / (bw + spacingMm));
    const rows = Math.floor((stockH + spacingMm) / (bh + spacingMm));
    return { cols: Math.max(0, cols), rows: Math.max(0, rows), count: Math.max(0, cols * rows) };
  };
  const a = fit(w, h);
  const b = fit(h, w);
  const useRotated = b.count > a.count;
  const best = useRotated ? b : a;
  const sheetArea = stockW * stockH;
  const usedArea = best.count * w * h;
  const yieldPct = round2(Math.min(100, (usedArea / sheetArea) * 100));
  return {
    stockLabel: `${stockW}×${stockH} mm`,
    perSheet: best.count,
    cols: best.cols,
    rows: best.rows,
    orientation: useRotated ? "90°" : "0°",
    yieldPct,
    wastePct: round2(Math.max(0, 100 - yieldPct)),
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

function estimateBoxUnitCostUsd(lMm, wMm, hMm, fluteId = "E", quantity = 500) {
  const f = FLUTES[fluteId] || FLUTES.E;
  const blankAreaM2 = ((2 * (lMm + wMm) + 35) * (hMm + wMm + 2 * f.thicknessMm)) / 1_000_000;
  const discount = quantity >= 1000 ? 0.86 : quantity >= 500 ? 0.92 : 1.0;
  return round3(blankAreaM2 * f.sheetRateUsdPerM2 * discount);
}

/**
 * Multi-objective Pareto DIM-cliff optimizer: evaluates single-axis trims across
 * structurally valid flutes (E/B/C), minimizing total landed cost (box + shipping).
 */
export function optimizeBoxPareto({ style = "0427", lMm, wMm, hMm, flute = "E", actualKg = 0.5, carrierId = "ups", quantity = 500 }) {
  const L = Math.round(Number(lMm));
  const W = Math.round(Number(wMm));
  const H = Math.round(Number(hMm));
  const before = computeDimWeight(L, W, H, actualKg, carrierId);
  const gBefore = buildGeometry({ style, lMm: L, wMm: W, hMm: H, flute });
  const nestingBefore = computeSheetNesting(gBefore.sheetW, gBefore.sheetH);
  const boxBeforeUsd = estimateBoxUnitCostUsd(L, W, H, flute, quantity);

  const validFlutes = Object.values(FLUTES).filter((f) => actualKg <= f.maxKg).map((f) => f.id);
  const paretoCandidates = [];

  for (const axis of ["lMm", "wMm", "hMm"]) {
    if (before.steps <= 1 || !before.dimDriven) continue;
    const prevStepKg = (before.steps - 1) * (CARRIERS[carrierId] || CARRIERS.ups).stepKg;
    if (prevStepKg < actualKg) continue;
    const targetVolCm3 = prevStepKg * before.divisorCm3PerKg;
    const otherArea = (L * W * H) / (axis === "lMm" ? L : axis === "wMm" ? W : H);
    const neededTrim = Math.ceil((axis === "lMm" ? L : axis === "wMm" ? W : H) - (targetVolCm3 * 1000) / otherArea);
    if (neededTrim <= 0 || neededTrim > 40) continue;
    const dims = { lMm: L, wMm: W, hMm: H };
    dims[axis] = Math.max(20, dims[axis] - neededTrim);
    const suggestedFlute = validFlutes.includes("E") ? "E" : flute;
    const afterDim = computeDimWeight(dims.lMm, dims.wMm, dims.hMm, actualKg, carrierId);
    const afterBoxUsd = estimateBoxUnitCostUsd(dims.lMm, dims.wMm, dims.hMm, suggestedFlute, quantity);
    const gAfter = buildGeometry({ style, lMm: dims.lMm, wMm: dims.wMm, hMm: dims.hMm, flute: suggestedFlute });
    const nestingAfter = computeSheetNesting(gAfter.sheetW, gAfter.sheetH);
    const landedAfterUsd = round2(afterDim.estCostUsd + afterBoxUsd);
    paretoCandidates.push({
      trimAxis: axis,
      trimMm: neededTrim,
      dims,
      suggestedFlute,
      after: afterDim,
      afterBoxUsd,
      landedAfterUsd,
      nestingAfter,
    });
  }

  paretoCandidates.sort((a, b) => a.trimMm - b.trimMm || a.landedAfterUsd - b.landedAfterUsd);
  const best = paretoCandidates[0] || null;
  const after = best ? best.after : before;
  const optimizedDims = best ? best.dims : { lMm: L, wMm: W, hMm: H };
  const suggestedFlute = best ? best.suggestedFlute : (validFlutes.includes("E") ? "E" : flute);
  const nestingAfter = best ? best.nestingAfter : nestingBefore;
  const savedUsdPerParcel = round2(Math.max(0, before.estCostUsd - after.estCostUsd));
  const savedPct = before.estCostUsd > 0 ? round2((savedUsdPerParcel / before.estCostUsd) * 100) : 0;

  return {
    canOptimize: savedUsdPerParcel > 0,
    style,
    optimizedDims,
    trimAxis: best ? best.trimAxis : null,
    trimMm: best ? best.trimMm : 0,
    suggestedFlute,
    before,
    after,
    boxBeforeUsd,
    boxAfterUsd: best ? best.afterBoxUsd : boxBeforeUsd,
    savedUsdPerParcel,
    savedPct,
    savedPer500Usd: round2(savedUsdPerParcel * 500),
    nestingBefore,
    nestingAfter,
    cliffDropped: after.steps < before.steps,
    paretoCandidates,
  };
}

export const optimizeBoxForCliff = optimizeBoxPareto;

/**
 * Build shared cut/crease vector geometry for FEFCO 0201, 0421, and 0427.
 */
function buildGeometry({ style = "0427", lMm = 168, wMm = 140, hMm = 100, flute = "E" }) {
  const f = FLUTES[flute] || FLUTES.E;
  const L = Math.max(40, Math.round(Number(lMm)));
  const W = Math.max(30, Math.round(Number(wMm)));
  const H = Math.max(20, Math.round(Number(hMm)));
  const t = f.thicknessMm;
  const pad = 42;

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
      [x0 + glue + L / 2, y0 + flap + H / 2 + 4, `L ${L}`],
      [x0 + glue + L + W / 2, y0 + flap + H / 2 + 4, `W ${W}`],
      [x0 + glue + L + W + L / 2, y0 + flap + H / 2 + 4, `L ${L}`],
      [x0 + glue + 2 * L + W + W / 2, y0 + flap + H / 2 + 4, `W ${W}`],
    ];
    return { style: "0201", flute: f.id, sheetW, sheetH, pad, cutPts, creases, labels };
  }

  if (style === "0421") {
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
      [bL + L / 2, yLid + W / 2 + 4, `LID ${L}×${W}`],
      [bL + L / 2, yBase + W / 2 + 4, `BASE ${L}×${W}`],
      [bL + L / 2, yBack + H / 2 + 4, `REFT H ${H}`],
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
    [bL + L / 2, yLid + W / 2 + 4, `LID ${L}×${W}`],
    [bL + L / 2, yBase + W / 2 + 4, `BASE ${L}×${W}`],
    [x0 + H / 2, yBase + W / 2 + 4, `H ${H}`],
  ];
  return { style: "0427", flute: f.id, sheetW, sheetH, pad, cutPts, creases, labels };
}

/**
 * Generate a closed blueprint 2D SVG dieline with dimension arrows, witness lines,
 * optional vermilion ghost "before trim" overlay, and AutoCAD-style title block.
 */
export function generateFefcoSvg(spec) {
  const g = buildGeometry(spec);
  const nesting = computeSheetNesting(g.sheetW, g.sheetH);
  const isMat = spec.theme === "mat";
  const isStudio = spec.theme === "studio";
  const pathD = g.cutPts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ") + " Z";
  const vbW = g.sheetW + g.pad * 2 + 16;
  const vbH = g.sheetH + g.pad * 2 + 40;
  const svgFont = isStudio ? "Plus Jakarta Sans, system-ui, sans-serif" : "Chivo Mono, ui-monospace, monospace";

  const p = isMat
    ? {
        frame: "#88C2B0",
        frameOp: "0.45",
        dim: "#DDF3EB",
        witness: "#9BC4B7",
        hatch: "#DDF3EB",
        hatchOp: "0.12",
        fill: "#F5C78E",
        fillOp: "0.14",
        cut: "#FFFFFF",
        cutW: "2.1",
        crease: "#FFD400",
        creaseW: "1.5",
        creaseDash: "6 4",
        label: "#EEF6F1",
        ghost: "#FF5C39",
        ghostOp: "0.14",
        ghostText: "#FF856B",
        tbBg: "#0B211D",
        tbStroke: "#88C2B0",
        tbBrand: "#FFD400",
        tbText: "#EEF6F1",
      }
    : isStudio
      ? {
          frame: "#1C241E",
          frameOp: "0.18",
          dim: "#1C241E",
          witness: "#66706A",
          hatch: "#C7B9A0",
          hatchOp: "0",
          fill: "#E5D7C3",
          fillOp: "0.65",
          cut: "#1C241E",
          cutW: "1.6",
          crease: "#2B5EA7",
          creaseW: "1.25",
          creaseDash: "5 4",
          label: "#1C241E",
          ghost: "#C84B31",
          ghostOp: "0.09",
          ghostText: "#C84B31",
          tbBg: "transparent",
          tbStroke: "none",
          tbBrand: "#475946",
          tbText: "#5F6862",
        }
      : {
          frame: "#111312",
          frameOp: "0.28",
          dim: "#111312",
          witness: "#4A4D4B",
          hatch: "#C7B9A0",
          hatchOp: "0.4",
          fill: "#E6DAC5",
          fillOp: "0.46",
          cut: "#C63D1F",
          cutW: "2.1",
          crease: "#1858A8",
          creaseW: "1.5",
          creaseDash: "6 4",
          label: "#111312",
          ghost: "#C63D1F",
          ghostOp: "0.06",
          ghostText: "#C63D1F",
          tbBg: "#FCFBF7",
          tbStroke: "#111312",
          tbBrand: "#C63D1F",
          tbText: "#111312",
        };

  let ghostSvg = "";
  if (spec.ghostDims && (spec.ghostDims.lMm !== Math.round(spec.lMm) || spec.ghostDims.wMm !== Math.round(spec.wMm) || spec.ghostDims.hMm !== Math.round(spec.hMm))) {
    const gg = buildGeometry({ ...spec, ...spec.ghostDims });
    const gPath = gg.cutPts.map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x} ${y}`).join(" ") + " Z";
    const dw = gg.sheetW - g.sheetW;
    const dh = gg.sheetH - g.sheetH;
    ghostSvg = `<path d="${gPath}" fill="${p.ghost}" fill-opacity="${p.ghostOp}" stroke="${p.ghost}" stroke-width="1.25" stroke-dasharray="4 3"/>
  <text x="${g.pad + g.sheetW / 2}" y="${g.pad + 18}" text-anchor="middle" font-family="${svgFont}" font-size="11" font-weight="600" fill="${p.ghostText}">Trimmed ${dw > 0 ? `-${dw}W` : ""}${dh > 0 ? ` -${dh}H` : ""} mm</text>`;
  }

  const dimTopY = g.pad - 18;
  const dimLeftX = g.pad - 20;
  const creaseLines = g.creases
    .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${p.crease}" stroke-width="${p.creaseW}" stroke-dasharray="${p.creaseDash}"/>`)
    .join("\n  ");
  const texts = g.labels
    .map(([x, y, t]) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="${svgFont}" font-size="11" font-weight="600" fill="${p.label}">${t}</text>`)
    .join("\n  ");

  const tbW = Math.min(350, Math.max(300, Math.round(vbW * 0.72)));
  const tbH = 30;
  const tbX = vbW - tbW - 10;
  const tbY = vbH - tbH - 8;
  const tbSplit = Math.round(tbX + tbW * 0.27);

  const frameSvg = isStudio
    ? `<path d="M4,14 H14 M10,4 V14 M${vbW - 14},14 H${vbW - 4} M${vbW - 10},4 V14 M4,${vbH - 14} H14 M10,${vbH - 14} V${vbH - 4} M${vbW - 14},${vbH - 14} H${vbW - 4} M${vbW - 10},${vbH - 14} V${vbH - 4}" stroke="${p.frame}" stroke-width="0.9" stroke-opacity="${p.frameOp}"/>`
    : `<rect x="4" y="4" width="${vbW - 8}" height="${vbH - 8}" fill="none" stroke="${p.frame}" stroke-width="0.8" stroke-opacity="${p.frameOp}"/>
  <path d="M4,14 H14 M10,4 V14 M${vbW - 14},14 H${vbW - 4} M${vbW - 10},4 V14 M4,${vbH - 14} H14 M10,${vbH - 14} V${vbH - 4}" stroke="${p.frame}" stroke-width="0.9" stroke-opacity="${isMat ? "0.65" : "0.45"}"/>`;

  const hatchSvg = isStudio ? "" : `<path d="${pathD}" fill="url(#kraftHatch)" stroke="none"/>`;
  const titleBlockSvg = isStudio
    ? `<text x="${vbW - 12}" y="${vbH - 12}" text-anchor="end" font-family="${svgFont}" font-size="10.5" font-weight="500" fill="${p.tbText}">Kardus CAD · FEFCO ${g.style} · ${g.flute}-Flute · ${nesting.perSheet}/sht (${nesting.yieldPct}%)</text>`
    : `<!-- 2-column ISO Engineering Title Block -->
  <rect x="${tbX}" y="${tbY}" width="${tbW}" height="${tbH}" fill="${p.tbBg}" stroke="${p.tbStroke}" stroke-width="1.1"/>
  <line x1="${tbSplit}" y1="${tbY}" x2="${tbSplit}" y2="${tbY + tbH}" stroke="${p.tbStroke}" stroke-width="0.9"/>
  <text x="${tbX + (tbSplit - tbX) / 2}" y="${tbY + 19}" text-anchor="middle" font-family="${svgFont}" font-size="9.5" font-weight="600" fill="${p.tbBrand}">KARDUS CAD</text>
  <text x="${tbSplit + (tbX + tbW - tbSplit) / 2}" y="${tbY + 19}" text-anchor="middle" font-family="${svgFont}" font-size="9.5" font-weight="600" fill="${p.tbText}">FEFCO ${g.style} · ${g.flute}-FLUTE · ${nesting.perSheet}/SHT (${nesting.yieldPct}%)</text>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" data-fefco="${g.style}" data-valid="true"${isMat ? ' data-theme="mat"' : isStudio ? ' data-theme="studio"' : ""}>
  <defs>
    <marker id="dimArr" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0,1 L8,4 L0,7 z" fill="${p.dim}"/>
    </marker>
    <pattern id="kraftHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="8" stroke="${p.hatch}" stroke-width="0.9" stroke-opacity="${p.hatchOp}"/>
    </pattern>
  </defs>
  <!-- Architectural drawing frame & registration marks -->
  ${frameSvg}
  <!-- Blueprint witness lines & dimension arrows -->
  <line x1="${g.pad}" y1="${g.pad - 6}" x2="${g.pad}" y2="${dimTopY - 4}" stroke="${p.witness}" stroke-width="${isStudio ? "0.75" : "0.8"}"/>
  <line x1="${g.pad + g.sheetW}" y1="${g.pad - 6}" x2="${g.pad + g.sheetW}" y2="${dimTopY - 4}" stroke="${p.witness}" stroke-width="${isStudio ? "0.75" : "0.8"}"/>
  <line x1="${g.pad}" y1="${dimTopY}" x2="${g.pad + g.sheetW}" y2="${dimTopY}" stroke="${p.dim}" stroke-width="${isStudio ? "0.85" : "1"}" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>
  <text x="${g.pad + g.sheetW / 2}" y="${dimTopY - 5}" text-anchor="middle" font-family="${svgFont}" font-size="11" font-weight="600" fill="${p.dim}">${g.sheetW} mm blank width</text>
  <line x1="${g.pad - 6}" y1="${g.pad}" x2="${dimLeftX - 4}" y2="${g.pad}" stroke="${p.witness}" stroke-width="${isStudio ? "0.75" : "0.8"}"/>
  <line x1="${g.pad - 6}" y1="${g.pad + g.sheetH}" x2="${dimLeftX - 4}" y2="${g.pad + g.sheetH}" stroke="${p.witness}" stroke-width="${isStudio ? "0.75" : "0.8"}"/>
  <line x1="${dimLeftX}" y1="${g.pad}" x2="${dimLeftX}" y2="${g.pad + g.sheetH}" stroke="${p.dim}" stroke-width="${isStudio ? "0.85" : "1"}" marker-start="url(#dimArr)" marker-end="url(#dimArr)"/>
  <text x="${dimLeftX - 6}" y="${g.pad + g.sheetH / 2}" text-anchor="middle" font-family="${svgFont}" font-size="11" font-weight="600" fill="${p.dim}" transform="rotate(-90 ${dimLeftX - 6} ${g.pad + g.sheetH / 2})">${g.sheetH} mm</text>
  ${ghostSvg}
  ${hatchSvg}
  <path d="${pathD}" fill="${p.fill}" fill-opacity="${p.fillOp}" stroke="${p.cut}" stroke-width="${p.cutW}" stroke-linejoin="miter"/>
  ${creaseLines}
  ${texts}
  ${titleBlockSvg}
</svg>`;
  return { valid: true, style: g.style, sheetWMm: g.sheetW, sheetHMm: g.sheetH, flute: g.flute, nesting, svg };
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
 * Render an Anatomy-crafted 2.5D isometric kraft carton sitting on an anodized aluminum
 * weigh-platen with corner socket screws, mm ruler ticks, corrugated flute edge-lip,
 * isometric shipping stencil, hinged lid/dust flaps, and volumetric tier gauge rail.
 */
export function generateIsometricBoxSvg({ lMm = 168, wMm = 140, hMm = 100, flute = "E", foldRatio = 1, dimDriven = false, shaved = false }) {
  const maxD = Math.max(lMm, wMm, hMm, 40);
  const scale = 112 / maxD;
  const L = lMm * scale;
  const W = wMm * scale;
  const H = hMm * scale;
  const r = Math.max(0, Math.min(1, Number(foldRatio)));
  const f = FLUTES[flute] || FLUTES.E;
  const wallT = Math.max(1.8, f.thicknessMm * 0.9);

  const iso = (x, y, z) => [
    Math.round((170 + (x - y) * 0.866) * 10) / 10,
    Math.round((156 + (x + y) * 0.5 - z) * 10) / 10,
  ];
  const poly = (pts) => pts.map(([x, y]) => `${x},${y}`).join(" ");

  // Anodized aluminum weigh-platen base under the carton
  const px = 28;
  const py = 28;
  const pt = 14;
  const b00 = iso(-px, -py, 0);
  const bL0 = iso(L + px, -py, 0);
  const bLW = iso(L + px, W + py, 0);
  const b0W = iso(-px, W + py, 0);
  const d00 = iso(-px, -py, -pt);
  const dL0 = iso(L + px, -py, -pt);
  const dLW = iso(L + px, W + py, -pt);
  const d0W = iso(-px, W + py, -pt);

  // Ruler tick marks along front-right platen bevel
  const ticks = [];
  for (let i = 1; i <= 11; i++) {
    const frac = i / 12;
    const tx = -px + (L + 2 * px) * frac;
    const tTop = iso(tx, W + py, 0);
    const tLen = i % 3 === 0 ? 7 : 4;
    const tBot = iso(tx, W + py, -tLen);
    ticks.push(`<line x1="${tTop[0]}" y1="${tTop[1]}" x2="${tBot[0]}" y2="${tBot[1]}" stroke="${i % 3 === 0 ? "#EAE4D7" : "#8B939B"}" stroke-width="${i % 3 === 0 ? 1.1 : 0.7}"/>`);
  }

  // 4 corner socket screws on top of the platen
  const screws = [
    iso(-px + 10, -py + 10, 0),
    iso(L + px - 10, -py + 10, 0),
    iso(L + px - 10, W + py - 10, 0),
    iso(-px + 10, W + py - 10, 0),
  ]
    .map(([sx, sy]) => `<ellipse cx="${sx}" cy="${sy}" rx="3.2" ry="1.9" fill="#525960" stroke="#171A1C" stroke-width="0.7"/><circle cx="${sx}" cy="${sy}" r="0.9" fill="#171A1C"/>`)
    .join("");

  // Carton corners
  const p000 = iso(0, 0, 0);
  const pL00 = iso(L, 0, 0);
  const pLW0 = iso(L, W, 0);
  const p0W0 = iso(0, W, 0);
  const p00H = iso(0, 0, H);
  const pL0H = iso(L, 0, H);
  const pLWH = iso(L, W, H);
  const p0WH = iso(0, W, H);

  // Carrier tier gauge bar + status accent
  const tierColor = shaved ? "#1F6E4A" : dimDriven ? "#B83A24" : "#1F6E4A";
  const tierLabel = shaved ? "UNDER TIER CLIFF" : dimDriven ? "OVER DIM CLIFF" : "ACTUAL WEIGHT TIER";
  const gA = iso(-px + 6, W + py - 4, 0);
  const gB = iso(L + px - 6, W + py - 4, 0);

  // Left & right dust flaps fold inward as foldRatio -> 1
  const dustAng = (1 - r) * 1.1;
  const dustLen = Math.min(W * 0.42, H * 0.48);
  const lFlapTopA = iso(-dustLen * Math.sin(dustAng), 0, H + dustLen * Math.cos(dustAng));
  const lFlapTopB = iso(-dustLen * Math.sin(dustAng), W, H + dustLen * Math.cos(dustAng));
  const rFlapTopA = iso(L + dustLen * Math.sin(dustAng), 0, H + dustLen * Math.cos(dustAng));
  const rFlapTopB = iso(L + dustLen * Math.sin(dustAng), W, H + dustLen * Math.cos(dustAng));

  // Lid hinges along back-right edge (0,0,H) -> (L,0,H)
  const angle = (1 - r) * 1.78;
  const lidY = W * Math.cos(angle);
  const lidZ = H + W * Math.sin(angle);
  const pLidL = iso(0, lidY, lidZ);
  const pLidR = iso(L, lidY, lidZ);

  // Front tuck lip folds down as lid closes
  const tuckLen = Math.min(18, H * 0.3);
  const tuckAng = angle + r * (Math.PI / 2);
  const pTuckL = iso(0, lidY + tuckLen * Math.cos(tuckAng), lidZ - tuckLen * Math.sin(tuckAng));
  const pTuckR = iso(L, lidY + tuckLen * Math.cos(tuckAng), lidZ - tuckLen * Math.sin(tuckAng));

  // Shipping stencil bars on front-right wall
  const s1 = iso(L * 0.16, W, H * 0.62);
  const s2 = iso(L * 0.48, W, H * 0.62);
  const s3 = iso(L * 0.16, W, H * 0.44);
  const s4 = iso(L * 0.36, W, H * 0.44);
  const bBars = [0.64, 0.68, 0.72, 0.77, 0.81, 0.86].map((frac, idx) => {
    const ba = iso(L * frac, W, H * 0.22);
    const bb = iso(L * frac, W, H * 0.48);
    return `<line x1="${ba[0]}" y1="${ba[1]}" x2="${bb[0]}" y2="${bb[1]}" stroke="#2B2118" stroke-opacity="0.58" stroke-width="${idx % 2 === 0 ? 1.8 : 1}"/>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 318" data-iso="true" data-fold="${r.toFixed(2)}" data-tier-state="${shaved ? "ok" : dimDriven ? "cliff" : "ok"}">
  <!-- Weigh-platen soft contact shadow -->
  <polygon points="${poly([d00, dL0, dLW, d0W])}" fill="#171A1C" fill-opacity="0.14" transform="translate(0,10)"/>
  <!-- Anodized aluminum weigh-platen base -->
  <polygon points="${poly([b00, bL0, bLW, b0W])}" fill="#2F353B" stroke="#171A1C" stroke-width="1"/>
  <polygon points="${poly([b0W, bLW, dLW, d0W])}" fill="#20252A" stroke="#171A1C" stroke-width="1"/>
  <polygon points="${poly([bL0, bLW, dLW, dL0])}" fill="#171A1C" stroke="#0F1214" stroke-width="1"/>
  ${ticks.join("")}
  ${screws}
  <!-- Status rail embedded in platen -->
  <line x1="${gA[0]}" y1="${gA[1]}" x2="${gB[0]}" y2="${gB[1]}" stroke="${tierColor}" stroke-width="2.6" stroke-linecap="square"/>
  <!-- Carton platen shadow -->
  <polygon points="${poly([p000, pL00, pLW0, p0W0])}" fill="#111417" fill-opacity="0.32" transform="translate(3,5)"/>
  <!-- Interior & dust flaps -->
  <polygon points="${poly([p00H, pL0H, pLWH, p0WH])}" fill="#6F5131" stroke="#3D2C1A" stroke-width="0.8"/>
  <polygon points="${poly([p00H, p0WH, lFlapTopB, lFlapTopA])}" fill="#C19A67" stroke="#5E4429" stroke-width="0.9"/>
  <polygon points="${poly([pL0H, pLWH, rFlapTopB, rFlapTopA])}" fill="#A9804F" stroke="#5E4429" stroke-width="0.9"/>
  <!-- Carton walls with corrugated 4-tone kraft shading -->
  <polygon points="${poly([p000, p0W0, p0WH, p00H])}" fill="#C9A472" stroke="#171A1C" stroke-width="1.15" stroke-linejoin="round"/>
  <polygon points="${poly([p0W0, pLW0, pLWH, p0WH])}" fill="#B28955" stroke="#171A1C" stroke-width="1.15" stroke-linejoin="round"/>
  <polygon points="${poly([pL00, pLW0, pLWH, pL0H])}" fill="#936B3F" stroke="#171A1C" stroke-width="1.15" stroke-linejoin="round"/>
  <!-- Shipping stencil & barcode on front face -->
  <line x1="${s1[0]}" y1="${s1[1]}" x2="${s2[0]}" y2="${s2[1]}" stroke="#2B2118" stroke-opacity="0.55" stroke-width="2"/>
  <line x1="${s3[0]}" y1="${s3[1]}" x2="${s4[0]}" y2="${s4[1]}" stroke="#2B2118" stroke-opacity="0.4" stroke-width="1.3"/>
  ${bBars}
  <!-- Corrugated flute edge lip along open top rim -->
  <line x1="${p0WH[0]}" y1="${p0WH[1]}" x2="${pLWH[0]}" y2="${pLWH[1]}" stroke="#DFC7A0" stroke-width="${wallT}" stroke-linecap="square" opacity="0.8"/>
  <!-- Hinged lid + front tuck lip -->
  <polygon points="${poly([p00H, pL0H, pLidR, pLidL])}" fill="#DFC7A0" stroke="#B83A24" stroke-width="1.2" stroke-linejoin="round"/>
  <polygon points="${poly([pLidL, pLidR, pTuckR, pTuckL])}" fill="#D2B486" stroke="#B83A24" stroke-width="1.05" stroke-linejoin="round"/>
  <line x1="${p00H[0]}" y1="${p00H[1]}" x2="${pL0H[0]}" y2="${pL0H[1]}" stroke="#1F568B" stroke-width="1.6" stroke-dasharray="4 3"/>
  <!-- Engraved status bezel -->
  <rect x="82" y="8" width="176" height="22" fill="#171A1C" stroke="${tierColor}" stroke-width="1.3"/>
  <circle cx="96" cy="19" r="3.2" fill="${tierColor}"/>
  <text x="176" y="22.5" text-anchor="middle" font-family="Chivo Mono, ui-monospace, monospace" font-size="9.5" font-weight="600" fill="#FCFBF7" letter-spacing="0.04em">${tierLabel}</text>
  <text x="170" y="305" text-anchor="middle" font-family="Chivo Mono, ui-monospace, monospace" font-size="11" font-weight="600" fill="#525960">${Math.round(lMm)}×${Math.round(wMm)}×${Math.round(hMm)} mm · ${f.id}-flute (${f.thicknessMm} mm)</text>
</svg>`;
}

/**
 * Execute deterministic 25-SKU DIM-cliff benchmark with wall-clock solver timing.
 */
export function runBenchmark25() {
  const times = [];
  let cliffDrops = 0;
  let validCount = 0;
  let pctSum = 0;
  let totalSavedPer500Usd = 0;

  const rows = BENCHMARK_SKUS_25.map((sku) => {
    const t0 = performance.now();
    const opt = optimizeBoxPareto(sku);
    const svgRes = generateFefcoSvg({ style: sku.style, ...opt.optimizedDims, flute: opt.suggestedFlute });
    times.push(performance.now() - t0);

    if (opt.cliffDropped) cliffDrops += 1;
    if (svgRes.valid) validCount += 1;
    pctSum += opt.savedPct;
    totalSavedPer500Usd += opt.savedPer500Usd;

    return {
      sku: sku.sku,
      name: sku.name,
      style: sku.style,
      flute: sku.flute,
      carrierId: sku.carrierId,
      beforeDims: `${sku.lMm}×${sku.wMm}×${sku.hMm}`,
      afterDims: `${opt.optimizedDims.lMm}×${opt.optimizedDims.wMm}×${opt.optimizedDims.hMm}`,
      trimLabel: opt.trimMm > 0 ? `-${opt.trimMm} mm` : "0 mm",
      beforeUsd: opt.before.estCostUsd,
      afterUsd: opt.after.estCostUsd,
      savedPct: opt.savedPct,
      savedPer500Usd: opt.savedPer500Usd,
      cliffDropped: opt.cliffDropped,
      yieldPct: svgRes.nesting.yieldPct,
      raw: sku,
    };
  });

  times.sort((a, b) => a - b);
  const medianSolverMs = round3(times[Math.floor(times.length / 2)] || 0);

  return {
    rows,
    summary: {
      totalSkus: rows.length,
      cliffDrops,
      avgSavedPct: round2(pctSum / rows.length),
      totalSavedPer500Usd: round2(totalSavedPer500Usd),
      dielineValidPct: round2((validCount / rows.length) * 100),
      medianSolverMs,
    },
  };
}
