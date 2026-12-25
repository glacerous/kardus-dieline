const RULES_URL = "https://router.azzaky.web.id/peers/mill/rules";

export const DEFAULT_MILL_FLUTES = [
  { id: "E", label: "E-Flute (1.5 mm)", thicknessMm: 1.5, kerfMm: 1.0, minOrderQty: 250, sheetRateUsdPerM2: 1.45, ect: "32 ECT" },
  { id: "B", label: "B-Flute (3.0 mm)", thicknessMm: 3.0, kerfMm: 2.0, minOrderQty: 200, sheetRateUsdPerM2: 1.72, ect: "38 ECT" },
  { id: "C", label: "C-Flute (4.0 mm)", thicknessMm: 4.0, kerfMm: 2.5, minOrderQty: 150, sheetRateUsdPerM2: 1.98, ect: "44 ECT" },
];

export const MILL_FLUTES = DEFAULT_MILL_FLUTES;

function mergeOverrides(overrides) {
  if (!overrides) return DEFAULT_MILL_FLUTES.map((f) => ({ ...f }));
  return DEFAULT_MILL_FLUTES.map((f) => {
    const o = overrides[f.id];
    if (!o) return { ...f };
    return {
      ...f,
      sheetRateUsdPerM2: Number.isFinite(Number(o.sheetRateUsdPerM2)) ? Number(o.sheetRateUsdPerM2) : f.sheetRateUsdPerM2,
      minOrderQty: Number.isFinite(Number(o.minOrderQty)) ? Number(o.minOrderQty) : f.minOrderQty,
    };
  });
}

export async function loadMillFlutes() {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2000);
    const res = await fetch(RULES_URL, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return DEFAULT_MILL_FLUTES.map((f) => ({ ...f }));
    const data = await res.json();
    return { flutes: mergeOverrides(data.overrides), updatedAt: data.updatedAt || null, live: Boolean(data.overrides) };
  } catch {
    return { flutes: DEFAULT_MILL_FLUTES.map((f) => ({ ...f })), updatedAt: null, live: false };
  }
}

export async function saveMillOverrides(overrides) {
  const res = await fetch(RULES_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ overrides }),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function resetMillOverrides() {
  const res = await fetch(RULES_URL, { method: "DELETE" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function quoteCorrugatedBox({ l_mm, w_mm, h_mm, flute = "E", quantity = 500 }, flutes = DEFAULT_MILL_FLUTES) {
  const board = flutes.find((f) => f.id === flute) || flutes[0];
  const qty = Math.max(board.minOrderQty, Math.round(Number(quantity) || board.minOrderQty));
  const L = Math.max(40, Number(l_mm) || 168);
  const W = Math.max(30, Number(w_mm) || 140);
  const H = Math.max(20, Number(h_mm) || 100);

  const blankAreaM2 = ((2 * (L + W) + 35) * (H + W + 2 * board.thicknessMm)) / 1_000_000;
  const volumeDiscount = qty >= 1000 ? 0.86 : qty >= 500 ? 0.92 : 1.0;
  const unitUsd = Math.round(blankAreaM2 * board.sheetRateUsdPerM2 * volumeDiscount * 1000) / 1000;
  const totalUsd = Math.round(unitUsd * qty * 100) / 100;

  return {
    ok: true,
    mill: "Kardus Mill (independent board spec)",
    flute: board.id,
    ect: board.ect,
    thicknessMm: board.thicknessMm,
    kerfMm: board.kerfMm,
    sheetRateUsdPerM2: board.sheetRateUsdPerM2,
    blankAreaM2: Math.round(blankAreaM2 * 1000) / 1000,
    quantity: qty,
    minOrderQty: board.minOrderQty,
    unitUsd,
    totalUsd,
    leadDays: qty >= 1000 ? 7 : 4,
  };
}
